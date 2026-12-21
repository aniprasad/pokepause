import elephant from './art/animals/elephant.svg'
import octopus from './art/animals/octopus.svg'
import whale from './art/animals/whale.svg'
import giraffe from './art/animals/giraffe.svg'
import snail from './art/animals/snail.svg'
import rabbit from './art/animals/rabbit.svg'
import turtle from './art/animals/turtle.svg'

const animals = [
  { name: 'Elephant', art: elephant },
  { name: 'Octopus', art: octopus },
  { name: 'Whale', art: whale },
  { name: 'Giraffe', art: giraffe },
  { name: 'Snail', art: snail },
  { name: 'Rabbit', art: rabbit },
  { name: 'Turtle', art: turtle },
]

export const animalNames = animals.map(({ name }) => name)

export function puzzleFor(day: number, practiceRound = 0) {
  // Go backwards for practice so the first extra round isn't tomorrow's daily.
  const count = animals.length
  return animals[(day + count - (practiceRound % count)) % count]
}
