import elephant from './art/animals/elephant.svg'
import octopus from './art/animals/octopus.svg'
import whale from './art/animals/whale.svg'
import giraffe from './art/animals/giraffe.svg'
import snail from './art/animals/snail.svg'
import rabbit from './art/animals/rabbit.svg'
import turtle from './art/animals/turtle.svg'
import { seededRandom } from './random'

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
const packs = import.meta.env.DEV
  ? import.meta.glob<Pokemon[]>([
      './art/illustrations.local/roster.json',
      './art/kanto.local/roster.json',
    ], { import: 'default' })
  : undefined

const loadIllustrations = packs?.['./art/illustrations.local/roster.json']
const loadKanto = packs?.['./art/kanto.local/roster.json']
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

const count = roster.length

function position(value: number) {
  return ((Math.floor(value) % count) + count) % count
}

function swap(list: Puzzle[], a: number, b: number) {
  const item = list[a]
  list[a] = list[b]
  list[b] = item
}

function hashSeed(input: string) {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x85ebca6b)
  hash ^= hash >>> 13
  hash = Math.imul(hash, 0xc2b2ae35)
  return (hash ^ (hash >>> 16)) >>> 0
}

function shuffle(cycle: number, today?: Puzzle) {
  const mode = today ? 'practice' : 'daily'
  const next = seededRandom(hashSeed(`pokepause:${mode}:v1:${rosterId}:${count}:${cycle}`))
  const bag = today ? [today, ...roster.filter(puzzle => puzzle !== today)] : [...roster]
  const start = today ? 1 : 0
  for (let i = count - 1; i > start; i--) {
    swap(bag, i, start + Math.floor(next() * (i + 1 - start)))
  }
  return { bag, next }
}

function dailyPuzzle(day: number) {
  const cycle = Math.floor(day / count)
  const { bag, next } = shuffle(cycle)
  // Leave the last slot untouched so each cycle only needs to look back one shuffle.
  if (bag[0] === shuffle(cycle - 1).bag[count - 1]) {
    swap(bag, 0, 1 + Math.floor(next() * (count - 2)))
  }
  return bag[position(day)]
}

export function legacyPuzzleFor(day: number) {
  return roster[position(day)]
}

export function puzzleFor(day: number, practiceRound = 0) {
  if (count < 3) return legacyPuzzleFor(day + practiceRound)
  const offset = position(practiceRound)
  const today = dailyPuzzle(day)
  if (offset === 0) return today

  const { bag, next } = shuffle(Math.floor(day), today)
  if (bag[1] === dailyPuzzle(day + 1)) {
    swap(bag, 1, 2 + Math.floor(next() * (count - 2)))
  }
  return bag[offset]
}
