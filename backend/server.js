import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import { createEmptyBoard, dropToken, checkWin, isBoardFull, isColumnAvailable } from "./gameLogic.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.static(path.join(__dirname, "frontend")));

const server = http.createServer(app);
const io = new Server(server);

let waiting = null;
const games = {};

function startGame(socket, username) {
  const gameId = Date.now().toString();
  const board = createEmptyBoard();

  games[gameId] = {
    id: gameId,
    board,
    turn: "X",
    player: socket,
    playerName: username,
    bot: true
  };

  socket.join(gameId);
  socket.emit("game_started", { gameId, symbol: "X", opponent: "BOT" });

  io.to(gameId).emit("state", { board, turn: "X" });
}

io.on("connection", socket => {
  socket.on("join", ({ username }) => {
    if (!username) return;
    startGame(socket, username); 
  });

  socket.on("move", ({ gameId, col }) => {
    const game = games[gameId];
    if (!game) return;
    if (game.turn !== "X") return;

    col = Number(col);
    if (col < 0 || col > 6 || !isColumnAvailable(game.board, col)) return;

    dropToken(game.board, col, "X");

    io.to(gameId).emit("state", { board: game.board, turn: "O" });

    if (checkWin(game.board, "X")) {
      io.to(gameId).emit("game_over", { winner: game.playerName });
      delete games[gameId];
      return;
    }

    if (isBoardFull(game.board)) {
      io.to(gameId).emit("game_over", { draw: true });
      delete games[gameId];
      return;
    }

  });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

server.listen(3000, () => console.log("Server running at http://localhost:3000"));