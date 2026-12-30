# Trebello apps

Official app catalogue for [Trebello](https://github.com/mateof/trebello): ready-to-install apps from **New trebello → Catalogue**. Every app is published signed in Spanish, Galician and English, and Trebello checks the signature before it shows or installs anything.

## Add the catalogue to your Trebello

You need Trebello 0.5.0 or later.

- **From the panel**: **New trebello → Catalogue → Manage catalogues**, paste the catalogue address and check that the fingerprint matches the one on the catalogue page.
- **As the official catalogue of your server**: set in Trebello's `.env`

  ```
  TREBELLO_CATALOG_URL=https://mateof.github.io/trebello-apps/catalog.json
  TREBELLO_CATALOG_KEY=<the publicKey field of keys/catalog.pub.json>
  ```

The catalogue fingerprint is `A120 5F8D B4B2 2717 6774 BD28 A139 3BB4`: it must match the one Trebello shows when you add it.

## Layout

Each app lives in `apps/<id>/` with `app.json` (id, version, minimum Trebello, icon, colour, category), `definition.json` with translatable `%{key}` texts, optional `rules.json` (notice rules) and `code/*.js`, and one `i18n/<language>.json` per language. The optional `agent` in `definition.json` is the app's assistant: English `instructions` for the model, and a description and skills whose texts are `%{agent.*}` keys translated in every language. A module can come from `shared/` (`"file": "shared:juegos/mesa.js"`): it is copied into every app that uses it, so it counts towards the size of the app, and changing it means raising the version of those apps. A module takes up to 128 KiB, an app up to 30 modules and 864 KiB of code, and its definition 896 KiB. The multiplayer games build on `shared/juegos` (its [guide](shared/juegos/LEEME.md) is in Spanish), and `npm run juegos` opens a test bench for them without Trebello. `tools/` checks, builds and signs without dependencies. `TREBELLO_DIR=../Trebello npm test` runs the Playwright tests of every app against a throwaway in-memory Trebello (`npm run test:app -- <id>` for one app). See the Spanish [README](README.md) for the details and [CONTRIBUTING.md](CONTRIBUTING.md) to propose an app.

## Your own catalogue

Use this repository as a template, generate your key with `npm run keygen -- path/private.pem`, store the private key as the `CATALOG_SIGNING_KEY` secret and enable GitHub Pages with GitHub Actions as the source. Share the address of your `catalog.json` and its fingerprint.

## Licence

[MIT](LICENSE).
