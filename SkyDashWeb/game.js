/* ============================================================
   Sky Dash — Game logic
   ============================================================
   Ganti PARTNER_URL di bawah ini ke URL tujuan popup Anda.
   Saat ini menunjuk ke halaman /portfolio di domain sendiri,
   tapi bisa juga URL eksternal (mis. https://instagram.com/...).
   ============================================================ */

const PARTNER_URL  = "https://skydashindo.com/portfolio";
const POPUP_KEY    = "skydash_popup_shown_v1";
const HISCORE_KEY  = "skydash_hi_score_v1";

// ---- Physics & geometry constants ----
const GRAVITY        = 0.55;
const JUMP_VELOCITY  = -10.5;
const PIPE_WIDTH     = 64;
const PIPE_GAP       = 190;
const PIPE_INTERVAL  = 1500; // ms between spawns
const PIPE_SPEED     = 3.2;
const PLAYER_X       = 64;
const PLAYER_SIZE    = 44;

// ---- DOM refs ----
const gameArea      = document.getElementById("gameArea");
const playerEl      = document.getElementById("player");
const pipesEl       = document.getElementById("pipes");
const starsEl       = document.getElementById("stars");
const liveScoreEl   = document.getElementById("liveScore");
const bestScoreEl   = document.getElementById("bestScore");
const menuOverlay   = document.getElementById("menuOverlay");
const gameOverEl    = document.getElementById("gameOverOverlay");
const finalScoreEl  = document.getElementById("finalScore");
const finalBestEl   = document.getElementById("finalBest");
const playAgainBtn  = document.getElementById("playAgainBtn");
const welcomeModal  = document.getElementById("welcomeModal");
const popupVisitBtn = document.getElementById("popupVisitBtn");
const popupDismissBtn = document.getElementById("popupDismissBtn");

// ---- Game state ----
let phase = "menu"; // menu | playing | gameover
let playerY = 0;
let velocity = 0;
let pipes = [];
let pipeIdCounter = 0;
let lastPipeSpawn = 0;
let score = 0;
let highScore = 0;
let rafId = null;
let areaWidth = 0;
let areaHeight = 0;

// ---- Helpers ----
function storageGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (e) { return fallback; }
}
function storageSet(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
}

function measureArea() {
  const r = gameArea.getBoundingClientRect();
  areaWidth = r.width;
  areaHeight = r.height;
}

function buildStars() {
  starsEl.innerHTML = "";
  const count = 28;
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    const size = Math.random() * 2 + 1;
    s.style.width = size + "px";
    s.style.height = size + "px";
    s.style.top = (Math.random() * areaHeight) + "px";
    s.style.left = (Math.random() * areaWidth) + "px";
    s.style.opacity = (Math.random() * 0.6 + 0.2).toFixed(2);
    starsEl.appendChild(s);
  }
}

function setPlayerTransform() {
  const tilt = Math.max(-25, Math.min(70, velocity * 4));
  playerEl.style.transform = `translate(${PLAYER_X}px, ${playerY}px) rotate(${tilt}deg)`;
}

function resetWorld() {
  playerY = (areaHeight - PLAYER_SIZE) / 2;
  velocity = 0;
  pipes = [];
  pipesEl.innerHTML = "";
  pipeIdCounter = 0;
  lastPipeSpawn = 0;
  score = 0;
  liveScoreEl.textContent = "0";
  setPlayerTransform();
}

function spawnPipe() {
  const minGap = 80;
  const maxGap = areaHeight - PIPE_GAP - 80;
  if (maxGap < minGap) return;
  const gapY = Math.random() * (maxGap - minGap) + minGap;
  const id = ++pipeIdCounter;
  const startX = areaWidth + PIPE_WIDTH;

  const top = document.createElement("div");
  top.className = "pipe-segment";
  top.style.left = startX + "px";
  top.style.top = "0px";
  top.style.height = gapY + "px";

  const topCap = document.createElement("div");
  topCap.className = "pipe-cap";
  topCap.style.left = (startX - 4) + "px";
  topCap.style.top = (gapY - 12) + "px";

  const bottom = document.createElement("div");
  bottom.className = "pipe-segment";
  bottom.style.left = startX + "px";
  bottom.style.top = (gapY + PIPE_GAP) + "px";
  bottom.style.height = (areaHeight - gapY - PIPE_GAP) + "px";

  const bottomCap = document.createElement("div");
  bottomCap.className = "pipe-cap";
  bottomCap.style.left = (startX - 4) + "px";
  bottomCap.style.top = (gapY + PIPE_GAP) + "px";

  pipesEl.appendChild(top);
  pipesEl.appendChild(topCap);
  pipesEl.appendChild(bottom);
  pipesEl.appendChild(bottomCap);

  pipes.push({
    id, x: startX, gapY,
    scored: false,
    elements: [top, topCap, bottom, bottomCap]
  });
}

function endGame() {
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
  phase = "gameover";
  liveScoreEl.classList.remove("visible");
  if (score > highScore) {
    highScore = score;
    storageSet(HISCORE_KEY, highScore);
    bestScoreEl.textContent = highScore;
  }
  finalScoreEl.textContent = score;
  finalBestEl.textContent = highScore;
  gameOverEl.classList.remove("hidden");
}

function loop(timestamp) {
  // Physics
  velocity += GRAVITY;
  playerY += velocity;
  setPlayerTransform();

  // Spawn
  if (timestamp - lastPipeSpawn > PIPE_INTERVAL) {
    lastPipeSpawn = timestamp;
    spawnPipe();
  }

  // Move + cull + scoring + collision
  let scoredThis = 0;
  const survivors = [];
  for (const p of pipes) {
    p.x -= PIPE_SPEED;
    const cap = p.elements[1], bottomCap = p.elements[3];
    p.elements[0].style.left = p.x + "px";
    cap.style.left = (p.x - 4) + "px";
    p.elements[2].style.left = p.x + "px";
    bottomCap.style.left = (p.x - 4) + "px";

    if (!p.scored && p.x + PIPE_WIDTH < PLAYER_X) {
      p.scored = true;
      scoredThis++;
    }

    if (p.x + PIPE_WIDTH > -10) {
      survivors.push(p);
    } else {
      p.elements.forEach(el => el.remove());
    }
  }
  pipes = survivors;

  // Floor / ceiling
  if (playerY < 0 || playerY + PLAYER_SIZE > areaHeight) {
    endGame();
    return;
  }
  // Pipe collision
  for (const p of pipes) {
    const inX = (PLAYER_X + PLAYER_SIZE) > p.x && PLAYER_X < (p.x + PIPE_WIDTH);
    if (!inX) continue;
    if (playerY < p.gapY || (playerY + PLAYER_SIZE) > (p.gapY + PIPE_GAP)) {
      endGame();
      return;
    }
  }

  if (scoredThis > 0) {
    score += scoredThis;
    liveScoreEl.textContent = score;
  }

  rafId = requestAnimationFrame(loop);
}

function startGame() {
  resetWorld();
  phase = "playing";
  menuOverlay.classList.add("hidden");
  gameOverEl.classList.add("hidden");
  liveScoreEl.classList.add("visible");
  velocity = JUMP_VELOCITY;
  lastPipeSpawn = performance.now();
  rafId = requestAnimationFrame(loop);
}

function handleTap(e) {
  if (e) { e.preventDefault(); }
  if (phase === "playing") {
    velocity = JUMP_VELOCITY;
  } else {
    startGame();
  }
}

// ---- Welcome popup ----
function showWelcomeIfNeeded() {
  // Override: `?popup=1` URL param force-clears the flag (useful for testing).
  const force = new URLSearchParams(window.location.search).get("popup") === "1";
  if (force) {
    try { localStorage.removeItem(POPUP_KEY); } catch (e) {}
  }
  const seen = storageGet(POPUP_KEY, false);
  if (seen) return;
  setTimeout(() => { welcomeModal.classList.remove("hidden"); }, 600);
}

function dismissPopup(visit) {
  welcomeModal.classList.add("hidden");
  storageSet(POPUP_KEY, true);
  if (visit) {
    window.open(PARTNER_URL, "_blank", "noopener,noreferrer");
  }
}

// ---- Wire up events ----
gameArea.addEventListener("pointerdown", handleTap, { passive: false });
gameArea.addEventListener("touchstart",  handleTap, { passive: false });
document.addEventListener("keydown", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp") handleTap(e);
});

playAgainBtn.addEventListener("click", (e) => { e.stopPropagation(); startGame(); });
popupVisitBtn.addEventListener("click", () => dismissPopup(true));
popupDismissBtn.addEventListener("click", () => dismissPopup(false));

window.addEventListener("resize", () => {
  measureArea();
  buildStars();
  if (phase === "menu") {
    playerY = (areaHeight - PLAYER_SIZE) / 2;
    setPlayerTransform();
  }
});

// ---- Boot ----
(function init() {
  measureArea();
  buildStars();
  highScore = storageGet(HISCORE_KEY, 0) || 0;
  bestScoreEl.textContent = highScore;
  playerY = (areaHeight - PLAYER_SIZE) / 2;
  setPlayerTransform();
  showWelcomeIfNeeded();
})();
