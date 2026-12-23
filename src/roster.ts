import elephant from './art/animals/elephant.svg'
import octopus from './art/animals/octopus.svg'
import whale from './art/animals/whale.svg'
import giraffe from './art/animals/giraffe.svg'
import snail from './art/animals/snail.svg'
import rabbit from './art/animals/rabbit.svg'
import turtle from './art/animals/turtle.svg'

export type Puzzle = { name: string; art: string; dex?: number }

const animals = [
  { name: 'Elephant', art: elephant },
  { name: 'Octopus', art: octopus },
  { name: 'Whale', art: whale },
  { name: 'Giraffe', art: giraffe },
  { name: 'Snail', art: snail },
  { name: 'Rabbit', art: rabbit },
  { name: 'Turtle', art: turtle },
]

// The optional playtest pack must never be part of a static release.
const kanto = import.meta.env.DEV
  ? Object.values(import.meta.glob<Required<Puzzle>[]>('./art/kanto.local/roster.json', {
      eager: true,
      import: 'default',
    })).at(0)
  : undefined

const roster: Puzzle[] = kanto ?? animals
export const isKanto = kanto !== undefined
export const starters = kanto
  ?.filter(({ dex }) => [1, 4, 7].includes(dex))
  .sort((a, b) => a.dex - b.dex)
export const puzzleNames = roster.map(({ name }) => name)

export function puzzleFor(day: number, practiceRound = 0) {
  // Go backwards for practice so the first extra round isn't tomorrow's daily.
  const count = roster.length
  return roster[(day + count - (practiceRound % count)) % count]
}
