import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import { appIds, loadApp, PLACEHOLDER, translate } from '../tools/source.mjs';
import { trebelloDir } from './harness/processes.mjs';

const SKILL_ID = /^[a-z][a-z0-9-]{0,39}$/;
const PEOPLE_TEXT = /^%\{agent\.[a-zA-Z0-9_.-]+\}$/;
const shared = join(trebelloDir(), 'shared', 'dist');

async function trebelloShared() {
  if (!existsSync(join(shared, 'index.js'))) return null;
  const [index, icons] = await Promise.all([import(pathToFileURL(join(shared, 'index.js')).href), import(pathToFileURL(join(shared, 'icon-names.js')).href)]);
  return { appAgentSchema: index.appAgentSchema, icons: new Set(icons.ICON_NAME_LIST.split(' ')) };
}

for (const id of appIds()) {
  const entry = loadApp(id);
  const agent = entry.definition.agent;

  test.describe(`${id} agent`, () => {
    test('declares an agent with a description, English instructions of 4 to 10 lines, 3 to 5 skills and a read or write tool level', () => {
      expect(agent, `${id} has no agent`).toBeTruthy();
      expect(agent.description).toMatch(PEOPLE_TEXT);
      const lines = agent.instructions.split('\n').filter((line) => line.trim());
      expect(lines.length).toBeGreaterThanOrEqual(4);
      expect(lines.length).toBeLessThanOrEqual(10);
      expect(agent.instructions.replace(PLACEHOLDER, '')).not.toMatch(/[áéíóúñçÁÉÍÓÚÑ¿¡]/);
      expect(agent.skills.length).toBeGreaterThanOrEqual(3);
      expect(agent.skills.length).toBeLessThanOrEqual(5);
      expect(['read', 'write']).toContain(agent.tools);
    });

    test('gives every skill a unique stable id, an icon and a label and prompt translated in every language', () => {
      const ids = agent.skills.map((skill) => skill.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const skill of agent.skills) {
        expect(skill.id).toMatch(SKILL_ID);
        expect(skill.icon, `${skill.id} has no icon`).toBeTruthy();
        expect(skill.label).toBe(`%{agent.skill.${skill.id}.label}`);
        expect(skill.prompt).toBe(`%{agent.skill.${skill.id}.prompt}`);
      }
      for (const locale of entry.locales) {
        const texts = entry.i18n[locale].t ?? {};
        for (const key of [agent.description, ...agent.skills.flatMap((skill) => [skill.label, skill.prompt])].map((text) => text.slice(2, -1))) {
          expect(texts[key]?.trim(), `${locale}: ${key}`).toBeTruthy();
        }
      }
    });

    test('is accepted by the Trebello agent schema in every language and uses known icons', async () => {
      const trebello = await trebelloShared();
      test.skip(!trebello?.appAgentSchema, `Trebello shared package with agents is not built in ${shared}`);
      for (const locale of entry.locales) {
        const translated = translate(agent, entry.i18n[locale].t ?? {}, `${id}/${locale}`);
        const parsed = trebello.appAgentSchema.safeParse(translated);
        expect(parsed.success, `${locale}: ${parsed.error?.issues.map((issue) => `${issue.path.join('.')} ${issue.message}`).join('; ')}`).toBe(true);
        expect(JSON.stringify(translated)).not.toMatch(PLACEHOLDER);
      }
      for (const skill of agent.skills) expect(trebello.icons.has(skill.icon), `${skill.id} uses ${skill.icon}`).toBe(true);
    });

    test('names in its instructions every action the app declares', () => {
      for (const action of entry.definition.actions ?? []) expect(agent.instructions, `${action.id} is not mentioned`).toMatch(new RegExp(`\\b${action.id}\\b`));
    });
  });
}
