// ===== GK Quiz (mixed categories, Options or Type answer) =====

const GK_SETTINGS = {
  questionsPerGame: 10,
  points: { easy: 10, medium: 15, hard: 20 }
};

let gk = null;

const GkQuizGame = {
  start: function (container, levelName, answerMode, onFinish) {
    GkQuizGame.stop();
    container.innerHTML = "";

    const level = GK_SETTINGS.points[levelName] ? levelName : "easy";
    const pool = GK_QUESTIONS[level];
    const picked = gkShuffle(pool.slice()).slice(0, GK_SETTINGS.questionsPerGame);

    const wrap = document.createElement("div");
    wrap.className = "gk-wrap";
    container.appendChild(wrap);

    gk = {
      wrap: wrap,
      level: level,
      mode: answerMode === "type" ? "type" : "options",
      points: GK_SETTINGS.points[level],
      questions: picked,
      index: 0,
      score: 0,
      answered: false,
      onFinish: onFinish
    };

    document.getElementById("game-score").textContent = "Score: 0";
    gkShowQuestion();
  },

  // GK has no timers, so pause and resume do nothing
  pause: function () {},
  resume: function () {},

  stop: function () {
    gk = null;
  }
};

function gkShuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function gkEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

// Makes answers comparable: lower case, no punctuation, single spaces
function gkNormal(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function gkIsCorrectText(typed, item) {
  const accepted = [item.answer].concat(item.alt || []).map(gkNormal);
  return accepted.indexOf(gkNormal(typed)) !== -1;
}

// Shows the current question with its answer area
function gkShowQuestion() {
  const s = gk;
  if (!s) return;

  if (s.index >= s.questions.length) {
    gkFinish();
    return;
  }

  const item = s.questions[s.index];
  s.answered = false;
  s.wrap.innerHTML = "";

  s.wrap.appendChild(
    gkEl("div", "gk-counter",
      "Question " + (s.index + 1) + " of " + s.questions.length + "  |  " + s.level.toUpperCase())
  );
  s.wrap.appendChild(gkEl("div", "gk-question", item.q));

  if (s.mode === "options") {
    // Options go in a 2 x 2 grid
    const grid = gkEl("div", "gk-options");
    const buttons = [];

    gkShuffle(item.options.slice()).forEach(function (text) {
      const btn = gkEl("button", "gk-option", text);
      btn.addEventListener("click", function () {
        if (gk !== s || s.answered) return;
        gkReveal(item, text, buttons);
      });
      buttons.push({ btn: btn, text: text });
      grid.appendChild(btn);
    });

    s.wrap.appendChild(grid);
  } else {
    // Typing answer: input and Submit inside one box
    const row = gkEl("div", "gk-type-row");
    const input = gkEl("input", "gk-input");
    input.type = "text";
    input.placeholder = "Type your answer";
    const submit = gkEl("button", "gk-btn", "Submit");

    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") submit.click();
    });
    submit.addEventListener("click", function () {
      if (gk !== s || s.answered) return;
      const typed = input.value.trim();
      if (!typed) return;
      gkReveal(item, typed, []);
    });

    row.appendChild(input);
    row.appendChild(submit);
    s.wrap.appendChild(row);
    input.focus();
  }
}

// Scores the answer, highlights options, shows explanation and Next
function gkReveal(item, picked, buttons) {
  const s = gk;
  s.answered = true;

  const correct = s.mode === "options"
    ? picked === item.answer
    : gkIsCorrectText(picked, item);

  if (correct) s.score += s.points;
  document.getElementById("game-score").textContent = "Score: " + s.score;

  buttons.forEach(function (b) {
    if (b.text === item.answer) b.btn.classList.add("correct");
    else if (b.text === picked) b.btn.classList.add("wrong");
  });

  s.wrap.appendChild(gkEl("div", "gk-feedback",
    correct
      ? "Correct! +" + s.points
      : "Wrong. Correct answer: " + item.answer));
  s.wrap.appendChild(gkEl("div", "gk-explain", item.explain));

  const isLast = s.index + 1 >= s.questions.length;
  const next = gkEl("button", "gk-btn", isLast ? "See results" : "Next");
  next.addEventListener("click", function () {
    if (gk !== s) return;
    s.index++;
    gkShowQuestion();
  });
  s.wrap.appendChild(next);
}

function gkFinish() {
  const s = gk;
  const finish = s.onFinish;
  const finalScore = s.score;
  GkQuizGame.stop();
  finish(finalScore);
}
