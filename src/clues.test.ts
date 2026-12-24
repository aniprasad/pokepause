import { describe, expect, it } from 'vitest'
import { DEX_CLUE_INDEX, POKEMON_CLUES } from './clue-data'
import { clueFor } from './clues'
import type { Puzzle } from './roster'

const ANIMALS = ['Elephant', 'Octopus', 'Whale', 'Giraffe', 'Snail', 'Rabbit', 'Turtle'] as const

const GENERATIONS = [
  { name: 'Gen I', start: 1, end: 151 },
  { name: 'Gen II', start: 152, end: 251 },
  { name: 'Gen III', start: 252, end: 386 },
  { name: 'Gen IV', start: 387, end: 493 },
  { name: 'Gen V', start: 494, end: 649 },
  { name: 'Gen VI', start: 650, end: 721 },
] as const

function isCleanSingleSentence(clue: string) {
  const trimmed = clue.trim()
  const sentenceEndings = trimmed.match(/[.!?]/g) ?? []
  return trimmed === clue
    && clue.length > 0
    && clue.length < 56
    && sentenceEndings.length === 1
    && clue.endsWith('.')
    && !/\d/.test(clue)
}

describe('spoiler-safe clues', () => {
  it('covers all 721 Gen I-VI species with short, digit-free, single-sentence clues', () => {
    expect(DEX_CLUE_INDEX).toHaveLength(721)
    for (let dex = 1; dex <= 721; dex++) {
      const clue = clueFor({ name: `Species${dex}`, art: `/secret/${dex}.webp`, dex })
      expect(isCleanSingleSentence(clue), `dex #${dex}: "${clue}"`).toBe(true)
      expect(clue).not.toContain(`Species${dex}`)
      expect(clue).not.toContain('secret')
    }
  })

  it('never uses puzzle.art or depends on the filename/URL', () => {
    const a = clueFor({ name: 'Pikachu', art: '/art/025-pikachu.png', dex: 25 })
    const b = clueFor({ name: 'Pikachu', art: 'https://example.invalid/spoiler-electric-mouse.svg', dex: 25 })
    expect(a).toBe(b)

    const animalA = clueFor({ name: 'Elephant', art: '/art/animals/elephant-trunk.svg' })
    const animalB = clueFor({ name: 'Elephant', art: '' })
    expect(animalA).toBe(animalB)
  })

  it('avoids uniquely identifying clues and shares every Pokémon clue across many species', () => {
    const counts = new Map<string, number>()
    for (let dex = 1; dex <= 721; dex++) {
      const clue = clueFor({ name: '', art: '', dex })
      counts.set(clue, (counts.get(clue) ?? 0) + 1)
    }

    expect(counts.size).toBe(POKEMON_CLUES.length)
    for (const [clue, count] of counts) {
      expect(count, `"${clue}" only shared by ${count} species`).toBeGreaterThanOrEqual(11)
      expect(count, `"${clue}" overused on ${count} species`).toBeLessThanOrEqual(15)
    }
  })

  it('offers real variety within every generation and avoids repeating clues on adjacent dex entries', () => {
    for (let dex = 1; dex < 721; dex++) {
      expect(clueFor({ name: '', art: '', dex })).not.toBe(clueFor({ name: '', art: '', dex: dex + 1 }))
    }

    for (const gen of GENERATIONS) {
      const perClue = new Map<string, number>()
      const total = gen.end - gen.start + 1
      for (let dex = gen.start; dex <= gen.end; dex++) {
        const clue = clueFor({ name: '', art: '', dex })
        perClue.set(clue, (perClue.get(clue) ?? 0) + 1)
      }
      expect(perClue.size, `${gen.name} lacks variety`).toBeGreaterThanOrEqual(25)
      const maxShare = Math.max(...perClue.values()) / total
      expect(maxShare, `${gen.name} relies too heavily on one clue`).toBeLessThan(0.25)
    }
  })

  it('spot-checks factual accuracy and avoids name/evolution/form traps', () => {
    const cases: Array<[number, string, RegExp]> = [
      [1, 'Bulbasaur', /Poison/],
      [25, 'Pikachu', /forests/],
      [65, 'Alakazam', /three-stage/],
      [83, 'Farfetch’d', /Kanto/],
      [132, 'Ditto', /towns and cities/],
      [133, 'Eevee', /half a meter/],
      [149, 'Dragonite', /three-stage/],
      [201, 'Unown', /Psychic/],
      [203, 'Girafarig', /Males and females/],
      [351, 'Castform', /half a meter/],
      [479, 'Rotom', /no known gender/],
      [625, 'Bisharp', /Steel/],
      [710, 'Pumpkaboo', /traded/],
      [718, 'Zygarde', /Dragon/],
      [720, 'Hoopa', /no known gender/],
    ]

    for (const [dex, name, expected] of cases) {
      const clue = clueFor({ name, art: '', dex })
      expect(clue).toMatch(expected)
      expect(clue.toLowerCase()).not.toContain(name.toLowerCase().replace(/[^a-z]/g, ''))
    }
  })

  it('provides subtle, spoiler-safe hand-authored clues for all 7 fallback animals', () => {
    const forbidden = /elephant|octopus|whale|giraffe|snail|rabbit|turtle|trunk|tusk|tentacle|ink|blowhole|neck|spots|shell|slime|carrot|ears|hop/i
    const seen = new Set<string>()

    for (const name of ANIMALS) {
      const puzzle: Puzzle = { name, art: `/art/animals/${name.toLowerCase()}.svg` }
      const clue = clueFor(puzzle)
      expect(isCleanSingleSentence(clue), `${name}: "${clue}"`).toBe(true)
      expect(clue).not.toMatch(forbidden)
      expect(clueFor({ name: `  ${name.toLowerCase()}  `, art: '' })).toBe(clue)
      seen.add(clue)
    }

    expect(seen.size).toBe(ANIMALS.length)
  })

  it('falls back safely for unknown puzzles or out-of-range dex values', () => {
    for (const puzzle of [
      { name: 'Mystery', art: '/mystery.png' },
      { name: 'MissingNo', art: '', dex: 0 },
      { name: 'Rowlet', art: '', dex: 722 },
      { name: 'Broken', art: '', dex: 25.5 },
    ]) {
      const clue = clueFor(puzzle)
      expect(isCleanSingleSentence(clue)).toBe(true)
      expect(clue.toLowerCase()).not.toContain(puzzle.name.toLowerCase())
    }
  })
})
