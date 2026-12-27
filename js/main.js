// Dash Hunter — Main Entry Point

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Logical game resolution (16:9)
const GAME_WIDTH = 1280;
const GAME_HEIGHT = 720;

const state = {
  mode: "title", // "title" | "playing"
  time: 0,
  lastTimestamp: 0,
  keys: new Set(),
};

function setupCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = GAME_WIDTH * dpr;
  canvas.height = GAME_HEIGHT * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function handleKeyDown(event) {
  const key = event.key.toLowerCase();
  state.keys.add(key);

  if (
    ["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)
  ) {
    event.preventDefault();
  }

  if (state.mode === "title" && (key === "enter" || key === " ")) {
    state.mode = "playing";
  } else if (state.mode === "playing" && key === "escape") {
    state.mode = "title";
  }
}

function handleKeyUp(event) {
  state.keys.delete(event.key.toLowerCase());
}

function update(dt) {
  state.time += dt;
}

function drawBackground() {
  // Deep slate gradient
  const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  grad.addColorStop(0, "#0f172a");
  grad.addColorStop(1, "#020617");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle scrolling grid
  const gridSize = 48;
  const offset = (state.time * 24) % gridSize;
  ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
  ctx.lineWidth = 1;
  ctx.beginPath();

  for (let x = -offset; x <= GAME_WIDTH; x += gridSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GAME_HEIGHT);
  }
  for (let y = 0; y <= GAME_HEIGHT; y += gridSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
  }
  ctx.stroke();

  // Floor horizon line
  const groundY = GAME_HEIGHT - 96;
  ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(GAME_WIDTH, groundY);
  ctx.stroke();
}

function drawTitleOverlay() {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#f8fafc";
  ctx.font = "800 72px system-ui, -apple-system, sans-serif";
  ctx.shadowColor = "rgba(56, 189, 248, 0.45)";
  ctx.shadowBlur = 24;
  ctx.fillText("DASH HUNTER", GAME_WIDTH / 2, GAME_HEIGHT / 2 - 42);

  ctx.shadowBlur = 0;
  const pulse = 0.65 + 0.35 * Math.sin(state.time * 4);
  ctx.fillStyle = `rgba(56, 189, 248, ${pulse})`;
  ctx.font = "600 22px system-ui, -apple-system, sans-serif";
  ctx.fillText("Press ENTER or SPACE to start", GAME_WIDTH / 2, GAME_HEIGHT / 2 + 28);
  ctx.restore();
}

function drawPlayingPlaceholder() {
  ctx.save();
  ctx.textAlign = "left";
  ctx.fillStyle = "#94a3b8";
  ctx.font = "600 18px system-ui, -apple-system, sans-serif";
  ctx.fillText("Dash Hunter — Game Loop Active (ESC for title)", 28, 36);
  ctx.restore();
}

function render() {
  drawBackground();

  if (state.mode === "title") {
    drawTitleOverlay();
  } else {
    drawPlayingPlaceholder();
  }
}

function gameLoop(timestamp) {
  if (!state.lastTimestamp) {
    state.lastTimestamp = timestamp;
  }
  const dt = Math.min((timestamp - state.lastTimestamp) / 1000, 0.05);
  state.lastTimestamp = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

function init() {
  setupCanvas();
  window.addEventListener("resize", setupCanvas);
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  requestAnimationFrame(gameLoop);
}

init();
