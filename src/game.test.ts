import { describe, expect, it } from 'vitest'
import { matchesGuess, shareText, streak, utcDay } from './game'
import { puzzleFor, puzzleNames } from './roster'

describe('one forgiving guess', () => {
  const animals = ['Elephant', 'Goose', 'Moose']

  it.each(['ELE-Phánt!', 'elepant', 'elepphant', 'elephent', 'elephnat'])(
    'accepts an unambiguous %s',
    (guess) => expect(matchesGuess(guess, 'Elephant', animals)).toBe(true),
  )

  it('gives an exact name priority and refuses a typo shared by two answers', () => {
    expect(matchesGuess('goose', 'Goose', animals)).toBe(true)
    expect(matchesGuess('goose', 'Moose', animals)).toBe(false)
    expect(matchesGuess('loose', 'Moose', animals)).toBe(false)
    expect(matchesGuess('loose', 'Goose', animals)).toBe(false)
  })

  it('rejects multiple edits and empty guesses', () => {
    expect(matchesGuess('elefan', 'Elephant', animals)).toBe(false)
    expect(matchesGuess('  ... ', 'Elephant', animals)).toBe(false)
  })

  it('accepts keyboard equivalents for Nidoran without conflating the two species', () => {
    const pair = ['Nidoran♀', 'Nidoran♂']
    expect(matchesGuess('Nidoran-F', 'Nidoran♀', pair)).toBe(true)
    expect(matchesGuess('nidoran male', 'Nidoran♂', pair)).toBe(true)
    expect(matchesGuess('nidoran m', 'Nidoran♀', pair)).toBe(false)
    expect(matchesGuess('nidoran', 'Nidoran♂', pair)).toBe(false)
  })

  it('accepts simplified spellings without dropping a distinguishing digit', () => {
    const roster = ['Flabébé', 'Ho-Oh', 'Mime Jr.', 'Porygon', 'Porygon2', 'Porygon-Z']
    expect(matchesGuess('flabebe', 'Flabébé', roster)).toBe(true)
    expect(matchesGuess('ho oh', 'Ho-Oh', roster)).toBe(true)
    expect(matchesGuess('mime jr', 'Mime Jr.', roster)).toBe(true)
    expect(matchesGuess('porygon 2', 'Porygon2', roster)).toBe(true)
    expect(matchesGuess('porygon z', 'Porygon-Z', roster)).toBe(true)
    expect(matchesGuess('porygon', 'Porygon2', roster)).toBe(false)
    expect(matchesGuess('porygon2', 'Porygon-Z', roster)).toBe(false)
  })

  it('rejects another species and typos shared by two species', () => {
    const roster = ['Latias', 'Latios', 'Woobat', 'Swoobat']
    expect(matchesGuess('latias', 'Latios', roster)).toBe(false)
    expect(matchesGuess('laties', 'Latias', roster)).toBe(false)
    expect(matchesGuess('woobat', 'Swoobat', roster)).toBe(false)
    expect(matchesGuess('swooba', 'Swoobat', roster)).toBe(true)
  })
})

describe('daily results', () => {
  const solved = { solved: true, elapsedMs: 4321 }

  it('switches days at midnight UTC regardless of the local timezone', () => {
    const before = utcDay(Date.parse('2026-12-21T18:59:59-05:00'))
    expect(utcDay(Date.parse('2026-12-22T09:00:00+09:00'))).toBe(before + 1)
    expect(shareText(before, solved)).toContain('2026-12-21')
  })

  it('cycles through distinct silhouettes without giving away tomorrow on the first practice round', () => {
    const day = utcDay(Date.UTC(2026, 11, 21))
    const rounds = puzzleNames.map((_, i) => puzzleFor(day, i).name)
    expect(new Set(rounds).size).toBe(puzzleNames.length)
    expect(rounds[1]).not.toBe(puzzleFor(day + 1).name)
  })

  it('keeps yesterday’s streak until a missed day or a wrong answer', () => {
    const scores = { 1: solved, 2: solved }
    expect(streak(scores, 3)).toBe(2)
    expect(streak(scores, 4)).toBe(0)
    expect(streak({ ...scores, 3: { solved: false, elapsedMs: 15_000 } }, 3)).toBe(0)
  })
})
