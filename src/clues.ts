import type { Puzzle } from './roster'
import { DEX_CLUE_INDEX, POKEMON_CLUES } from './clue-data'

export function clueFor({ dex }: Puzzle): string {
  return POKEMON_CLUES[DEX_CLUE_INDEX[dex - 1]] ?? 'Look closely at the outline’s shape and posture.'
}
