import { COLUMNS, isValidMove } from '../gameLogic.js';
import { formatScore } from '../format.js';

// Red sa ocenama iznad table: koliko je AI ocenio svaku kolonu pri poslednjem potezu.
// ZAŠTO "≤" ispred ostalih ocena: zbog odsecanja u korenu, alfa-beta tačno
// izračuna samo ocenu izabrane kolone. Za ostale samo dokaže da nisu bolje,
// pa je njihov broj gornja granica (prava ocena je manja ili jednaka).
// scoredBoard je tabla na kojoj je AI birao potez: kolone koje su tada bile
// pune nisu ocenjivane, pa iznad njih nema broja.
// visible kaže da li je prekidač Analitika uključen. Kada nije, red je nevidljiv,
// ali ostaje na svom mestu (vidi .column-scores-hidden u styles.css).
// ZAŠTO se red ne briše: stoji iznad table, pa bi tabla bez njega skočila nagore.
export default function ColumnScores({ stats, scoredBoard, visible }) {
  const cells = [];
  for (let column = 0; column < COLUMNS; column++) {
    const best = stats !== null && column === stats.bestColumn;
    cells.push(
      <span key={column} className={best ? 'column-score column-score-best' : 'column-score'}>
        {getScoreText(stats, scoredBoard, column)}
      </span>,
    );
  }

  return (
    <div
      className={visible ? 'column-scores' : 'column-scores column-scores-hidden'}
      aria-label="Ocene AI-ja za svaku kolonu"
    >
      {cells}
    </div>
  );
}

// Vraća tekst ocene za jednu kolonu, ili prazan tekst ako ocene nema.
function getScoreText(stats, scoredBoard, column) {
  if (stats === null || stats.completedDepth === 0) {
    return '';
  }
  if (scoredBoard !== null && !isValidMove(scoredBoard, column)) {
    return '';
  }
  const text = formatScore(stats.columnScores[column]);
  if (column === stats.bestColumn) {
    return text;
  }
  return '≤ ' + text;
}
