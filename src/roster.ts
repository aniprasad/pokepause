import elephant from './art/animals/elephant.svg'
import octopus from './art/animals/octopus.svg'
import whale from './art/animals/whale.svg'
import giraffe from './art/animals/giraffe.svg'
import snail from './art/animals/snail.svg'
import rabbit from './art/animals/rabbit.svg'
import turtle from './art/animals/turtle.svg'

export type Puzzle = { name: string; art: string; dex?: number }
type Pokemon = Required<Puzzle>

const animals = [
  { name: 'Elephant', art: elephant },
  { name: 'Octopus', art: octopus },
  { name: 'Whale', art: whale },
  { name: 'Giraffe', art: giraffe },
  { name: 'Snail', art: snail },
  { name: 'Rabbit', art: rabbit },
  { name: 'Turtle', art: turtle },
]

// Load only the preferred local pack, never the old sprite data alongside the illustrations.
const packs: Partial<Record<string, () => Promise<Pokemon[]>>> = import.meta.env.DEV
  ? import.meta.glob<Pokemon[]>([
      './art/illustrations.local/roster.json',
      './art/kanto.local/roster.json',
    ], { import: 'default' })
  : {}

const loadIllustrations = packs['./art/illustrations.local/roster.json']
const loadKanto = packs['./art/kanto.local/roster.json']
const pokemon = await (loadIllustrations ?? loadKanto)?.()
const roster: Puzzle[] = pokemon ?? animals
export const rosterId = loadIllustrations ? 'gen1-6' : loadKanto ? 'kanto' : 'animals'
export const isPokemon = pokemon !== undefined
export const starters = pokemon
  ?.filter(({ dex }) => [1, 4, 7].includes(dex))
  .sort((a, b) => a.dex - b.dex)
export const puzzleNames = roster.map(({ name }) => name)

export function generationFor(dex: number) {
  const generation = [151, 251, 386, 493, 649, 721].findIndex(last => dex <= last)
  if (generation < 0 || dex < 1 || !Number.isInteger(dex)) throw new RangeError(`Unknown Pokédex number: ${dex}`)
  return ['I', 'II', 'III', 'IV', 'V', 'VI'][generation]
}

export function puzzleFor(day: number, practiceRound = 0) {
  // Go backwards for practice so the first extra round isn't tomorrow's daily.
  const count = roster.length
  return roster[(day + count - (practiceRound % count)) % count]
}
