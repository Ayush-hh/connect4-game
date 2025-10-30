// bot.js
// Simple tactical bot: try win, then block, then prefer center columns.

import { createEmptyBoard, ROWS, COLS } from './gameLogic.js';
import { dropToken, checkWin, isColumnAvailable } from './gameLogic.js';

// We will copy board and simulate moves
function copyBoard(board) {
  return board.map(row => row.slice());
}

// Return column index bot chooses (0..6); -1 if none.
export function chooseBotColumn(board, botToken = 'O', humanToken = 'X') {
  // 1) If bot can win next, play that
  for (let c = 0; c < COLS; c++) {
    if (!isColumnAvailable(board, c)) continue;
    const sim = copyBoard(board);
    // drop simulated token
    for (let r = ROWS - 1; r >= 0; r--) {
      if (sim[r][c] === null) { sim[r][c] = botToken; break; }
    }
    if (checkWin(sim, botToken)) return c;
  }
  // 2) If human can win next, block
  for (let c = 0; c < COLS; c++) {
    if (!isColumnAvailable(board, c)) continue;
    const sim = copyBoard(board);
    for (let r = ROWS - 1; r >= 0; r--) {
      if (sim[r][c] === null) { sim[r][c] = humanToken; break; }
    }
    if (checkWin(sim, humanToken)) return c;
  }
  // 3) Prefer center columns (3,2,4,1,5,0,6)
  const order = [3,2,4,1,5,0,6];
  for (let col of order) if (isColumnAvailable(board, col)) return col;
  return -1;
}
