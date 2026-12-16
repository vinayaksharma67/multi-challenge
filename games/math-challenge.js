// ===== Math Challenge (timed, 4 levels) =====

const MATH_SETTINGS = {
  points: { easy: 5, medium: 10, hard: 15, extreme: 20 },
  bodmasQuestionTime: 30   // seconds per question (Hard and Extreme Hard)
};

const MC_SYMBOL = { "+": "+", "-": "−", "*": "×", "/": "÷" };

let mc = null;

const MathChallengeGame = {
  // cfg = { timer: seconds, level: "easy"|"medium"|"hard"|"extreme", answerMode: "options"|"type", ops: [...] }
  start: function (container, cfg, onFinish) {
    MathChallengeGame.stop();
    container.innerHTML = "";

    const level = MATH_SETTINGS.points[cfg.level] ? cfg.level : "easy";
    const ops = cfg.ops && cfg.ops.length ? cfg.ops : ["+", "-"];
    // Hard and Extreme Hard are typing only
    const mode = mcIsBodmas(level) ? "type" : (cfg.answerMode === "type" ? "type" : "options");

    const hint = mcEl("div", "game-hint");
    const wrap = mcEl("div", "gk-wrap");
    wrap.style.paddingTop = "48px";
    container.appendChild(hint);
    container.appendChild(wrap);

    mc = {
      hint: hint,
      wrap: wrap,
      level: level,
      ops: ops,
      mode: mode,
      points: MATH_SETTINGS.points[level],
      timeLeft: cfg.timer,
      lastText: "",
      qNo: 0,
      score: 0,
      current: null,
      answered: false,
      qTime: 0,
      optionBtns: [],
      input: null,
      paused: false,
      finished: false,
      lastTime: 0,
      rafId: null,
      onFinish: onFinish
    };

    document.getElementById("game-score").textContent = "Score: 0";
    mc.rafId = requestAnimationFrame(mcLoop);
    mcNextQuestion();
  },

  pause: function () {
    if (mc) mc.paused = true;
  },

  resume: function () {
    if (mc) {
      mc.paused = false;
      mc.lastTime = 0;
    }
  },

  stop: function () {
    if (mc && mc.rafId) cancelAnimationFrame(mc.rafId);
    mc = null;
  }
};

// Levels with a per-question timer and typing only
function mcIsBodmas(level) {
  return level === "hard" || level === "extreme";
}

// ----- Game loop (real time, same on every phone) -----

function mcLoop(now) {
  const s = mc;
  if (!s) return;
  if (!s.lastTime) s.lastTime = now;
  const dt = Math.min((now - s.lastTime) / 1000, 0.05);
  s.lastTime = now;

  if (!s.paused && !s.finished) mcUpdate(dt);

  if (mc === s) s.rafId = requestAnimationFrame(mcLoop);
}

function mcUpdate(dt) {
  const s = mc;

  s.timeLeft -= dt;
  if (s.timeLeft <= 0) {
    s.timeLeft = 0;
    mcShowTimer();
    mcFinish();
    return;
  }

  // Hard and Extreme Hard: each question has its own time limit
  if (mcIsBodmas(s.level) && !s.answered) {
    s.qTime -= dt;
    if (s.qTime <= 0) {
      mcShowTimer();
      mcReveal(null);
      return;
    }
  }

  mcShowTimer();
}

function mcShowTimer() {
  const s = mc;
  let text = "Time left: " + Math.ceil(s.timeLeft) + " s";
  if (mcIsBodmas(s.level) && !s.answered) {
    text += "  |  This question: " + Math.ceil(s.qTime) + " s";
  }
  if (text !== s.lastText) {
    s.hint.textContent = text;
    s.lastText = text;
  }
}

function mcFinish() {
  const s = mc;
  if (!s || s.finished) return;
  s.finished = true;
  const finish = s.onFinish;
  const finalScore = s.score;
  MathChallengeGame.stop();
  finish(finalScore);
}

// ----- Questions -----

function mcNextQuestion() {
  const s = mc;
  if (!s) return;
  s.qNo++;
  s.current = mcMakeQuestion(s.level, s.ops);
  s.answered = false;
  s.qTime = MATH_SETTINGS.bodmasQuestionTime;
  mcRender();
}

function mcMakeQuestion(level, ops) {
  if (level === "easy") return mcEasy(ops);
  if (level === "medium") return mcMedium();
  if (level === "hard") return mcBodmas(10, 99);
  return mcBodmas(100, 999);   // extreme
}

// Easy: numbers 1 to 20, operations chosen by the player
function mcEasy(ops) {
  const op = mcPick(ops);

  if (op === "*") return mcBuild(mcRand(2, 12), "*", mcRand(2, 9));

  if (op === "/") {
    const d = mcRand(2, 9);
    return mcBuild(d * mcRand(2, 12), "/", d);
  }

  let a = mcRand(1, 20);
  let b = mcRand(1, 20);
  if (op === "-" && b > a) {
    const t = a;
    a = b;
    b = t;
  }
  return mcBuild(a, op, b);
}

// Medium: all four operations mixed, 3 digit numbers
function mcMedium() {
  const op = mcPick(["+", "-", "*", "/"]);

  if (op === "+") return mcBuild(mcRand(100, 999), "+", mcRand(100, 999));

  if (op === "-") {
    const a = mcRand(100, 999);
    return mcBuild(a, "-", mcRand(100, a));
  }

  if (op === "*") return mcBuild(mcRand(100, 999), "*", mcRand(2, 9));

  const d = mcRand(2, 9);
  return mcBuild(d * mcRand(100, 999), "/", d);
}

// BODMAS expressions with two operations.
// lo and hi set the size of the numbers (Hard: 10 to 99, Extreme Hard: 100 to 999)
function mcBodmas(lo, hi) {
  const k = mcRand(0, 3);
  const C = mcRand(2, 9);
  let A = mcRand(lo, hi);
  let B = mcRand(lo, hi);
  let text;
  let calc;
  let brackets = false;

  if (k === 0) {
    // A + B × C
    text = A + " + " + B + " × " + C;
    calc = A + "+" + B + "*" + C;
  } else if (k === 1) {
    // A × C + B
    text = A + " × " + C + " + " + B;
    calc = A + "*" + C + "+" + B;
  } else if (k === 2) {
    // (A + B) ÷ C, picked so the answer is a whole number
    brackets = true;
    while ((A + B) % C !== 0) {
      A = mcRand(lo, hi);
      B = mcRand(lo, hi);
    }
    text = "(" + A + " + " + B + ") ÷ " + C;
    calc = "(" + A + "+" + B + ")/" + C;
  } else {
    // A − C × B, with A big enough to stay positive
    B = mcRand(lo, hi);
    A = B * C + mcRand(lo, hi);
    text = A + " − " + C + " × " + B;
    calc = A + "-" + C + "*" + B;
  }

  const value = Function("return (" + calc + ");")();
  const note = brackets
    ? "Brackets are solved first."
    : "Multiplication and division are done before addition and subtraction (BODMAS).";

  return { text: text, value: value, explain: text + " = " + value + ". " + note };
}

// Builds a simple question from two numbers
function mcBuild(a, op, b) {
  let value;
  if (op === "+") value = a + b;
  else if (op === "-") value = a - b;
  else if (op === "*") value = a * b;
  else value = a / b;

  const text = a + " " + MC_SYMBOL[op] + " " + b;
  return { text: text, value: value, explain: text + " = " + value + "." };
}

// Four choices for Options mode: the right answer and 3 nearby numbers
function mcChoices(value) {
  const list = [value];
  let guard = 0;
  while (list.length < 4 && guard < 300) {
    guard++;
    const off = mcRand(1, 12) * (Math.random() < 0.5 ? -1 : 1);
    const v = value + off;
    if (v >= 0 && list.indexOf(v) === -1) list.push(v);
  }
  return mcShuffle(list);
}

// ----- Screen -----

function mcRender() {
  const s = mc;
  const item = s.current;

  s.wrap.innerHTML = "";
  s.optionBtns = [];
  s.input = null;

  s.wrap.appendChild(mcEl("div", "gk-counter",
    "Question " + s.qNo + "  |  " + s.level.toUpperCase()));
  s.wrap.appendChild(mcEl("div", "gk-question", item.text + " = ?"));

  if (s.mode === "options") {
    const grid = mcEl("div", "gk-options");
    mcChoices(item.value).forEach(function (v) {
      const btn = mcEl("button", "gk-option", String(v));
      btn.addEventListener("click", function () {
        if (mc !== s || s.answered) return;
        mcReveal(v);
      });
      s.optionBtns.push({ btn: btn, value: v });
      grid.appendChild(btn);
    });
    s.wrap.appendChild(grid);
  } else {
    const row = mcEl("div", "gk-type-row");
    const input = mcEl("input", "gk-input");
    input.type = "text";
    input.inputMode = "numeric";
    input.placeholder = "Type the answer";
    const submit = mcEl("button", "gk-btn", "Submit");

    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") submit.click();
    });
    submit.addEventListener("click", function () {
      if (mc !== s || s.answered) return;
      const raw = input.value.trim();
      if (raw === "") return;
      mcReveal(Number(raw));
    });

    row.appendChild(input);
    row.appendChild(submit);
    s.wrap.appendChild(row);
    s.input = input;
    input.focus();
  }
}

// Checks the answer (picked = null means time is up), then shows feedback and Next
function mcReveal(picked) {
  const s = mc;
  if (!s || s.answered) return;
  s.answered = true;

  const item = s.current;
  const correct = picked !== null && picked === item.value;

  if (correct) s.score += s.points;
  document.getElementById("game-score").textContent = "Score: " + s.score;

  s.optionBtns.forEach(function (o) {
    if (o.value === item.value) o.btn.classList.add("correct");
    else if (o.value === picked) o.btn.classList.add("wrong");
  });
  if (s.input) s.input.disabled = true;

  let msg;
  if (correct) msg = "Correct! +" + s.points;
  else if (picked === null) msg = "Time is up! Answer: " + item.value;
  else msg = "Wrong. Correct answer: " + item.value;

  s.wrap.appendChild(mcEl("div", "gk-feedback", msg));
  s.wrap.appendChild(mcEl("div", "gk-explain", item.explain));

  const next = mcEl("button", "gk-btn", "Next");
  next.addEventListener("click", function () {
    if (mc !== s) return;
    mcNextQuestion();
  });
  s.wrap.appendChild(next);
}

// ----- Small helpers -----

function mcEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function mcRand(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function mcPick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function mcShuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}