// ===== Keep Your Eye (first working version) =====

const KYE_SETTINGS = {
  rounds: 5,
  memorizeTime: 2,
  pointsPerCorrect: 20,
  pointsPerWrong: 10,
  feedbackTime: 1.2,
  objectSize: 64,
  topMargin: 50,
  levels: {
    easy:   { objects: 7, trackTime: 6,  speed: 150 },
    medium: { objects: 9, trackTime: 8,  speed: 250 },
    hard:   { objects: 12, trackTime: 10, speed: 290 }
  }
};

const KYE_ICON_SETS = {
  emoji:   ["😀", "🐱", "🐶", "⭐", "🍎", "🚀", "🌙", "🎈"],
  animals: ["🐱", "🐶", "🐰", "🦊", "🐸", "🐵", "🐼", "🦁"],
  shapes:  ["●", "■", "▲", "★"]
};

const KYE_BACK_BG = "url('assets/images/logo.png') center / cover no-repeat #0a0f2c";
const KYE_FACE_BG = "#1e1b4b";

let kye = null;

const KeepYourEyeGame = {
  start: function (container, levelName, iconSetName, onFinish) {
    KeepYourEyeGame.stop();
    container.innerHTML = "";

    const level = KYE_SETTINGS.levels[levelName] || KYE_SETTINGS.levels.easy;
    const list = KYE_ICON_SETS[iconSetName] || KYE_ICON_SETS.emoji;
    const icon = list[Math.floor(Math.random() * list.length)];

    const hint = document.createElement("div");
    hint.className = "game-hint";
    container.appendChild(hint);

    kye = {
      container: container,
      hint: hint,
      level: level,
      icon: icon,
      onFinish: onFinish,
      round: 0,
      score: 0,
      phase: "memorize",
      phaseTime: 0,
      objects: [],
      target: null,
      W: 0,
      H: 0,
      size: KYE_SETTINGS.objectSize,
      paused: false,
      lastTime: 0,
      rafId: null
    };

    document.getElementById("game-score").textContent = "Score: 0";
    kye.rafId = requestAnimationFrame(kyeLoop);
    kyeNextRound();
  },

  pause: function () {
    if (kye) kye.paused = true;
  },

  resume: function () {
    if (kye) {
      kye.paused = false;
      kye.lastTime = 0;
    }
  },

  stop: function () {
    if (kye && kye.rafId) cancelAnimationFrame(kye.rafId);
    if (kye) {
      kye.objects.forEach(function (o) { o.el.remove(); });
    }
    kye = null;
  }
};

function kyeLoop(now) {
  if (!kye) return;
  if (!kye.lastTime) kye.lastTime = now;
  const dt = Math.min((now - kye.lastTime) / 1000, 0.05);
  kye.lastTime = now;

  if (!kye.paused) kyeUpdate(dt);

  if (kye) kye.rafId = requestAnimationFrame(kyeLoop);
}

function kyeUpdate(dt) {
  const s = kye;
  if (!s) return;

  if (s.phase === "memorize") {
    s.phaseTime += dt;
    if (s.phaseTime >= KYE_SETTINGS.memorizeTime) kyeStartTrack();
  } else if (s.phase === "track") {
    s.phaseTime += dt;
    kyeMove(dt);
    if (s.phaseTime >= s.level.trackTime) kyeStartChoose();
  } else if (s.phase === "feedback") {
    s.phaseTime += dt;
    if (s.phaseTime >= KYE_SETTINGS.feedbackTime) kyeNextRound();
  }
}

function kyeNextRound() {
  const s = kye;
  if (!s) return;

  s.round++;

  if (s.round > KYE_SETTINGS.rounds) {
    const finish = s.onFinish;
    const finalScore = s.score;
    KeepYourEyeGame.stop();
    finish(finalScore);
    return;
  }

  s.objects.forEach(function (o) { o.el.remove(); });
  s.objects = [];

  s.W = s.container.clientWidth || 320;
  s.H = s.container.clientHeight || 420;

  const n = s.level.objects;
  const size = KYE_SETTINGS.objectSize;
  const maxX = Math.max(0, s.W - size);
  const maxY = Math.max(KYE_SETTINGS.topMargin, s.H - size);

  for (let i = 0; i < n; i++) {
    const pos = kyeFreePosition(size, maxX, maxY);
    const angle = Math.random() * Math.PI * 2;

    const el = document.createElement("div");
    el.className = "kye-token";
    el.style.width = size + "px";
    el.style.height = size + "px";
    el.style.fontSize = Math.floor(size * 0.5) + "px";

    const obj = {
      el: el,
      x: pos.x,
      y: pos.y,
      vx: Math.cos(angle) * s.level.speed,
      vy: Math.sin(angle) * s.level.speed,
      special: false
    };

    el.addEventListener("click", function () { kyeTap(obj); });
    s.container.appendChild(el);
    s.objects.push(obj);
  }

  s.target = s.objects[Math.floor(Math.random() * n)];
  s.target.special = true;
  s.objects.forEach(function (o) { kyeFace(o, o.special); });

  s.phase = "memorize";
  s.phaseTime = 0;
  s.hint.textContent =
    "Round " + s.round + " of " + KYE_SETTINGS.rounds + ": remember the one with the face";
  document.getElementById("game-score").textContent = "Score: " + s.score;
  kyeRender();
}

// Finds a spot that does not start on top of another card
function kyeFreePosition(size, maxX, maxY) {
  const s = kye;
  let x = 0;
  let y = 0;
  let ok = false;
  let tries = 0;

  while (!ok && tries < 100) {
    x = Math.random() * maxX;
    y = KYE_SETTINGS.topMargin + Math.random() * (maxY - KYE_SETTINGS.topMargin);
    ok = s.objects.every(function (o) {
      return Math.hypot(o.x - x, o.y - y) > size * 1.3;
    });
    tries++;
  }

  return { x: x, y: y };
}

function kyeFace(o, show) {
  o.el.textContent = show ? kye.icon : "";
  o.el.style.background = show ? KYE_FACE_BG : KYE_BACK_BG;
  o.el.style.borderColor = show ? "#8b5cf6" : "#22d3ee";
}

function kyeStartTrack() {
  const s = kye;
  s.phase = "track";
  s.phaseTime = 0;
  s.objects.forEach(function (o) { kyeFace(o, false); });
  s.hint.textContent = "Keep your eye on it!";
}

function kyeStartChoose() {
  const s = kye;
  s.phase = "choose";
  s.phaseTime = 0;
  s.hint.textContent = "Tap the one you were tracking";
}

function kyeTap(obj) {
  const s = kye;
  if (!s || s.phase !== "choose") return;

  s.phase = "feedback";
  s.phaseTime = 0;
  kyeFace(obj, true);

  if (obj.special) {
    s.score += KYE_SETTINGS.pointsPerCorrect;
    obj.el.style.borderColor = "#22c55e";
    s.hint.textContent = "Correct! +" + KYE_SETTINGS.pointsPerCorrect;
  } else {
    s.score = Math.max(0, s.score - KYE_SETTINGS.pointsPerWrong);
    obj.el.style.borderColor = "#f87171";
    kyeFace(s.target, true);
    s.hint.textContent = "Wrong! -" + KYE_SETTINGS.pointsPerWrong + ". The one with the face was the target";
  }

  document.getElementById("game-score").textContent = "Score: " + s.score;
}

// Moves every card, bouncing off the walls
function kyeMove(dt) {
  const s = kye;
  const size = KYE_SETTINGS.objectSize;
  const maxX = Math.max(0, s.W - size);
  const maxY = Math.max(KYE_SETTINGS.topMargin, s.H - size);

  s.objects.forEach(function (o) {
    o.x += o.vx * dt;
    o.y += o.vy * dt;

    if (o.x < 0) { o.x = 0; o.vx = Math.abs(o.vx); }
    if (o.x > maxX) { o.x = maxX; o.vx = -Math.abs(o.vx); }
    if (o.y < KYE_SETTINGS.topMargin) { o.y = KYE_SETTINGS.topMargin; o.vy = Math.abs(o.vy); }
    if (o.y > maxY) { o.y = maxY; o.vy = -Math.abs(o.vy); }
  });

  kyeRender();
}

function kyeRender() {
  if (!kye) return;
  kye.objects.forEach(function (o) {
    o.el.style.transform = "translate(" + o.x + "px, " + o.y + "px)";
  });
}