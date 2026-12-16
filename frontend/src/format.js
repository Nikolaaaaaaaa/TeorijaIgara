// Pomoćne funkcije za prikaz brojeva na srpski način (192.241 i 3,25 ms).

// Vrednost pobede na serveru (Heuristic.WinScore u Heuristic.cs). Ocena veća od
// ove znači da AI vidi sigurnu pobedu, a manja od njene negativne vrednosti siguran poraz.
const WIN_SCORE = 1000000;

// Ispisuje ceo broj sa tačkom za hiljade, na primer 292.241.
export function formatNumber(value) {
  return value.toLocaleString('sr-RS');
}

// Ispisuje vreme u milisekundama, sa najviše dve decimale.
export function formatMs(value) {
  return value.toLocaleString('sr-RS', { maximumFractionDigits: 2 }) + ' ms';
}

// Ispisuje ocenu kolone. Sigurnu pobedu i poraz ispisuje rečima.
// ZAŠTO: broj 1.000.008 gledaocu ništa ne govori, a reč "pobeda" govori sve.
export function formatScore(score) {
  if (score >= WIN_SCORE) {
    return 'pobeda';
  }
  if (score <= -WIN_SCORE) {
    return 'poraz';
  }
  return String(score);
}

// Računa za koliko je procenata alfa-beta manja od Minimax-a (broj čvorova ili vreme).
export function formatSavings(minimaxValue, alphaBetaValue) {
  if (minimaxValue <= 0) {
    return '–';
  }
  const percent = (1 - alphaBetaValue / minimaxValue) * 100;
  return percent.toLocaleString('sr-RS', { maximumFractionDigits: 1 }) + '%';
}

// Prikazuje broj kolone ljudima.
// ZAŠTO + 1: u kodu se kolone broje od 0 do 6, a ljudi broje od 1 do 7.
export function formatColumn(column) {
  return String(column + 1);
}
