// gameLogic.js
// Board represented as rows x cols => 6 rows, 7 columns.
// board[row][col], row 0 = top, row 5 = bottom

export const ROWS = 6;
export const COLS = 7;

export function createEmptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

// Try drop token into column. token = 'X' or 'O'.
// Returns { row, col } if placed, or null if column full.
export function dropToken(board, col, token) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === null) {
      board[r][col] = token;
      return { row: r, col };
    }
  }
  return null;
}

export function isColumnAvailable(board, col) {
  return board[0][col] === null;
}

export function checkWin(board, token) {
  // horizontal, vertical, diagonal checks
  // horizontal
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (board[r][c] === token &&
          board[r][c+1] === token &&
          board[r][c+2] === token &&
          board[r][c+3] === token) return true;
    }
  }
  // vertical
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      if (board[r][c] === token &&
          board[r+1][c] === token &&
          board[r+2][c] === token &&
          board[r+3][c] === token) return true;
    }
  }
  // diagonal down-right
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (board[r][c] === token &&
          board[r+1][c+1] === token &&
          board[r+2][c+2] === token &&
          board[r+3][c+3] === token) return true;
    }
  }
  // diagonal up-right
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      if (board[r][c] === token &&
          board[r-1][c+1] === token &&
          board[r-2][c+2] === token &&
          board[r-3][c+3] === token) return true;
    }
  }
  return false;
}

export function isBoardFull(board) {
  for (let c = 0; c < COLS; c++) {
    if (board[0][c] === null) return false;
  }
  return true;
}
