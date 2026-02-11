export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function defaultRandomIndex(max) {
  return Math.floor(Math.random() * max);
}

export function cellsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function isInBounds(cell, gridSize) {
  return cell.x >= 0 && cell.y >= 0 && cell.x < gridSize && cell.y < gridSize;
}

export function toDirection(value) {
  return value in DIRECTIONS ? value : null;
}

export function canTurn(currentDirection, nextDirection) {
  if (!nextDirection || !currentDirection) return false;
  return OPPOSITE[currentDirection] !== nextDirection;
}

export function spawnFood(gridSize, snake, randomIndex = defaultRandomIndex) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const openCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) openCells.push({ x, y });
    }
  }

  if (openCells.length === 0) return null;
  return openCells[randomIndex(openCells.length)];
}

export function createGame({ gridSize = 20, randomIndex = defaultRandomIndex } = {}) {
  const center = Math.floor(gridSize / 2);
  const snake = [{ x: center, y: center }];

  return {
    gridSize,
    snake,
    direction: "right",
    food: spawnFood(gridSize, snake, randomIndex),
    score: 0,
    status: "running",
  };
}

export function nextHead(head, direction) {
  const delta = DIRECTIONS[direction];
  return { x: head.x + delta.x, y: head.y + delta.y };
}

export function tickGame(state, { requestedDirection, randomIndex = defaultRandomIndex } = {}) {
  if (state.status !== "running") return state;

  const nextDirection = canTurn(state.direction, requestedDirection)
    ? requestedDirection
    : state.direction;

  const head = state.snake[0];
  const newHead = nextHead(head, nextDirection);

  if (!isInBounds(newHead, state.gridSize)) {
    return { ...state, direction: nextDirection, status: "game-over" };
  }

  const eating = state.food && cellsEqual(newHead, state.food);
  const blockingBody = eating ? state.snake : state.snake.slice(0, -1);
  const selfHit = blockingBody.some((part) => cellsEqual(part, newHead));

  if (selfHit) {
    return { ...state, direction: nextDirection, status: "game-over" };
  }

  const nextSnake = eating
    ? [newHead, ...state.snake]
    : [newHead, ...state.snake.slice(0, -1)];

  if (!eating) {
    return {
      ...state,
      direction: nextDirection,
      snake: nextSnake,
    };
  }

  const nextFood = spawnFood(state.gridSize, nextSnake, randomIndex);

  return {
    ...state,
    direction: nextDirection,
    snake: nextSnake,
    food: nextFood,
    score: state.score + 1,
    status: nextFood ? "running" : "won",
  };
}
