// Logika igre na frontendu: tabla, ubacivanje žetona i provera pobede.
// ZAŠTO postoji i ovde, kad već postoji na serveru: server ne pamti partiju i
// samo računa potez AI-ja. Frontend mora sam da zna gde je žeton pao i da li je
// partija gotova, da bi odmah prikazao ishod. Pravila su ista kao u Board.cs.

export const ROWS = 6;
export const COLUMNS = 7;

export const EMPTY = 0;
export const PLAYER = 1;
export const AI = 2;

// Četiri pravca u kojima se traži četiri u nizu, kao [korak reda, korak kolone]:
// vodoravno, uspravno, dijagonala nadole (\) i dijagonala nagore (/).
const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
];

// Pravi praznu tablu: 6 redova sa po 7 nula. Red 0 je VRH table, kao na serveru.
export function createEmptyBoard() {
  const board = [];
  for (let row = 0; row < ROWS; row++) {
    const cells = [];
    for (let column = 0; column < COLUMNS; column++) {
      cells.push(EMPTY);
    }
    board.push(cells);
  }
  return board;
}

// Pravi kopiju table.
// ZAŠTO: React osveži ekran samo kada dobije NOV niz. Kada bismo menjali stari
// niz, React ne bi primetio promenu i žeton se ne bi pojavio.
function copyBoard(board) {
  const copy = [];
  for (let row = 0; row < ROWS; row++) {
    copy.push(board[row].slice());
  }
  return copy;
}

// Proverava da li u kolonu može da se ubaci žeton.
// Kolona je puna kada je zauzeto njeno najviše polje (red 0).
export function isValidMove(board, column) {
  if (column < 0 || column >= COLUMNS) {
    return false;
  }
  return board[0][column] === EMPTY;
}

// Vraća red u koji će žeton pasti: prvo prazno polje gledano odozdo.
function findDropRow(board, column) {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][column] === EMPTY) {
      return row;
    }
  }
  return -1;
}

// Vraća NOVU tablu na kojoj je žeton ubačen u datu kolonu.
// Pre poziva treba proveriti isValidMove.
export function dropPiece(board, column, piece) {
  const newBoard = copyBoard(board);
  const row = findDropRow(board, column);
  newBoard[row][column] = piece;
  return newBoard;
}

// Proverava da li je tabla puna: dovoljno je da je pun najviši red.
export function isBoardFull(board) {
  for (let column = 0; column < COLUMNS; column++) {
    if (board[0][column] === EMPTY) {
      return false;
    }
  }
  return true;
}

// Traži četiri žetona datog igrača u nizu i vraća njihova polja kao
// [[red, kolona], ...], ili null ako ih nema.
// ZAŠTO vraća polja, a ne samo da/ne: ekran ističe pobedničku četvorku.
// ZAŠTO preko pravaca: od svakog polja krećemo u svakom od 4 pravca i gledamo
// 4 polja. Isto kao u Board.cs, samo zapisano kraće.
export function findWinningCells(board, piece) {
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      for (let i = 0; i < DIRECTIONS.length; i++) {
        const cells = getLine(row, column, DIRECTIONS[i]);
        if (cells !== null && allCellsHave(board, cells, piece)) {
          return cells;
        }
      }
    }
  }
  return null;
}

// Vraća 4 polja koja počinju u (row, column) i idu u datom pravcu,
// ili null ako bi niz izašao van table.
function getLine(row, column, direction) {
  const cells = [];
  for (let step = 0; step < 4; step++) {
    const cellRow = row + step * direction[0];
    const cellColumn = column + step * direction[1];
    if (!isInside(cellRow, cellColumn)) {
      return null;
    }
    cells.push([cellRow, cellColumn]);
  }
  return cells;
}

// Proverava da li je polje unutar table.
function isInside(row, column) {
  return row >= 0 && row < ROWS && column >= 0 && column < COLUMNS;
}

// Proverava da li sva data polja sadrže žeton datog igrača.
function allCellsHave(board, cells, piece) {
  for (let i = 0; i < cells.length; i++) {
    if (board[cells[i][0]][cells[i][1]] !== piece) {
      return false;
    }
  }
  return true;
}

// Proverava da li je polje deo pobedničke četvorke (da bi se istaklo na ekranu).
export function isWinningCell(winningCells, row, column) {
  if (winningCells === null) {
    return false;
  }
  for (let i = 0; i < winningCells.length; i++) {
    if (winningCells[i][0] === row && winningCells[i][1] === column) {
      return true;
    }
  }
  return false;
}
