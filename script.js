// ===== Multi Challenge - navigation, setup, storage =====

const GAMES = {
  "keep-your-eye": {
    title: "Keep Your Eye",
    instructions:
      "Several objects are shown and move around. One object has a face. Remember it and track it. At the end, tap the object you were tracking.\n\nLevels: Easy, Medium, Hard."
  },
  "find-it": {
    title: "Find It",
    instructions:
      "Cards show their icons for a few seconds. Then all cards turn face down. Find and tap every card that matches the target icon.\n\nLevels: Easy, Medium, Hard."
  },
  "gk-quiz": {
    title: "GK Quiz",
    instructions:
      "Answer general knowledge questions from mixed topics. Choose an answer from 4 options, or type it yourself. Correct answers give points. An explanation is shown after each answer.\n\nLevels: Easy, Medium, Hard."
  },
  "math-challenge": {
    title: "Math Challenge",
    instructions:
      "Solve maths questions before the timer ends. Choose a timer (30, 60, 120 sec or custom).\n\nEasy: pick your operations. Medium: all operations mixed. Hard: 2 digit BODMAS expressions, type the answer. Extreme Hard: 3 digit BODMAS expressions, type the answer.\n\nHard and Extreme Hard have 30 seconds per question. Correct answers give points."
  }
};

// Games that are built so far (their files are loaded in index.html)
const RUNNERS = {
  "keep-your-eye": KeepYourEyeGame,
  "find-it": FindItGame,
  "gk-quiz": GkQuizGame,
  "math-challenge": MathChallengeGame
};

// Rows shown on the High Scores screen (Math has a record for each timer)
const SCORE_ROWS = [
  { key: "keep-your-eye", title: "Keep Your Eye" },
  { key: "find-it", title: "Find It" },
  { key: "gk-quiz", title: "GK Quiz" },
  { key: "math-30", title: "Math Challenge - 30 sec" },
  { key: "math-60", title: "Math Challenge - 60 sec" },
  { key: "math-120", title: "Math Challenge - 120 sec" },
  { key: "math-custom", title: "Math Challenge - Custom" }
];

const NAME_KEY = "mc_player_name";
let currentGame = null;
let selectedLevel = "easy";
let selectedIcons = "emoji";
let selectedAnswer = "options";
let selectedTimer = "30";
let customSeconds = 60;
let selectedOps = ["+", "-"];

// ----- Screen and overlay helpers -----

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(function (screen) {
    screen.classList.remove("active");
  });
  document.getElementById(id).classList.add("active");
}

function showOverlay(id, show) {
  document.getElementById(id).classList.toggle("hidden", !show);
}

// ----- Storage (safe if the browser blocks localStorage) -----

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    // ignore
  }
}

// Key used for the best score: Math has a separate record for each timer
function scoreKey() {
  if (currentGame === "math-challenge") {
    return selectedTimer === "custom" ? "math-custom" : "math-" + selectedTimer;
  }
  return currentGame;
}

function getBest(key) {
  return Number(storageGet("mc_highscore_" + key)) || 0;
}

function saveBest(key, value) {
  storageSet("mc_highscore_" + key, String(value));
}

// ----- Player name -----

function setPlayerName(name) {
  document.getElementById("profile-name").textContent = name;
}

function openNameDialog() {
  document.getElementById("input-name").value = storageGet(NAME_KEY) || "";
  showOverlay("dialog-name", true);
}

// ----- High Scores screen -----

function renderHighScores() {
  const list = document.getElementById("high-scores-list");
  list.innerHTML = "";

  SCORE_ROWS.forEach(function (item) {
    const best = getBest(item.key);

    const row = document.createElement("div");
    row.style.cssText =
      "background:#121a3d;border-radius:16px;padding:16px;margin-bottom:12px;" +
      "display:flex;justify-content:space-between;align-items:center;";

    const title = document.createElement("span");
    title.textContent = item.title;
    title.style.fontWeight = "bold";

    const value = document.createElement("span");
    value.textContent = best > 0 ? "Best: " + best : "Not played yet";
    value.style.cssText = "color:#facc15;font-weight:bold;";

    row.appendChild(title);
    row.appendChild(value);
    list.appendChild(row);
  });
}

// ----- Game control -----

function startCurrentGame() {
  showScreen("screen-game");
  const area = document.getElementById("game-area");
  const runner = RUNNERS[currentGame];

  if (!runner) {
    area.textContent = "Game coming soon: " + GAMES[currentGame].title;
    return;
  }

  if (currentGame === "math-challenge") {
    const seconds = selectedTimer === "custom" ? customSeconds : Number(selectedTimer);
    runner.start(
      area,
      { timer: seconds, level: selectedLevel, answerMode: selectedAnswer, ops: selectedOps },
      onGameOver
    );
    return;
  }

  // GK Quiz takes the answer mode, the other games take the icon set
  const extra = currentGame === "gk-quiz" ? selectedAnswer : selectedIcons;
  runner.start(area, selectedLevel, extra, onGameOver);
}

// Called by a game when all its rounds or its timer are finished
function onGameOver(score) {
  const key = scoreKey();
  const best = Math.max(getBest(key), score);
  saveBest(key, best);
  document.getElementById("result-score").textContent = score;
  document.getElementById("result-best").textContent = "Best: " + best;
  showScreen("screen-results");
}

function pauseCurrentGame() {
  const runner = RUNNERS[currentGame];
  if (runner) runner.pause();
}

function resumeCurrentGame() {
  const runner = RUNNERS[currentGame];
  if (runner) runner.resume();
}

// Stops every game, so nothing keeps running in the background
function stopAllGames() {
  Object.keys(RUNNERS).forEach(function (key) {
    try {
      RUNNERS[key].stop();
    } catch (e) {
      // ignore
    }
  });
}

// Leave the game and go Home (used by ✖️ and Pause → Home)
function leaveGame() {
  showOverlay("overlay-pause", false);
  stopAllGames();
  document.getElementById("game-area").innerHTML = "";
  showScreen("screen-home");
}

// ----- Setup popup -----

// Shows only the setting rows that the chosen game and level use
function updateSetup() {
  const isMath = currentGame === "math-challenge";
  const isGK = currentGame === "gk-quiz";
  const usesIcons = currentGame === "keep-your-eye" || currentGame === "find-it";

  // Extreme Hard is only for Math Challenge
  const extremeBtn = document.querySelector('.option-row[data-group="level"] [data-value="extreme"]');
  extremeBtn.classList.toggle("hidden", !isMath);
  if (!isMath && selectedLevel === "extreme") {
    selectedLevel = "hard";
    selectOption("level", document.querySelector('.option-row[data-group="level"] [data-value="hard"]'));
  }

  const typingOnly = isMath && (selectedLevel === "hard" || selectedLevel === "extreme");

  document.getElementById("sec-icons").classList.toggle("hidden", !usesIcons);
  document.getElementById("sec-answer").classList.toggle(
    "hidden",
    !(isGK || (isMath && !typingOnly))
  );
  document.getElementById("sec-timer").classList.toggle("hidden", !isMath);
  document.getElementById("sec-ops").classList.toggle("hidden", !(isMath && selectedLevel === "easy"));
  document.getElementById("input-custom-seconds").classList.toggle(
    "hidden",
    !(isMath && selectedTimer === "custom")
  );
}

function openSetup() {
  updateSetup();
  showOverlay("dialog-setup", true);
}

function selectOption(groupName, button) {
  const group = document.querySelector('.option-row[data-group="' + groupName + '"]');
  group.querySelectorAll(".option-btn").forEach(function (b) {
    b.classList.remove("selected");
  });
  button.classList.add("selected");
}

// ----- Events -----

// Splash: 2.5 seconds, then Home
window.addEventListener("load", function () {
  const saved = storageGet(NAME_KEY);
  if (saved) setPlayerName(saved);

  setTimeout(function () {
    showScreen("screen-home");
  }, 2500);
});

// Home: card tap opens Instructions
document.querySelectorAll(".game-card").forEach(function (card) {
  card.addEventListener("click", function () {
    currentGame = card.dataset.game;
    document.getElementById("instr-title").textContent = GAMES[currentGame].title;
    document.getElementById("instr-text").textContent = GAMES[currentGame].instructions;
    showScreen("screen-instructions");
  });
});

document.getElementById("btn-back-instructions").addEventListener("click", function () {
  showScreen("screen-home");
});

// Start: games with a runner open the setup popup first
document.getElementById("btn-start").addEventListener("click", function () {
  if (RUNNERS[currentGame]) {
    openSetup();
  } else {
    startCurrentGame();
  }
});

// Setup popup buttons
document.querySelectorAll('.option-row[data-group="timer"] .option-btn').forEach(function (btn) {
  btn.addEventListener("click", function () {
    selectOption("timer", btn);
    selectedTimer = btn.dataset.value;
    updateSetup();
  });
});

document.querySelectorAll('.option-row[data-group="level"] .option-btn').forEach(function (btn) {
  btn.addEventListener("click", function () {
    selectOption("level", btn);
    selectedLevel = btn.dataset.value;
    updateSetup();
  });
});

// Operations: several can be selected, but at least one stays selected
document.querySelectorAll('.option-row[data-group="ops"] .option-btn').forEach(function (btn) {
  btn.addEventListener("click", function () {
    const v = btn.dataset.value;
    if (btn.classList.contains("selected")) {
      if (selectedOps.length === 1) return;
      selectedOps = selectedOps.filter(function (o) { return o !== v; });
      btn.classList.remove("selected");
    } else {
      selectedOps.push(v);
      btn.classList.add("selected");
    }
  });
});

document.querySelectorAll('.option-row[data-group="icons"] .option-btn').forEach(function (btn) {
  btn.addEventListener("click", function () {
    selectOption("icons", btn);
    selectedIcons = btn.dataset.value;
  });
});

document.querySelectorAll('.option-row[data-group="answer"] .option-btn').forEach(function (btn) {
  btn.addEventListener("click", function () {
    selectOption("answer", btn);
    selectedAnswer = btn.dataset.value;
  });
});

document.getElementById("btn-setup-play").addEventListener("click", function () {
  if (currentGame === "math-challenge" && selectedTimer === "custom") {
    const v = Number(document.getElementById("input-custom-seconds").value);
    if (!v || v < 5 || v > 300) {
      alert("Please enter a number of seconds between 5 and 300.");
      return;
    }
    customSeconds = Math.round(v);
  }
  showOverlay("dialog-setup", false);
  startCurrentGame();
});

document.getElementById("btn-setup-cancel").addEventListener("click", function () {
  showOverlay("dialog-setup", false);
});

// Gameplay buttons
document.getElementById("btn-pause").addEventListener("click", function () {
  pauseCurrentGame();
  showOverlay("overlay-pause", true);
});

document.getElementById("btn-resume").addEventListener("click", function () {
  resumeCurrentGame();
  showOverlay("overlay-pause", false);
});

document.getElementById("btn-pause-home").addEventListener("click", function () {
  leaveGame();
});

document.getElementById("btn-exit").addEventListener("click", function () {
  leaveGame();
});

// Results
document.getElementById("btn-play-again").addEventListener("click", function () {
  startCurrentGame();
});

document.getElementById("btn-results-home").addEventListener("click", function () {
  showScreen("screen-home");
});

// Name dialog
document.getElementById("btn-profile").addEventListener("click", openNameDialog);

document.getElementById("btn-save-name").addEventListener("click", function () {
  const name = document.getElementById("input-name").value.trim();
  if (name) {
    storageSet(NAME_KEY, name);
    setPlayerName(name);
    showOverlay("dialog-name", false);
  }
});

document.getElementById("btn-name-cancel").addEventListener("click", function () {
  showOverlay("dialog-name", false);
});

// High Scores
document.getElementById("btn-high-scores").addEventListener("click", function () {
  renderHighScores();
  showScreen("screen-high-scores");
});

document.getElementById("btn-back-scores").addEventListener("click", function () {
  showScreen("screen-home");
});

// Settings
document.getElementById("btn-settings").addEventListener("click", function () {
  showScreen("screen-settings");
});

document.getElementById("btn-back-settings").addEventListener("click", function () {
  showScreen("screen-home");
});

document.getElementById("btn-change-name").addEventListener("click", openNameDialog);

document.getElementById("btn-reset-data").addEventListener("click", function () {
  if (!confirm("Delete all saved data (name and scores)?")) return;
  try {
    Object.keys(localStorage).forEach(function (key) {
      if (key.indexOf("mc_") === 0) localStorage.removeItem(key);
    });
  } catch (e) {
    // ignore
  }
  setPlayerName("Player");
});