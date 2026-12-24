# PokéPause

[Play PokéPause](https://aniprasad.github.io/pokepause/) — guess a Pokémon
from its silhouette in 30 seconds. All 721 Pokémon from Generations I–VI are
in play. Press Enter or Guess as often as you like. A miss clears the box
without resetting the clock. At the buzzer, the game checks the last name you
typed in time. A single typo counts when it identifies only one answer.

After 15 seconds, one clue appears if the box is empty or you've missed a
guess. You won't get interrupted while drafting your first answer. Clues work
offline; the Pokémon facts use [PokéAPI data](https://github.com/PokeAPI/pokeapi/tree/acf7a9d3a061c6865648e8dc6ce970ae664962fc/data/v2/csv),
not copied Pokédex descriptions.

Everyone gets the same daily draw at midnight UTC. The game shuffles the
whole roster once per cycle and avoids back-to-back repeats across cycles.
Daily results stay in this browser, including results from the old 15-second
rounds. Practice has a separate shuffle and never changes daily stats.

Sound starts muted. Turn on the speaker to hear a short call and response on
fingerpicked nylon guitar and upright piano. The original score uses individual
[CC0 instrument recordings from Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound).
The game loads one local audio file on first use. Quiet taps mark misses and
the last three seconds. The answer appears in place, with a 1.75-second hold
before the score and controls return. Animations respect reduced motion.

## Run locally

Use Node.js 22.12+ or 24+ and npm. The illustrations are included in the
repository. No archive, external API, or extra setup is needed to play.

```sh
npm ci
npm run dev
```

`npm run check` checks Svelte and TypeScript. `npm test` runs the game-rule
tests. `npm run build` generates the static site in `dist` with relative asset
paths for project hosting. Use `npm run preview` to serve that build locally.

## Publishing

GitHub Actions builds and deploys `dist` to GitHub Pages on pushes to `main`.
For a new deployment, set **Settings → Pages → Source** to **GitHub Actions**
and run the **Deploy PokéPause** workflow. The daily draw runs in the browser,
so changing puzzles doesn't require a scheduled build.

## Artwork

`src/art/pokemon.json` maps Pokédex numbers to answers. The game loads the
three starters and the next puzzle from `public/pokemon` on demand, not the
entire collection at startup. Keep the roster order stable so existing daily
results still match.

To **regenerate** the illustrations from the organized archive, use Python
3.10+ and Pillow with WebP support:

```powershell
python -m pip install Pillow "py7zr>=1.1.4,<2"
python .\scripts\import_artwork.py ".\Sugimori Pokémon Gen1-9 DLC3 Organized.7z"
```

The importer selects the 721 numbered PNGs directly inside the first six
generation folders under `Pokémon By Generation`. It skips alternate artwork,
forms and later generations. It crops transparent margins without upscaling.
Run `python -B -m unittest discover -s scripts` to test the importer without
the archive.

The optional Kanto sprite playtest uses its own local scores. With Pillow and
a local Generation I sprite archive, run:

```powershell
python .\scripts\import_kanto.py .\generation-1.tar.gz
npm run dev -- --mode kanto
```

The archive and generated `src/art/kanto.local` sprites are not part of the
published site.

## Credits

PokéPause is an unofficial fan game, not affiliated with or endorsed by the
rights holders. Pokémon artwork © Pokémon, Nintendo, Creatures Inc. and
GAME FREAK inc. Pokémon and Pokémon character names are trademarks of
Nintendo. See [Pokémon legal information](https://www.pokemon.com/us/legal/information).
