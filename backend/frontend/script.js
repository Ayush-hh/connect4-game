// script.js (frontend)
const socket = io();

const joinArea = document.getElementById('join-area');
const gameArea = document.getElementById('game-area');
const joinBtn = document.getElementById('joinBtn');
const usernameInput = document.getElementById('username');
const infoDiv = document.getElementById('info');

const statusDiv = document.getElementById('status');
const gameIdDiv = document.getElementById('gameId');
const boardDiv = document.getElementById('board');
const colButtonsDiv = document.getElementById('col-buttons');
const leaderboardBtn = document.getElementById('leaderboardBtn');
const leaderboardPre = document.getElementById('leaderboard');

let myName = null;
let mySymbol = null; // 'X' or 'O'
let currentGameId = null;
let currentTurn = null;
let lastMove = null;

function createBoardUI() {
  boardDiv.innerHTML = '';
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 7; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r;
      cell.dataset.c = c;
      boardDiv.appendChild(cell);
    }
  }
  // Column buttons
  colButtonsDiv.innerHTML = '';
  for (let c = 0; c < 7; c++) {
    const b = document.createElement('button');
    b.className = 'colBtn';
    b.textContent = '↓';
    b.dataset.c = c;
    b.onclick = () => {
      if (!currentGameId) return alert('No active game');
      if (!mySymbol) return alert('Game not started yet.');
      if (currentTurn !== mySymbol) return alert('Not your turn');
      socket.emit('move', { gameId: currentGameId, col: Number(c) });
    };
    colButtonsDiv.appendChild(b);
  }
}

function renderBoard(board) {
  // board is array of rows [row][col]
  // iterate and set classes
  for (let r = 0; r < 6; r++) {
    for (let c = 0; c < 7; c++) {
      const idx = r * 7 + c;
      const cell = boardDiv.children[idx];
      const val = board[r][c];
      cell.className = 'cell' + (val ? ' ' + val : '');
    }
  }
}

joinBtn.onclick = () => {
  const username = usernameInput.value.trim();
  if (!username) return alert('Enter username');
  myName = username;
  socket.emit('join', { username });
  infoDiv.textContent = 'Joining...';
};

socket.on('waiting', (d) => {
  infoDiv.textContent = d.message || 'Waiting';
});

socket.on('game_started', (d) => {
  // d: { gameId, you, symbol, opponent }
  infoDiv.textContent = '';
  mySymbol = d.symbol;
  currentGameId = d.gameId;
  myName = d.you;
  joinArea.style.display = 'none';
  gameArea.style.display = 'block';
  statusDiv.textContent = `You: ${myName} (${mySymbol}) — opponent: ${d.opponent}`;
  gameIdDiv.textContent = `Game ID: ${currentGameId}`;
  createBoardUI();
});

socket.on('state', (d) => {
  // d: { board, turn, gameId, lastMove }
  currentTurn = d.turn;
  lastMove = d.lastMove || null;
  currentGameId = d.gameId || currentGameId;
  renderBoard(d.board);
  if (!d.turn) {
    statusDiv.textContent = 'Game ended';
  } else {
    const turnText = (d.turn === mySymbol) ? 'Your turn' : `Opponent's turn (${d.turn})`;
    statusDiv.textContent = `${turnText}`;
  }
});

socket.on('game_over', (d) => {
  // d: { result: 'win'|'draw', winner, board }
  renderBoard(d.board);
  if (d.result === 'draw') {
    alert('Game ended in a draw');
    statusDiv.textContent = 'Draw';
  } else if (d.result === 'win') {
    if (d.winner === myName) {
      alert('You won 🎉');
      statusDiv.textContent = 'You won!';
    } else {
      alert(`${d.winner} won 😕`);
      statusDiv.textContent = `${d.winner} won`;
    }
  }
  // allow join again
  joinArea.style.display = 'block';
  gameArea.style.display = 'none';
  // reset local state
  mySymbol = null;
  currentGameId = null;
  currentTurn = null;
});

socket.on('error_msg', (d) => {
  if (d && d.message) alert(d.message);
});

leaderboardBtn.onclick = () => {
  fetch('/api/leaderboard').then(r => r.json()).then(obj => {
    leaderboardPre.textContent = JSON.stringify(obj, null, 2);
  }).catch(e => console.warn(e));
};

// Initialize UI skeleton
createBoardUI();
