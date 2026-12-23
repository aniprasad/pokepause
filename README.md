# PokéPause

Play a cartoon break in your browser. Guess the silhouette in 15 seconds, or
let the buzzer check the name you've typed. A single typo counts when it
identifies only one answer.

Sound starts muted. Turn on the speaker before you play to hear an original
musical question, three final ticks and an answering fanfare, even on a miss.
The music is synthesized in the browser. The silhouette appears immediately.
Submitting or reaching the buzzer locks in the result and reveals the answer
in place. The blue results screen, score and controls return after the
1.75-second fanfare, even when muted.
Animations respect your device's reduced motion setting.

Everyone on the same roster gets the same daily round at midnight UTC.
Results stay in the current browser; practice rounds don't affect daily stats.

## Run locally

Use Node.js 22.12+ or 24+ and npm.

```sh
npm ci
npm run dev
```

`npm run check` checks Svelte and TypeScript. `npm test` runs the game-rule
tests. `npm run build` generates the static site in `dist` with relative asset
paths for project hosting. Use `npm run preview` to serve that build locally.

## Local Kanto playtest

By default the game uses seven original animal illustrations. To run the
151-species Kanto playtest, supply a Generation I archive containing the
numbered Pokémon Yellow Game Boy Color front sprites. With Python 3.10+ and
Pillow installed, run:

```powershell
python .\scripts\import_kanto.py .\generation-1.tar.gz
npm run dev
```

The importer reads only `pokemon/main-sprites/yellow/gbc/1.png` through
`151.png`, removes edge-connected white backgrounds and writes a shuffled
roster to `src/art/kanto.local/roster.json`. This file is ignored by Git and
used only by the development server. Static releases still use the original
animals. Each roster keeps separate scores. To return to the animal playtest,
move the local roster file out of the project and restart the server.
