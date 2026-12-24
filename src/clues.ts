import type { Puzzle } from './roster'
import { DEX_CLUE_INDEX, POKEMON_CLUES } from './clue-data'

const ANIMAL_CLUES: Readonly<Record<string, string>> = {
  elephant: 'It cools off by coating its skin in mud and dust.',
  octopus: 'This clever ocean hunter prefers a solitary life.',
  whale: 'It breathes air even though it lives in the sea.',
  giraffe: 'It can walk on its own within an hour of birth.',
  snail: 'It prefers damp, shady places and avoids hot sun.',
  rabbit: 'Its front teeth keep growing throughout its life.',
  turtle: 'It warms up in the sun because it is cold-blooded.',
}

const FALLBACK_CLUE = 'Look closely at the outline’s shape and posture.'

export function clueFor(puzzle: Puzzle): string {
  const { dex } = puzzle
  if (typeof dex === 'number' && Number.isInteger(dex) && dex >= 1 && dex <= DEX_CLUE_INDEX.length) {
    return POKEMON_CLUES[DEX_CLUE_INDEX[dex - 1]]
  }

  return ANIMAL_CLUES[puzzle.name.trim().toLowerCase()] ?? FALLBACK_CLUE
}
