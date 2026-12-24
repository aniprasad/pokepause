import { describe, expect, it } from 'vitest'
import { HINT_MS, ROUND_MS, matchesGuess, scoreGuess, shareText, shouldShowHint, streak, utcDay } from './game'

describe('forgiving guesses', () => {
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

  it('keeps yesterday’s streak until a missed day or a wrong answer', () => {
    const scores = { 1: solved, 2: solved }
    expect(streak(scores, 3)).toBe(2)
    expect(streak(scores, 4)).toBe(0)
    expect(streak({ ...scores, 3: { solved: false, elapsedMs: 15_000 } }, 3)).toBe(0)
  })
})

describe('retries and timeout scoring', () => {
  const roster = ['Elephant', 'Goose', 'Moose']

  it('lets the player keep guessing after wrong or blank submissions before the deadline', () => {
    expect(scoreGuess('Goose', 'Elephant', roster, 5_000, 0)).toBeUndefined()
    expect(scoreGuess('   ', 'Elephant', roster, 12_000, 1)).toBeUndefined()
    expect(scoreGuess('Goose', 'Elephant', roster, ROUND_MS - 1, 2)).toBeUndefined()
  })

  it('scores an accepted guess with clamped elapsed time and total attempts', () => {
    expect(scoreGuess('elepant', 'Elephant', roster, 18_400, 2)).toEqual({
      solved: true,
      elapsedMs: 18_400,
      attempts: 3,
    })
    expect(scoreGuess('Elephant', 'Elephant', roster, -250, 0)).toEqual({
      solved: true,
      elapsedMs: 0,
      attempts: 1,
    })
  })

  it('evaluates the last in-time input at or past the 30s deadline', () => {
    expect(scoreGuess('Elephant', 'Elephant', roster, ROUND_MS + 400, 1)).toEqual({
      solved: true,
      elapsedMs: ROUND_MS,
      attempts: 2,
    })
    expect(scoreGuess('Goose', 'Elephant', roster, ROUND_MS, 2)).toEqual({
      solved: false,
      elapsedMs: ROUND_MS,
      attempts: 3,
    })
    expect(scoreGuess('   ', 'Elephant', roster, ROUND_MS + 100, 2)).toEqual({
      solved: false,
      elapsedMs: ROUND_MS,
      attempts: 2,
    })
    expect(scoreGuess('', 'Elephant', roster, ROUND_MS, 0)).toEqual({
      solved: false,
      elapsedMs: ROUND_MS,
      attempts: 0,
    })
  })
})

describe('hint timing', () => {
  it('stays hidden before 15s and once the round reaches 30s', () => {
    expect(shouldShowHint(HINT_MS - 1, '', 0)).toBe(false)
    expect(shouldShowHint(HINT_MS - 1, '', 2)).toBe(false)
    expect(shouldShowHint(ROUND_MS, '', 0)).toBe(false)
    expect(shouldShowHint(ROUND_MS + 500, '', 2)).toBe(false)
  })

  it('triggers from 15s onward when the draft is blank or a miss already happened', () => {
    expect(shouldShowHint(HINT_MS, '', 0)).toBe(true)
    expect(shouldShowHint(HINT_MS, '   ', 0)).toBe(true)
    expect(shouldShowHint(HINT_MS, 'Ele', 0)).toBe(false)
    expect(shouldShowHint(HINT_MS, 'Ele', 1)).toBe(true)
    expect(shouldShowHint(ROUND_MS - 1, 'Ele', 1)).toBe(true)
    expect(shouldShowHint(20_000, '', 0)).toBe(true)
  })
})
