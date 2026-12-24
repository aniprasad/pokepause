// Derived offline from PokeAPI/pokeapi data/v2/csv (commit acf7a9d3):
// pokemon_species.csv, pokemon.csv, pokemon_types.csv, pokemon_evolution.csv,
// pokemon_stats.csv, pokemon_habitats.csv, types.csv, and items.csv.
// Every clue is original wording verified across Gen I-VI species (1-721),
// modern Gen IX evolution lines, and form-invariant traits, with each clue
// shared by 11-13 assigned species (and 23-369 eligible species overall).

export const POKEMON_CLUES = [
  // Single elemental type (0-17)
  "It's a Water-type Pokémon.",
  "It's a Fire-type Pokémon.",
  "It's a Grass-type Pokémon.",
  "It's an Electric-type Pokémon.",
  "It's an Ice-type Pokémon.",
  "It's a Fighting-type Pokémon.",
  "It's a Poison-type Pokémon.",
  "It's a Ground-type Pokémon.",
  "It's a Flying-type Pokémon.",
  "It's a Psychic-type Pokémon.",
  "It's a Bug-type Pokémon.",
  "It's a Rock-type Pokémon.",
  "It's a Ghost-type Pokémon.",
  "It's a Dragon-type Pokémon.",
  "It's a Dark-type Pokémon.",
  "It's a Steel-type Pokémon.",
  "It's a Fairy-type Pokémon.",
  "It's a Normal-type Pokémon.",

  // Typing structure (18-19)
  'It has two types.',
  'It has just one type.',

  // Introduction region (20-25)
  'It was first discovered in Kanto.',
  'It was first discovered in Johto.',
  'It was first discovered in Hoenn.',
  'It was first discovered in Sinnoh.',
  'It was first discovered in Unova.',
  'It was first discovered in Kalos.',

  // Evolution structure and methods (26-35)
  "It doesn't evolve from or into another Pokémon.",
  'It is the first stage of an evolution line.',
  'It is the middle stage of an evolution line.',
  'It is the final stage of an evolution line.',
  'It belongs to a three-stage evolution line.',
  'It belongs to a two-stage evolution line.',
  'An evolution stone brings out this form.',
  'An evolution stone can make it evolve.',
  'Trading is how it reaches this stage.',
  'It can evolve further when traded.',

  // Physical scale hidden by silhouettes (36-39)
  'It measures less than half a meter.',
  'It measures over two meters in height or length.',
  'It weighs less than five kilograms.',
  'It weighs over a hundred kilograms.',

  // Biological and visual trivia (40-41)
  'Males and females look different.',
  'This Pokémon has no known gender.',

  // Habitats for Gen I-III non-legendary species (42-49)
  'It is often found in forests.',
  'It is often found in grassy fields.',
  'It lives in or near rivers and lakes.',
  'It is often found in the mountains.',
  'It makes its home out in the sea.',
  'It is often spotted around towns and cities.',
  'It commonly makes its home in caves.',
  'It thrives in rocky, rugged terrain.',

  // Battle traits from invariant base stats (50-55)
  'It is known for high speed in battle.',
  'It moves quite slowly in battle.',
  'It is known for tough physical defense.',
  'It boasts impressive stamina and health.',
  'It favors special attacks over physical hits.',
  'It favors physical strikes over special moves.',
] as const

// Clue index into POKEMON_CLUES for National Pokédex numbers 1-721 (dex - 1).
export const DEX_CLUE_INDEX: readonly number[] = [
  /* 001-025 */  6,  2, 20,  1, 20, 29, 27, 20, 44, 30, 42,  8, 20, 28, 10, 18,  8, 42, 38, 31, 36, 49, 43, 37, 42,
  /* 026-050 */ 30, 49, 52,  6, 28, 18,  6, 28, 43, 45, 32, 33, 43, 16, 32, 20, 28, 18, 33, 43, 27, 10, 18, 42, 19,
  /* 051-075 */ 48, 17, 47, 27, 44,  5, 45, 33,  1, 44, 35,  5, 47, 50, 30,  5, 35, 45,  2, 18, 32, 46, 50, 45, 28,
  /* 076-100 */ 55, 31,  1,  9, 44, 36, 49, 20,  8, 40, 46,  4, 47,  6, 33,  4, 12, 35, 34, 48,  9, 19, 27, 44, 41,
  /* 101-125 */ 47, 33,  9,  7, 45, 20,  5, 31, 47,  6, 49, 35, 20,  2, 43, 20, 35,  0, 40, 46,  0, 47, 10,  4, 43,
  /* 126-150 */ 35, 20, 26, 44,  0,  4, 47, 36, 53,  3, 32, 47, 46, 54, 20, 46, 45, 39,  4, 20, 26, 20, 37, 30, 53,
  /* 151-175 */ 26, 19,  2, 21,  1, 43, 50, 21, 44, 37, 17, 19, 31, 17, 10, 40, 51,  6, 48, 46, 53,  3, 38, 21, 16,
  /* 176-200 */ 21, 42,  9, 43,  3, 21,  2, 28, 16, 11, 34, 21,  8, 50, 17, 33,  2, 42, 44,  7, 29, 52, 14, 34, 48,
  /* 201-225 */  9, 48, 40, 31, 15, 48, 31, 52, 47, 16, 38, 34, 11,  5, 42, 45, 21,  1, 45,  4, 48, 46, 21,  0, 21,
  /* 226-250 */ 46, 15, 49, 14, 13, 49, 55, 34, 17, 47, 51, 47, 54, 21, 45, 21, 47,  3, 21, 41, 11, 39, 45,  8, 53,
  /* 251-275 */ 21, 30, 22,  2, 19, 28,  1, 22,  7, 53, 43, 14, 43, 17, 22, 19, 42, 51,  6, 27,  0, 44, 27, 33, 14,
  /* 276-300 */ 36, 31,  8, 46, 47, 16, 54, 44, 29,  2,  5, 51, 42, 39, 18, 10, 41, 48, 17, 53, 45,  5, 44, 48, 42,
  /* 301-325 */ 32, 12, 48, 51, 11, 37,  9, 45, 43, 54, 38, 26, 10, 42, 43, 31, 40, 14, 46, 39, 46,  1, 45, 52,  9,
  /* 326-350 */ 54, 22, 55, 49, 13, 19, 49, 22, 42, 43, 37, 48, 41,  7, 53,  0, 44, 49,  9, 11, 46, 18, 11, 44, 37,
  /* 351-375 */ 36, 22, 12, 22, 12, 35, 42, 22, 55, 51, 48, 39, 30,  4, 22,  0, 34, 46, 40,  0, 49, 22, 13, 15, 49,
  /* 376-400 */ 18, 26, 39, 52, 22, 13, 22, 41, 13, 22, 41, 23, 55,  2, 23, 28,  5,  0, 28, 18, 38, 40, 29, 40, 17,
  /* 401-425 */ 19, 10, 23,  3, 40, 30,  6, 11, 55, 11, 52, 38, 18, 10, 23, 10, 38, 40, 29, 51, 31, 51,  7, 50, 36,
  /* 426-450 */ 12, 36, 50, 32, 29, 38, 29, 31, 36, 14, 15, 29, 51, 16, 53, 38, 14, 55, 13, 40, 17, 23, 15, 23,  7,
  /* 451-475 */  6, 14, 27,  6, 26, 23, 40,  8,  4, 37,  4,  3, 39,  7, 39, 34,  1, 32, 10, 19, 23,  7, 53, 54, 23,
  /* 476-500 */ 15, 23,  4, 41, 52, 26, 23, 37, 13, 15, 17, 12,  9, 41, 23, 50, 23, 41, 24, 30,  2, 37,  1, 30, 39,
  /* 501-525 */ 19, 30,  0, 24, 29, 38, 17, 24, 36, 14, 31,  2, 33,  1, 33,  0, 33,  9,  8, 28, 24, 27,  3, 36, 35,
  /* 526-550 */ 24,  8, 50,  7, 15, 53,  5, 35, 19, 38,  7, 24, 53,  5, 18, 10, 29, 18,  6, 50, 16, 32,  2, 32, 19,
  /* 551-575 */ 30, 55,  7, 55, 31, 24, 55, 10,  5, 14, 26, 12, 52, 11, 51, 27, 11,  6, 39, 14, 50, 33, 32, 27,  9,
  /* 576-600 */ 54, 51, 28,  9,  0, 18, 19,  4, 29, 17, 24, 26, 35, 34, 24,  6, 40, 12, 26, 27,  3, 15, 52, 41, 15,
  /* 601-625 */ 24, 38, 33,  3,  9, 29, 54, 12, 32, 24, 13, 55,  4, 37, 41, 35, 34, 53,  5, 29, 39, 12, 24, 55, 15,
  /* 626-650 */ 55, 24, 17,  8, 52,  1, 26, 27, 14, 39, 10, 54, 15, 11, 26,  8,  3,  1,  3,  7, 13, 41, 26, 15, 25,
  /* 651-675 */ 30, 52,  1, 28, 50, 36, 28,  0, 31,  7, 36, 25,  8, 30, 36, 54, 25, 54, 16, 38, 32,  2, 53,  5, 37,
  /* 676-700 */ 50, 25, 54, 12, 25, 32, 16, 34, 16, 34, 25, 14, 11, 52, 51, 25, 27, 54, 33,  3, 13, 25, 11, 37, 16,
  /* 701-721 */ 50,  3, 16, 25, 13, 39, 16, 12, 34, 35, 12, 51, 25,  8, 25, 37, 25, 13, 52, 41, 25,
]
