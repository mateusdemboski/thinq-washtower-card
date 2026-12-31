# Contributing

## Setup

You need Node.js 22.

```sh
npm install
npm run dev    # demo page with simulated machines, no Home Assistant needed
npm run check  # lint, types, tests and build; the same checks that CI runs
```

`npm run format` fixes most lint and formatting problems.

To try a build in Home Assistant, run `npm run build` and copy `dist/thinq-washtower-card.js` to
`/config/www/`.

## Layout

| Path                          | What it does                                                   |
| ----------------------------- | -------------------------------------------------------------- |
| `src/thinq-washtower-card.ts` | The Lit element: lifecycle, layout and registration            |
| `src/machine.ts`              | Turns entity states into what the card shows. No DOM           |
| `src/entities.ts`             | Finds the entities of a device by their translation keys       |
| `src/tower.ts`                | The SVG drawing                                                |
| `src/styles.ts`               | Styles and animations, driven by `data-phase`                  |
| `src/editor.ts`               | Schema of the visual editor                                    |
| `src/localize/`               | Translations                                                   |
| `demo/`                       | Demo page, and the simulated `hass` object that tests also use |

## Adding a translation

1. Copy `src/localize/en.json` to a file named after the language, such as `de.json`.
2. Translate the values and keep the text in `{braces}`.
3. Register the file in `src/localize/index.ts`, and add it to `test/localize.test.ts`.

## Releasing

Run `npm version <patch|minor|major> --no-git-tag-version`, then merge the change to `main`. The
release workflow creates the tag and the GitHub release, and attaches the file that HACS installs.
