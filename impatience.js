
/* ==========================================
   YOU HAVE NO CHOICE
   IMPATIENCE — CARDS 04 & 05
========================================== */

// ==========================================
// IMPATIENCE TIMER MANAGEMENT
// ==========================================

const impTimers = new Set();

function impTimeout(callback, delay) {
  const id = setTimeout(() => {
    impTimers.delete(id);
    callback();
  }, delay);

  impTimers.add(id);
  return id;
}

function impInterval(callback, delay) {
  const id = setInterval(callback, delay);
  impTimers.add(id);
  return id;
}

function impStopTimer(id) {
  clearTimeout(id);
  clearInterval(id);
  impTimers.delete(id);
}

function clearImpatienceTimers() {
  impTimers.forEach(id => {
    clearTimeout(id);
    clearInterval(id);
  });

  impTimers.clear();
  impCancelHold();
}


// ==========================================
// IMPATIENCE — CARD SELECTION
// ==========================================

let impSelectedCard = null;
let impStartTime = 0;

function impSaveCompletion() {
  gameData.impatience.completed = true;

  gameData.impatience.totalSeconds =
    elapsedSeconds(impStartTime);

  if (!gameData.completedStages.includes("impatience")) {
    gameData.completedStages.push("impatience");
  }

  saveData();
}

function impShowResult(title, copy, assessment) {
  document.getElementById("imp-reaction-title")
    .textContent = title;

  document.getElementById("imp-reaction-copy")
    .textContent = copy;

  document.getElementById("imp-reaction-assessment")
    .textContent = assessment;

  impSaveCompletion();
  navigate("imp-reaction");
}

document.querySelectorAll("[data-imp-card]")
  .forEach(button => {

    button.addEventListener("click", () => {
      if (currentScreen !== "impatience-selection") return;

      const number = Number(button.dataset.impCard);

      impSelectedCard = number;
      gameData.impatience.chosenCard = number;

      document.getElementById("imp-ready-number")
        .textContent = `CARD 0${number}`;

      document.getElementById("imp-ready-title")
        .textContent =
        number === 4
          ? "DON'T MISS THIS ONE."
          : "ALMOST THERE.";

      saveData();
      navigate("impatience-ready");
    });
  });

document.getElementById("imp-ready-btn")
  .addEventListener("click", () => {

    if (impSelectedCard === 4) {
      navigate("imp-challenge-4");

    } else if (impSelectedCard === 5) {
      navigate("imp-challenge-5");
    }
  });


// ==========================================
// CARD 04 — DON'T MISS THIS ONE
// ==========================================

const imp04Button =
  document.getElementById("imp04-button");

const imp04Status =
  document.getElementById("imp04-status");

const imp04Error =
  document.getElementById("imp04-error");

const imp04Note =
  document.getElementById("imp04-note");

let imp04Phase = "waiting";
let imp04Attempts = 0;
let imp04EarlyClicks = 0;
let imp04Missed = 0;
let imp04YellowStart = 0;

const imp04WaitingMessages = [
  "Not yet.",
  "Any second now.",
  "Still waiting?",
  "Don't get your hopes up.",
  "Okay, maybe a little longer.",
  "Seriously, you're still here?"
];

const imp04ErrorMessages = [
  "Not so soon.",
  "We told you to wait.",
  "That's gray. Just letting you know.",
  "You really couldn't wait, could you?",
  "Still not yellow.",
  "Clicking again won't help. But nice try."
];

const imp04MissMessages = [
  "And... you missed it.",
  "Too slow. Again.",
  "It was yellow. Briefly.",
  "Well, that was unfortunate."
];


// ==========================================
// CARD 04 — ERROR MESSAGE
// ==========================================

function imp04ShowError(message) {
  imp04Error.textContent = message;

  imp04Error.classList.remove("shake");
  void imp04Error.offsetWidth;
  imp04Error.classList.add("shake");
}


// ==========================================
// CARD 04 — START CHALLENGE
// ==========================================

function startImp04() {
  impStartTime = Date.now();

  imp04Attempts = 0;
  imp04EarlyClicks = 0;
  imp04Missed = 0;
  imp04Phase = "waiting";

  gameData.impatience.chosenCard = 4;
  gameData.impatience.earlyClicks = 0;
  gameData.impatience.missedWindows = 0;
  gameData.impatience.attempts = 0;
  gameData.impatience.reactionSeconds = null;
  gameData.impatience.completed = false;

  imp04Button.disabled = false;
  imp04Button.classList.remove("is-yellow");

  imp04Error.textContent = "";
  imp04Status.textContent = "Not yet.";

  imp04Note.textContent =
    "We're getting there. Or you think we are";

  imp04BeginAttempt();
}


// ==========================================
// CARD 04 — BEGIN ATTEMPT
// ==========================================

function imp04BeginAttempt() {
  if (currentScreen !== "imp-challenge-4") return;

  imp04Attempts++;
  imp04Phase = "waiting";

  gameData.impatience.attempts = imp04Attempts;

  imp04Button.disabled = false;
  imp04Button.classList.remove("is-yellow");

  imp04Status.textContent = "Not yet.";
  imp04Error.textContent = "";

  let messageIndex = 0;

  const messageTimer = impInterval(() => {
    if (currentScreen !== "imp-challenge-4") return;
    if (imp04Phase !== "waiting") return;

    messageIndex =
      (messageIndex + 1) %
      imp04WaitingMessages.length;

    imp04Status.textContent =
      imp04WaitingMessages[messageIndex];

  }, 2000);

  const waitTimes = [9000, 8000, 6500, 4500];

  const wait =
    waitTimes[
      Math.min(
        imp04Attempts - 1,
        waitTimes.length - 1
      )
    ];

  impTimeout(() => {
    impStopTimer(messageTimer);
    imp04TurnYellow();
  }, wait);
}


// ==========================================
// CARD 04 — TURN BUTTON YELLOW
// ==========================================

function imp04TurnYellow() {
  if (currentScreen !== "imp-challenge-4") return;
  if (imp04Phase !== "waiting") return;

  imp04Phase = "yellow";
  imp04YellowStart = performance.now();

  imp04Status.textContent = "Now!";
  imp04Error.textContent = "";

  imp04Button.classList.add("is-yellow");

  const yellowTimes = [700, 1100, 1600, 2300];

  const yellowDuration =
    yellowTimes[
      Math.min(
        imp04Attempts - 1,
        yellowTimes.length - 1
      )
    ];

  impTimeout(() => {
    if (imp04Phase !== "yellow") return;

    imp04Missed++;

    gameData.impatience.missedWindows =
      imp04Missed;

    imp04Phase = "missed";

    imp04Button.classList.remove("is-yellow");
    imp04Status.textContent = "Too late.";

    const message =
      imp04MissMessages[
        (imp04Missed - 1) % imp04MissMessages.length
      ];

    imp04ShowError(message);

    imp04Note.textContent =
      "Another chance? Fine.";

    impTimeout(() => {
      imp04BeginAttempt();
    }, 1900);

  }, yellowDuration);
}


// ==========================================
// CARD 04 — EARLY CLICK FEEDBACK
// ==========================================

function imp04WrongClick() {
  if (currentScreen !== "imp-challenge-4") return;
  if (imp04Phase === "completed") return;

  imp04EarlyClicks++;

  gameData.impatience.earlyClicks =
    imp04EarlyClicks;

  const message =
    imp04ErrorMessages[
      (imp04EarlyClicks - 1) %
      imp04ErrorMessages.length
    ];

  imp04ShowError(message);
}


// ==========================================
// CARD 04 — BUTTON INTERACTION
// ==========================================

imp04Button.addEventListener("click", event => {
  if (currentScreen !== "imp-challenge-4") return;

  event.stopPropagation();

  if (imp04Phase === "yellow") {
    imp04Phase = "completed";

    imp04Button.classList.remove("is-yellow");
    imp04Button.disabled = true;

    const reactionTime =
      Math.round(performance.now() - imp04YellowStart);

    gameData.impatience.reactionSeconds =
      Number((reactionTime / 1000).toFixed(2));

    const resultCopy =
      imp04Attempts === 1
        ? "First try? Disappointing. We had a whole delay planned."
        : "You waited, missed it, waited again, and finally got it. Quite the achievement for one click.";

    const assessment =
      imp04EarlyClicks > 0 && imp04Missed > 0
        ? "Too eager, too slow, but still confident. Impressive."
        : imp04EarlyClicks > 0
          ? "We said wait. You heard click. Close enough."
          : imp04Missed > 0
            ? "All that waiting, just to miss it. Impressive."
            : "Perfect timing. How boring.";

    impShowResult(
      "FINALLY.",
      resultCopy,
      assessment
    );

    return;
  }

  imp04WrongClick();
});

document.getElementById("imp-challenge-4")
  .addEventListener("click", event => {
    if (currentScreen !== "imp-challenge-4") return;
    if (event.target.closest("#imp04-button")) return;

    imp04WrongClick();
  });


// ==========================================
// CARD 05 — ALMOST THERE
// ==========================================

const imp05Fill =
  document.getElementById("imp05-fill");

const imp05Percent =
  document.getElementById("imp05-percent");

const imp05Track =
  document.getElementById("imp05-track");

const imp05Status =
  document.getElementById("imp05-status");

const imp05Comment =
  document.getElementById("imp05-comment");

const imp05Continue =
  document.getElementById("imp05-continue");

const imp05ContinueFill =
  document.getElementById("imp05-continue-fill");

let imp05Round = 0;
let imp05Progress = 0;
let imp05Loaded = false;
let imp05Completed = false;

let imp05Holding = false;
let imp05HoldTimer = null;
let imp05HoldStart = 0;
let imp05ActivePointer = null;

const IMP05_HOLD_DURATION = 3000;


// ==========================================
// CARD 05 — SET PROGRESS
// ==========================================

function imp05SetProgress(percent) {
  imp05Progress = Math.max(
    0,
    Math.min(100, Math.round(percent))
  );

  imp05Percent.textContent =
    `${imp05Progress}%`;

  imp05Fill.style.width =
    `${imp05Progress}%`;

  imp05Track.setAttribute(
    "aria-valuenow",
    String(imp05Progress)
  );
}


// ==========================================
// CARD 05 — START CHALLENGE
// ==========================================

function startImp05() {
  impStartTime = Date.now();

  imp05Round = 0;
  imp05Loaded = false;
  imp05Completed = false;

  impCancelHold();

  gameData.impatience.chosenCard = 5;
  gameData.impatience.loadingRestarts = 0;
  gameData.impatience.continueClicks = 0;
  gameData.impatience.interruptedHolds = 0;
  gameData.impatience.completed = false;

  imp05Continue.disabled = true;
  imp05Continue.classList.remove(
    "is-ready",
    "is-holding"
  );

  imp05ContinueFill.style.transition = "none";
  imp05ContinueFill.style.width = "0%";

  imp05Status.textContent = "Loading...";
  imp05Comment.textContent = "This should be quick";

  imp05SetProgress(0);
  imp05BeginRound();
}


// ==========================================
// CARD 05 — LOADING ROUNDS
// ==========================================

function imp05BeginRound() {
  if (currentScreen !== "imp-challenge-5") return;

  imp05Round++;

  imp05SetProgress(0);
  imp05Status.textContent = "Loading...";

  const targets = [88, 99, 100];

  const target =
    targets[Math.min(imp05Round - 1, 2)];

  const duration = 6500;
  const started = performance.now();

  const messages = [
    "This should be quick.",
    "We're nearly there.",
    "You're not in a rush, are you?",
    "Just a few more seconds. Probably.",
    "Thanks for waiting. Again."
  ];

  let lastMessage = -1;

  const timer = impInterval(() => {
    if (currentScreen !== "imp-challenge-5") return;

    const elapsed =
      performance.now() - started;

    const fraction =
      Math.min(elapsed / duration, 1);

    const eased =
      1 - Math.pow(1 - fraction, 2.1);

    imp05SetProgress(target * eased);

    const messageIndex =
      Math.min(
        messages.length - 1,
        Math.floor(fraction * messages.length)
      );

    if (messageIndex !== lastMessage) {
      lastMessage = messageIndex;

      imp05Comment.textContent =
        messages[messageIndex];
    }

    if (fraction >= 1) {
      impStopTimer(timer);
      imp05SetProgress(target);

      if (imp05Round < 3) {
        imp05Restart();
      } else {
        imp05FinishLoading();
      }
    }
  }, 50);
}


// ==========================================
// CARD 05 — LOADING RESTART
// ==========================================

function imp05Restart() {
  gameData.impatience.loadingRestarts++;

  imp05Status.textContent =
    imp05Round === 1
      ? "Oops. Something went wrong."
      : "Oh, not again.";

  imp05Comment.textContent =
    imp05Round === 1
      ? "Well, that didn't work. Let's try again."
      : "You were so close. That's unfortunate.";

  impTimeout(() => {
    if (currentScreen !== "imp-challenge-5") return;

    imp05SetProgress(0);

    imp05Status.textContent = "Starting over...";

    impTimeout(() => {
      imp05BeginRound();
    }, 700);

  }, 1100);
}


// ==========================================
// CARD 05 — LOADING FINISHED
// ==========================================

function imp05FinishLoading() {
  if (currentScreen !== "imp-challenge-5") return;

  imp05Loaded = true;
  imp05SetProgress(100);

  imp05Status.textContent = "100%. Finally.";
  imp05Comment.textContent = "Hold continue for three seconds.";

  imp05Continue.disabled = false;
  imp05Continue.classList.add("is-ready");
}


// ==========================================
// CARD 05 — CANCEL HOLD
// ==========================================

function impCancelHold() {
  clearTimeout(imp05HoldTimer);

  imp05HoldTimer = null;
  imp05Holding = false;
  imp05ActivePointer = null;
}


// ==========================================
// CARD 05 — BEGIN THREE-SECOND HOLD
// ==========================================

function imp05BeginHold() {
  if (currentScreen !== "imp-challenge-5") return;
  if (!imp05Loaded) return;
  if (imp05Completed) return;
  if (imp05Holding) return;

  imp05Holding = true;
  imp05HoldStart = performance.now();

  imp05Continue.classList.add("is-holding");

  imp05ContinueFill.style.transition = "none";
  imp05ContinueFill.style.width = "0%";

  void imp05ContinueFill.offsetWidth;

  imp05ContinueFill.style.transition =
    `width ${IMP05_HOLD_DURATION}ms linear`;

  imp05ContinueFill.style.width = "100%";

  imp05Comment.textContent = "Keep holding...";

  imp05HoldTimer = setTimeout(() => {
    imp05HoldTimer = null;

    if (!imp05Holding) return;
    if (currentScreen !== "imp-challenge-5") return;

    imp05Holding = false;
    imp05Completed = true;

    imp05ContinueFill.style.transition = "none";
    imp05ContinueFill.style.width = "100%";

    imp05Complete();

  }, IMP05_HOLD_DURATION);
}


// ==========================================
// CARD 05 — END HOLD
// ==========================================

function imp05EndHold() {
  if (!imp05Holding) return;

  const heldFor =
    performance.now() - imp05HoldStart;

  if (heldFor >= IMP05_HOLD_DURATION) {
    impCancelHold();
    imp05Completed = true;
    imp05Complete();
    return;
  }

  impCancelHold();

  gameData.impatience.interruptedHolds++;

  imp05Continue.classList.remove("is-holding");

  imp05ContinueFill.style.transition = "none";
  imp05ContinueFill.style.width = "0%";

  imp05Comment.textContent =
    heldFor < 350
      ? "One click? Nice try. Hold it."
      : "Almost. Don't let go yet.";
}


// ==========================================
// CARD 05 — MOUSE AND TOUCH
// ==========================================

imp05Continue.addEventListener("pointerdown", event => {
  if (event.button !== 0 || imp05Continue.disabled) return;

  event.preventDefault();
  imp05ActivePointer = event.pointerId;

  try {
    imp05Continue.setPointerCapture(event.pointerId);
  } catch (error) {
    // Continue if pointer capture isn't supported.
  }

  imp05BeginHold();
});

imp05Continue.addEventListener("pointerup", event => {
  if (imp05ActivePointer !== event.pointerId) return;

  imp05EndHold();

  if (imp05Continue.hasPointerCapture(event.pointerId)) {
    imp05Continue.releasePointerCapture(event.pointerId);
  }
});

imp05Continue.addEventListener("pointercancel", event => {
  if (imp05ActivePointer !== event.pointerId) return;

  imp05EndHold();
});

imp05Continue.addEventListener("lostpointercapture", () => {
  if (imp05Holding) {
    imp05EndHold();
  }
});


// ==========================================
// CARD 05 — KEYBOARD
// ==========================================

imp05Continue.addEventListener("keydown", event => {
  if (event.key !== " " && event.key !== "Enter") {
    return;
  }

  event.preventDefault();

  if (!event.repeat) {
    imp05BeginHold();
  }
});

imp05Continue.addEventListener("keyup", event => {
  if (event.key !== " " && event.key !== "Enter") {
    return;
  }

  event.preventDefault();
  imp05EndHold();
});

imp05Continue.addEventListener("blur", () => {
  if (imp05Holding) {
    imp05EndHold();
  }
});

imp05Continue.addEventListener("click", event => {
  event.preventDefault();
});


// ==========================================
// CARD 05 — COMPLETION
// ==========================================

function imp05Complete() {
  if (currentScreen !== "imp-challenge-5") return;

  impCancelHold();

  gameData.impatience.continueClicks++;

  const assessment =
    "Your patience is impressive. Your trust in us? A little concerning.";

  impShowResult(
    "WORTH THE WAIT?",

    "You watched the bar almost reach 100% twice, only for us to send it right back to zero. And you kept waiting. Not that you had much choice.",

    assessment
  );
}


// ==========================================
// IMPATIENCE → OVERWHELM
// ==========================================

document.getElementById("imp-result-next")
  .addEventListener("click", () => {
    navigate("overwhelm-selection");
  });
