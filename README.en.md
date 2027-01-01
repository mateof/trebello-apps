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

## Online games

Five of the apps are for several people playing at once, each on their phone or computer. They need **Trebello 0.40.0 or later**: the catalogue does not let an earlier version install them.

| App | Games and people |
|---|---|
| Spanish cards | Brisca (2 to 4), tute (2 or 4), subastado (3 or 4), mus (2 or 4), escoba (2 to 4), chinchón (2 to 6), cinquillo (2 to 6), seven and a half (2 to 8) and pocha (3 to 6) |
| Board games | Chess, draughts, sea battle, four in a row, reversi, backgammon and nine men's morris (2), parchís and dominoes (2 to 4) and the game of the goose (2 to 6) |
| Card games | Poker with play chips (2 to 8), hearts and spades (4), continental (2 to 6), gin rummy (2), crazy eights (2 to 7) and cheat (3 to 8) |
| More board games | Number tiles (2 to 4), generala (2 to 6), ten thousand (2 to 8), Chinese checkers (2 to 6), mancala, gomoku, hex and go (2), and Una, a colour card game (2 to 12) |
| Party games | Trivia (2 to 6), quick trivia (2 to 8), draw and guess (3 to 8), crosswords (2 to 4), the impostor (3 to 10) and key words (4 to 10) |

- **Tables**: a quick game with whoever is waiting, or your own table, public or private, with its rules and time per turn. People join with a code, a QR or a link. With four people, brisca, tute, subastado, mus, escoba, dominoes and parchís can be played in pairs.
- **Guests**: a guest link lets someone play without an account, with just a name.
- **Watch only**: people who are not playing can follow the game without seeing anyone's cards or ships.
- **How to play**: every game has an illustrated guide and its full rules.
- **Ranking**: it adds up the games between people with an account. Games with guests do not count.

## Layout

Each app lives in `apps/<id>/` with `app.json` (id, version, minimum Trebello, icon, colour, category), `definition.json` with translatable `%{key}` texts, optional `rules.json` (notice rules) and `code/*.js`, and one `i18n/<language>.json` per language. The optional `agent` in `definition.json` is the app's assistant: English `instructions` for the model, and a description and skills whose texts are `%{agent.*}` keys translated in every language. A module can come from `shared/` (`"file": "shared:juegos/mesa.js"`): it is copied into every app that uses it, so it counts towards the size of the app, and changing it means raising the version of those apps. A module takes up to 128 KiB, an app up to 60 modules and 864 KiB of code, and its definition 896 KiB. The multiplayer games build on `shared/juegos` (its [guide](shared/juegos/LEEME.md) is in Spanish), and `npm run juegos` opens a test bench for them without Trebello. `tools/` checks, builds and signs without dependencies. `TREBELLO_DIR=../Trebello npm test` runs the Playwright tests of every app against a throwaway in-memory Trebello (`npm run test:app -- <id>` for one app). See the Spanish [README](README.md) for the details and [CONTRIBUTING.md](CONTRIBUTING.md) to propose an app.

## Your own catalogue

Use this repository as a template, generate your key with `npm run keygen -- path/private.pem`, store the private key as the `CATALOG_SIGNING_KEY` secret and enable GitHub Pages with GitHub Actions as the source. Share the address of your `catalog.json` and its fingerprint.

## Licence

[MIT](LICENSE). Some app data, such as word lists and quiz questions, is under other licences, listed in the `LICENCIAS.md` of each app that uses it (in Spanish).
