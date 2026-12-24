# PokéPause

Play a 30-second cartoon break in your browser. Press Enter or Guess as many
times as you like. A miss clears the box without resetting the clock. At the
buzzer, the game checks the last name you typed in time. A single typo counts
when it identifies only one answer.

After 15 seconds, one clue appears if the box is empty or you've missed a
guess. You won't get interrupted while drafting your first answer. Clues work
offline; the Pokémon facts use [PokéAPI data](https://github.com/PokeAPI/pokeapi/tree/acf7a9d3a061c6865648e8dc6ce970ae664962fc/data/v2/csv),
not copied Pokédex descriptions.

Each roster gets a shared daily draw at midnight UTC. The game shuffles the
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

Use Node.js 22.12+ or 24+ and npm.

```sh
npm ci
npm run dev
```

`npm run check` checks Svelte and TypeScript. `npm test` runs the game-rule
tests. `npm run build` generates the static site in `dist` with relative asset
paths for project hosting. Use `npm run preview` to serve that build locally.

## Local artwork

The development server prefers the Gen I–VI illustrations, then the Kanto
sprites, then the seven original animals. Each roster has separate scores.
Both imported packs stay in Git-ignored directories under `src/art`. A static
build always uses the animal illustrations.

### Generations I–VI

Use the **Organized** 7z archive with Python 3.10+ and Pillow with WebP support:

```powershell
python -m pip install Pillow "py7zr>=1.1.4,<2"
python .\scripts\import_artwork.py ".\Sugimori Pokémon Gen1-9 DLC3 Organized.7z"
npm run dev
```

The importer selects the 721 numbered PNGs directly inside the first six
generation folders under `Pokémon By Generation`. It skips alternate artwork,
forms and later generations. It crops transparent margins without upscaling and
writes individual WebP files and a shuffled index to `illustrations.local`.
The game loads just the three starters and the next puzzle before play.
Run `python -B -m unittest discover -s scripts` to test the importer with
small generated images, without the archive.

To switch back, move `illustrations.local` out of the project and restart the
server. The original archive and any previous Kanto pack are left untouched.

### Kanto sprites

With Python 3.10+ and Pillow installed, supply the Generation I archive with
the Pokémon Yellow Game Boy Color front sprites:

```powershell
python .\scripts\import_kanto.py .\generation-1.tar.gz
npm run dev
```

The importer reads only `pokemon/main-sprites/yellow/gbc/1.png` through
`151.png`, removes edge-connected white backgrounds and writes a shuffled
roster to `src/art/kanto.local/roster.json`. To return to the animal playtest,
move both local packs out of the project and restart the server.
