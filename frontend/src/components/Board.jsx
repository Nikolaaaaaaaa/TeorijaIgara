import { COLUMNS, EMPTY, PLAYER, ROWS, isValidMove, isWinningCell } from '../gameLogic.js';

// Tabla 6 x 7. Svaka kolona je jedno dugme: klik bilo gde u koloni ubacuje žeton.
// ZAŠTO kolona kao dugme: igrač bira kolonu, a ne polje, pa je cela kolona
// "meta" za klik. Dugme se samo onemogući kada je kolona puna ili kada AI razmišlja.
// ZAŠTO je ovde lambda: svaka kolona mora da prijavi SVOJ broj kada se klikne.
export default function Board({ board, winningCells, disabled, lost, onColumnClick }) {
  const columns = [];
  for (let column = 0; column < COLUMNS; column++) {
    columns.push(
      <button
        key={column}
        type="button"
        className="board-column"
        disabled={disabled || !isValidMove(board, column)}
        onClick={() => onColumnClick(column)}
        aria-label={'Kolona ' + (column + 1)}
      >
        {createCells(board, winningCells, column)}
      </button>,
    );
  }

  return <div className={lost ? 'board board-lost' : 'board'}>{columns}</div>;
}

// Pravi 6 polja jedne kolone, odozgo nadole.
function createCells(board, winningCells, column) {
  const cells = [];
  for (let row = 0; row < ROWS; row++) {
    const winning = isWinningCell(winningCells, row, column);
    cells.push(
      <span key={row} className={winning ? 'cell cell-winning' : 'cell'}>
        <Piece value={board[row][column]} row={row} />
      </span>,
    );
  }
  return cells;
}

// Jedan žeton. Prazno polje nema žeton.
// ZAŠTO animacija pada radi sama: žeton se u HTML-u pojavi tek kada padne, a CSS
// animacija se pokreće čim se element pojavi. Stari žetoni ostaju na mestu, pa se
// njihova animacija ne ponavlja.
// ZAŠTO "--row": CSS iz broja reda računa koliko visoko žeton počinje pad.
function Piece({ value, row }) {
  if (value === EMPTY) {
    return null;
  }
  const colorClass = value === PLAYER ? 'piece-player' : 'piece-ai';
  return <span className={'piece piece-dropping ' + colorClass} style={{ '--row': row }} />;
}
