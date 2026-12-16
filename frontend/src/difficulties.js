// Nazivi i opisi nivoa težine za prikaz u interfejsu.
// ZAŠTO je ovde samo tekst: pravo vreme i dubina su na serveru, u klasi Difficulty
// (Difficulty.cs). Frontend šalje samo naziv nivoa ("easy", "medium" ili "hard"),
// pa se nivoi menjaju na jednom mestu, na serveru.
export const DIFFICULTIES = [
  { value: 'easy', label: 'Lako', description: '100 ms, dubina do 2' },
  { value: 'medium', label: 'Srednje', description: '300 ms, dubina do 5' },
  { value: 'hard', label: 'Teško', description: '500 ms, bez ograničenja dubine' },
];

// Vraća podatke o nivou za dati naziv, na primer za "hard" vraća nivo "Teško".
export function findDifficulty(value) {
  for (let i = 0; i < DIFFICULTIES.length; i++) {
    if (DIFFICULTIES[i].value === value) {
      return DIFFICULTIES[i];
    }
  }
  return DIFFICULTIES[0];
}
