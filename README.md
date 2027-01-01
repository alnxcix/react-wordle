# React Wordle

Guess the five-letter word in six tries, then learn what it means and how to say it.

Play it at https://alnxcix.github.io/react-wordle/

## Development

Needs Node 20.19 or newer.

| Command          | What it does                                                    |
| ---------------- | --------------------------------------------------------------- |
| `npm start`      | Dev server                                                      |
| `npm test`       | Unit and UI tests                                               |
| `npm run check`  | Biome lint and format check, plus type check                    |
| `npm run format` | Applies Biome's fixes                                           |
| `npm run build`  | Production build into `build/`                                  |
| `npm run deploy` | Builds and pushes `build/` to the `build` branch (GitHub Pages) |

## Changing the words

1. Edit `src/data/word-list.json`. `common` holds everyday words, `rare` the unusual ones.
2. Run `npm run words`. It looks up new words on Wiktionary and drops removed ones. The main meaning
   and the pronunciation go to `src/data/words.json`, every meaning goes to `src/data/senses.json`.
3. Read the new entries in `words.json`. Wiktionary's first sense is not always the one people expect, so replace the
   text where needed. Later runs keep your edits.

The game never calls Wiktionary itself, so it keeps working if Wiktionary changes or is down.

## Credits

- Definitions and pronunciations: [Wiktionary](https://en.wiktionary.org/),
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Some definitions are shortened.
- Accepted guesses: [tabatkins/wordle-list](https://github.com/tabatkins/wordle-list), MIT
  (see `src/data/guesses.LICENSE`).
- Fonts: [Departure Mono](https://departuremono.com/) and
  [Silkscreen](https://fonts.google.com/specimen/Silkscreen), SIL Open Font License.
