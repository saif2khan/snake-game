import { createGame, tickGame, toDirection } from "./snake.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const restartButton = document.getElementById("restart");
const controls = document.querySelector(".controls");

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;
const TICK_MS = 120;

const KEY_TO_DIR = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  a: "left",
  s: "down",
  d: "right",
};

let state = createGame({ gridSize: GRID_SIZE });
let queuedDirection = null;
let paused = false;

function setStatusText() {
  if (paused) {
    statusEl.textContent = "Paused";
    return;
  }
  if (state.status === "game-over") {
    statusEl.textContent = "Game Over";
    return;
  }
  if (state.status === "won") {
    statusEl.textContent = "You Win";
    return;
  }
  statusEl.textContent = "Running";
}

function drawCell(cell, color) {
  ctx.fillStyle = color;
  ctx.fillRect(cell.x * CELL_SIZE, cell.y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
}

function render() {
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (state.food) drawCell(state.food, "#ef4444");
  state.snake.forEach((part, index) => drawCell(part, index === 0 ? "#84cc16" : "#65a30d"));

  scoreEl.textContent = String(state.score);
  setStatusText();
}

function step() {
  if (!paused) {
    state = tickGame(state, { requestedDirection: queuedDirection });
    queuedDirection = null;
  }
  render();
}

function restart() {
  state = createGame({ gridSize: GRID_SIZE });
  queuedDirection = null;
  paused = false;
  render();
}

document.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (key === "p") {
    paused = !paused;
    setStatusText();
    return;
  }

  if (key === "r") {
    restart();
    return;
  }

  const direction = toDirection(KEY_TO_DIR[key]);
  if (!direction) return;

  queuedDirection = direction;
  event.preventDefault();
});

controls.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;

  const direction = toDirection(target.dataset.dir);
  if (!direction) return;

  queuedDirection = direction;
});

restartButton.addEventListener("click", restart);

render();
setInterval(step, TICK_MS);
