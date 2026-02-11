import test from "node:test";
import assert from "node:assert/strict";

import { createGame, tickGame, spawnFood } from "../src/snake.js";

test("snake moves one cell per tick", () => {
  const state = {
    gridSize: 10,
    snake: [{ x: 3, y: 3 }],
    direction: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running",
  };

  const next = tickGame(state);
  assert.deepEqual(next.snake, [{ x: 4, y: 3 }]);
  assert.equal(next.status, "running");
});

test("snake grows and increments score when eating", () => {
  const state = {
    gridSize: 10,
    snake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
    ],
    direction: "right",
    food: { x: 3, y: 2 },
    score: 1,
    status: "running",
  };

  const next = tickGame(state, { randomIndex: () => 0 });
  assert.equal(next.snake.length, 3);
  assert.equal(next.score, 2);
  assert.equal(next.snake[0].x, 3);
  assert.equal(next.snake[0].y, 2);
});

test("wall collision sets game over", () => {
  const state = {
    gridSize: 5,
    snake: [{ x: 4, y: 2 }],
    direction: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running",
  };

  const next = tickGame(state);
  assert.equal(next.status, "game-over");
});

test("self collision sets game over", () => {
  const state = {
    gridSize: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
    ],
    direction: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running",
  };

  const next = tickGame(state, { requestedDirection: "down" });
  assert.equal(next.status, "game-over");
});

test("spawnFood avoids snake cells and uses deterministic index", () => {
  const food = spawnFood(
    3,
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 0, y: 1 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
    ],
    () => 0,
  );

  assert.deepEqual(food, { x: 2, y: 2 });
});

test("createGame initializes a running game", () => {
  const state = createGame({ gridSize: 12, randomIndex: () => 0 });
  assert.equal(state.gridSize, 12);
  assert.equal(state.status, "running");
  assert.equal(state.snake.length, 1);
  assert.equal(state.score, 0);
});
