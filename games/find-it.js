// ===== Find It (single player for now, 4 columns, auto-fit grid) =====

const FIND_SETTINGS = {
  rounds: 8,
  columns: 4,
  pointsPerCorrect: 10,
  pointsPerWrong: 5,
    maxWrong: 3,              // wrong taps allowed per round
  feedbackTime: 1,
  topSpace: 52,             // space at the top for the hint text
  gap: 8,                   // gap between cards (pixels)
  pad: 12,                  // side and bottom padding (pixels)
  levels: {
    // targetMin and targetMax: the number of target cards changes every round
    easy:   { rows: 3, targetMin: 2, targetMax: 3, memorizeTime: 5 },
    medium: { rows: 4, targetMin: 2, targetMax: 4, memorizeTime: 2.5 },
    hard:   { rows: 5, targetMin: 3, targetMax: 5, memorizeTime: 2 }
  }
};

const FIND_ICON_SETS = {
  emoji:   ["😀", "🐱", "🐶", "⭐", "🍎", "🚀", "🌙", "🎈", "🐸", "🌸", "🍕", "⚽"],
  animals: ["🐱", "🐶", "🐰", "🦊", "🐸", "🐵", "🐼", "🦁", "🐯", "🐮", "🐷", "🐔"],
  shapes:  ["●", "■", "▲", "★", "◆", "♥", "✚", "⬟"]
};

const FI_BACK_BG = "url('assets/images/logo.png') center / cover no-repeat #0a0f2c";
const FI_FACE_BG = "#1e1b4b";

let fi = null;

const FindItGame = {
  start: function (container, levelName, iconSetName, onFinish) {
    FindItGame.stop();
    container.innerHTML = "";

    const level = FIND_SETTINGS.levels[levelName] || FIND_SETTINGS.levels.easy;
    const icons = FIND_ICON_SETS[iconSetName] || FIND_ICON_SETS.emoji;

    const hint = document.createElement("div");
    hint.className = "game-hint";

    // Grid is absolutely placed, so its size never changes the game area height
    const grid = document.createElement("div");
    grid.style.cssText =
      "position:absolute;top:0;left:0;right:0;bottom:0;" +
      "display:grid;justify-content:center;align-content:start;" +
      "box-sizing:border-box;";

    container.appendChild(hint);
    container.appendChild(grid);

    fi = {
      container: container,
      grid: grid,
      hint: hint,
      level: level,
      icons: icons,
      onFinish: onFinish,
      round: 0,
      score: 0,
      phase: "memorize",    // "memorize", "find", "feedback"
      phaseTime: 0,
      cards: [],
      targetIcon: null,
      targetsLeft: 0,
      paused: false,
      lastTime: 0,
      rafId: null
    };

    document.getElementById("game-score").textContent = "Score: 0";
    fi.rafId = requestAnimationFrame(fiLoop);
    fiNextRound();
  },

  pause: function () {
    if (fi) fi.paused = true;
  },

  resume: function () {
    if (fi) {
      fi.paused = false;
      fi.lastTime = 0;
    }
  },

  stop: function () {
    if (fi && fi.rafId) cancelAnimationFrame(fi.rafId);
    fi = null;
  }
};

// Re-fit the grid when the window size changes
window.addEventListener("resize", function () {
  if (fi) fiLayout();
});

function fiShuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function fiLoop(now) {
  if (!fi) return;
  if (!fi.lastTime) fi.lastTime = now;
  const dt = Math.min((now - fi.lastTime) / 1000, 0.05);
  fi.lastTime = now;

  if (!fi.paused) fiUpdate(dt);

  if (fi) fi.rafId = requestAnimationFrame(fiLoop);
}

function fiUpdate(dt) {
  const s = fi;
  if (!s) return;

  if (s.phase === "memorize") {
    s.phaseTime += dt;
    if (s.phaseTime >= s.level.memorizeTime) fiStartFinding();
  } else if (s.phase === "feedback") {
    s.phaseTime += dt;
    if (s.phaseTime >= FIND_SETTINGS.feedbackTime) fiNextRound();
  }
}

// Sets card size so that all rows and columns fit inside the game area
function fiLayout() {
  const s = fi;
  if (!s) return;

  const cols = FIND_SETTINGS.columns;
  const rows = s.level.rows;
  const gap = FIND_SETTINGS.gap;
  const pad = FIND_SETTINGS.pad;
  const top = FIND_SETTINGS.topSpace;

  const W = s.container.clientWidth || 320;
  const H = s.container.clientHeight || 500;

  const cardByWidth = (W - 2 * pad - (cols - 1) * gap) / cols;
  const cardByHeight = (H - top - pad - (rows - 1) * gap) / rows;
  const size = Math.floor(Math.max(28, Math.min(cardByWidth, cardByHeight)));

  s.grid.style.gridTemplateColumns = "repeat(" + cols + ", " + size + "px)";
  s.grid.style.gridTemplateRows = "repeat(" + rows + ", " + size + "px)";
  s.grid.style.gap = gap + "px";
  s.grid.style.padding = top + "px " + pad + "px " + pad + "px";

  s.cards.forEach(function (c) {
    c.el.style.width = size + "px";
    c.el.style.height = size + "px";
    c.el.style.fontSize = Math.floor(size * 0.5) + "px";
  });
}

// Builds a new round: random number of targets, shuffled cards, then fit the grid
function fiNextRound() {
  const s = fi;
  if (!s) return;

  s.round++;

  if (s.round > FIND_SETTINGS.rounds) {
    const finish = s.onFinish;
    const finalScore = s.score;
    FindItGame.stop();
    finish(finalScore);
    return;
  }

  const total = FIND_SETTINGS.columns * s.level.rows;
  const target = s.icons[Math.floor(Math.random() * s.icons.length)];
  const others = s.icons.filter(function (ic) { return ic !== target; });

  // Number of target cards for this round (random between min and max)
  const min = s.level.targetMin;
  const max = s.level.targetMax;
  const targetCount = min + Math.floor(Math.random() * (max - min + 1));

  const deck = [];
  for (let i = 0; i < targetCount; i++) deck.push(target);
  while (deck.length < total) {
    deck.push(others[Math.floor(Math.random() * others.length)]);
  }
  fiShuffle(deck);

  s.grid.innerHTML = "";
  s.cards = deck.map(function (icon) {
    const el = document.createElement("div");
    el.className = "fi-card";
    el.style.aspectRatio = "auto";

    const card = { el: el, icon: icon, revealed: false };
    el.addEventListener("click", function () { fiTap(card); });

    s.grid.appendChild(el);
    return card;
  });

  s.targetIcon = target;
  s.targetsLeft = targetCount;
    s.wrongs = 0;
  s.phase = "memorize";
  s.phaseTime = 0;

  // Memorize: every card shows its icon
  s.cards.forEach(function (c) { fiFace(c, true); });

  fiLayout();

  s.hint.textContent =
    "Round " + s.round + " of " + FIND_SETTINGS.rounds +
    ": remember " + target + " (" + targetCount + " cards)";
  document.getElementById("game-score").textContent = "Score: " + s.score;
}

// All cards turn face down, the player starts finding
function fiStartFinding() {
  const s = fi;
  s.phase = "find";
  s.phaseTime = 0;
  s.cards.forEach(function (c) {
    c.revealed = false;
    fiFace(c, false);
  });
  s.hint.textContent = "Find all " + s.targetIcon + " cards (" + s.targetsLeft + " left)";
}

function fiTap(card) {
  const s = fi;
  if (!s || s.phase !== "find" || s.paused || card.revealed) return;

  card.revealed = true;
  fiFace(card, true);

  if (card.icon === s.targetIcon) {
    s.score += FIND_SETTINGS.pointsPerCorrect;
    fiMark(card, "#22c55e");
    s.targetsLeft--;

    if (s.targetsLeft <= 0) {
      s.phase = "feedback";
      s.phaseTime = 0;
      s.hint.textContent = "Round complete! +" + FIND_SETTINGS.pointsPerCorrect;
    } else {
      s.hint.textContent =
        "Correct! +" + FIND_SETTINGS.pointsPerCorrect + " (" + s.targetsLeft + " left)";
    }
  } else {
    s.score = Math.max(0, s.score - FIND_SETTINGS.pointsPerWrong);
    s.wrongs++;
    fiMark(card, "#f87171");

    const left = FIND_SETTINGS.maxWrong - s.wrongs;

    if (left <= 0) {
      // Out of chances: show the remaining target cards and end the round
      s.cards.forEach(function (c) {
        if (c.icon === s.targetIcon && !c.revealed) {
          c.revealed = true;
          fiFace(c, true);
          fiMark(c, "#facc15");
        }
      });
      s.phase = "feedback";
      s.phaseTime = 0;
      s.hint.textContent = "Out of chances! Round over";
    } else {
      s.hint.textContent =
        "Wrong! -" + FIND_SETTINGS.pointsPerWrong + " (" + left + " chances left)";
    }
  }

  document.getElementById("game-score").textContent = "Score: " + s.score;
}

function fiFace(card, show) {
  card.el.textContent = show ? card.icon : "";
  card.el.style.background = show ? FI_FACE_BG : FI_BACK_BG;
  card.el.style.borderColor = show ? "#8b5cf6" : "#22d3ee";
}

function fiMark(card, color) {
  card.el.style.borderColor = color;
}