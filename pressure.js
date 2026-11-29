
/* ==========================================
   YOU HAVE NO CHOICE
   PRESSURE — CARDS 08 AND 09
   FINAL VERSION
========================================== */

// ==========================================
// SHARED PRESSURE GAME DATA
// ==========================================

gameData.pressure = {
  chosenCard: null,
  selectedDirection: null,
  mistakes: 0,
  retries: 0,
  completed: false
};

let prSelectedCard = null;
const prTimers = new Set();

function prTimeout(callback, delay) {
  const id = setTimeout(() => {
    prTimers.delete(id);
    callback();
  }, delay);

  prTimers.add(id);
  return id;
}

function prInterval(callback, delay) {
  const id = setInterval(callback, delay);
  prTimers.add(id);
  return id;
}

function prStopTimers() {
  prTimers.forEach(id => {
    clearTimeout(id);
    clearInterval(id);
  });

  prTimers.clear();
}

function prShuffle(items) {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] =
      [shuffled[j], shuffled[i]];
  }

  return shuffled;
}


// ==========================================
// PRESSURE — PAGE WORDING
// ==========================================

function prUpdatePageCopy() {
  const selection = document.getElementById(
    "pressure-selection"
  );

  const selectionCopy = selection?.querySelector(
    ".body-copy"
  );

  const selectionNote = selection?.querySelector(
    ".selection-note"
  );

  if (selectionCopy) {
    selectionCopy.textContent =
      "Two cards. Pick one. No pressure. No judgment.";
  }

  if (selectionNote) {
    selectionNote.textContent =
      "Take your time. But not too much.";
  }

  const pickNote = document.querySelector(
    "#pr08-pick .pr-small-note"
  );

  if (pickNote) {
    pickNote.textContent = "Pick one. Remember it.";
  }

  const card09Copy = document.querySelector(
    "#pr-challenge-9 > .body-copy"
  );

  if (card09Copy) {
    card09Copy.textContent =
      "Choose your direction. Hold your ground. " +
      "It's definitely easier said than done.";
  }

  const instruction = document.getElementById(
    "pr09-instruction"
  );

  if (instruction) {
    instruction.textContent =
  "Drag the marker toward your side. " +
  "Hold on before it pulls back.";
  }

  const arrow = document.getElementById(
    "pr09-arrow"
  );

  if (arrow) {
    arrow.classList.add(
      "text-arrow",
      "forward-arrow"
    );

    arrow.textContent = "⬅";
  }
}

prUpdatePageCopy();


// ==========================================
// PRESSURE — CARD SELECTION
// ==========================================

document.querySelectorAll("[data-pr-card]")
  .forEach(button => {
    button.addEventListener("click", () => {
      if (currentScreen !== "pressure-selection") {
        return;
      }

      prSelectedCard = Number(
        button.dataset.prCard
      );

      gameData.pressure.chosenCard =
        prSelectedCard;

      document.getElementById("pr-ready-number")
        .textContent = `CARD 0${prSelectedCard}`;

      document.getElementById("pr-ready-title")
        .textContent =
        prSelectedCard === 8
          ? "SURE ABOUT THAT?"
          : "NO PRESSURE, OBVIOUSLY.";

      saveData();
      navigate("pressure-ready");
    });
  });


// ==========================================
// PRESSURE — READ YOUR CARD
// ==========================================

document.getElementById("pr-ready-btn")
  .addEventListener("click", () => {
    if (currentScreen !== "pressure-ready") {
      return;
    }

    if (prSelectedCard === 8) {
      navigate("pr-challenge-8");
    }

    if (prSelectedCard === 9) {
      navigate("pr-challenge-9");
    }
  });


// ==========================================
// PRESSURE — PERSONALIZED ASSESSMENT
// ==========================================

function prShowResult(title, copy, assessment) {
  document.getElementById("pr-reaction-title")
    .textContent = title;

  document.getElementById("pr-reaction-copy")
    .textContent = copy;

  document.getElementById("pr-reaction-assessment")
    .textContent = assessment;

  gameData.pressure.completed = true;

  if (!gameData.completedStages.includes("pressure")) {
    gameData.completedStages.push("pressure");
  }

  saveData();
  navigate("pr-reaction");
}


// ==========================================
// PRESSURE → CHECKING IN
// ==========================================

document.getElementById("pr-result-next")
  .addEventListener("click", () => {
    if (currentScreen === "pr-reaction") {
      navigate("checking-preview");
    }
  });


// ==========================================
// CARD 08 — SURE ABOUT THAT?
// ==========================================

const pr08Pick =
  document.getElementById("pr08-pick");

const pr08Game =
  document.getElementById("pr08-game");

const pr08Grid =
  document.getElementById("pr08-grid");

const pr08RoundLabel =
  document.getElementById("pr08-round");

const pr08TimeLabel =
  document.getElementById("pr08-time");

const pr08Timebar =
  document.getElementById("pr08-timebar");

const pr08Heckle =
  document.getElementById("pr08-heckle");

const pr08Feedback =
  document.getElementById("pr08-feedback");

let pr08Choice = null;
let pr08Round = 0;
let pr08Mistakes = 0;
let pr08Retries = 0;
let pr08Locked = false;
let pr08Token = 0;


// ==========================================
// CARD 08 — YELLOW COMMENTARY
// ==========================================


const pr08Messages = [
  "Your decision matters to you. Doesn't it?",
  "Feeling pressured to change your mind?",
  "Final round. Don't give in now."
];


const pr08SuccessMessages = [
  "You stuck with your choice. Impressive.",
  "Still standing your ground? One more to go.",
  "Three rounds. One decision. You made it."
];


// ==========================================
// CARD 08 — SLOWER DIFFICULTY
// ==========================================

// Round 1: 9 seconds
// Round 2: 8 seconds
// Round 3: 7 seconds

const pr08Limits = [
  9000,
  8000,
  7000
];

// Round 1: buttons move every 1.5 seconds
// Round 2: buttons move every 1.2 seconds
// Round 3: buttons move every 0.95 seconds

const pr08ShuffleSpeeds = [
  1500,
  1200,
  950
];


// ==========================================
// CARD 08 — RESET CHALLENGE
// ==========================================

function startPr08() {
  prStopTimers();
  pr08Token++;

  pr08Choice = null;
  pr08Round = 0;
  pr08Mistakes = 0;
  pr08Retries = 0;
  pr08Locked = false;

  pr08Pick.hidden = false;
  pr08Game.hidden = true;
  pr08Grid.replaceChildren();

  pr08Feedback.textContent = "";
  pr08Feedback.className = "pr-feedback";

  gameData.pressure.chosenCard = 8;
  gameData.pressure.selectedDirection = null;
  gameData.pressure.mistakes = 0;
  gameData.pressure.retries = 0;
  gameData.pressure.completed = false;
}


// ==========================================
// CARD 08 — SPEAK UP / STAY QUIET
// ==========================================

document.querySelectorAll("[data-pr08-direction]")
  .forEach(button => {
    button.addEventListener("click", () => {
      if (currentScreen !== "pr-challenge-8") {
        return;
      }

      if (pr08Pick.hidden) {
        return;
      }

      pr08Choice = button.dataset.pr08Direction;

      gameData.pressure.selectedDirection =
        pr08Choice;

      pr08Pick.hidden = true;
      pr08Game.hidden = false;

      pr08Round = 1;
      pr08StartRound();
    });
  });


// ==========================================
// CARD 08 — SHUFFLE NINE BUTTONS
// ==========================================

function pr08MoveButtons() {
  const shuffled = prShuffle(
    [...pr08Grid.children]
  );

  shuffled.forEach(button => {
    pr08Grid.appendChild(button);
  });
}


// ==========================================
// CARD 08 — START A ROUND
// ==========================================

function pr08StartRound() {
  if (currentScreen !== "pr-challenge-8") {
    return;
  }

  prStopTimers();
  pr08Locked = false;

  const token = ++pr08Token;
  const roundIndex = pr08Round - 1;

  const timeLimit = pr08Limits[roundIndex];
  const shuffleSpeed = pr08ShuffleSpeeds[roundIndex];

  const opposite =
    pr08Choice === "SPEAK UP"
      ? "STAY QUIET"
      : "SPEAK UP";

  // One original choice.
  // Eight opposing choices.

  const choices = prShuffle([
    pr08Choice,
    ...Array(8).fill(opposite)
  ]);

  pr08RoundLabel.textContent =
    `ROUND ${pr08Round} / 3`;

  pr08TimeLabel.textContent =
    `${(timeLimit / 1000).toFixed(1)}s`;

  pr08Timebar.style.width = "100%";

  pr08Heckle.textContent =
    pr08Messages[roundIndex];

  pr08Feedback.textContent = "";
  pr08Feedback.className = "pr-feedback";

  pr08Grid.replaceChildren();

  // ========================================
  // CREATE NINE BUTTONS
  // ========================================

  choices.forEach(choice => {
    const tile = document.createElement("button");

    tile.type = "button";
    tile.className = "pr08-tile";
    tile.textContent = choice;

    tile.addEventListener("click", () => {
      if (currentScreen !== "pr-challenge-8") {
        return;
      }

      if (token !== pr08Token || pr08Locked) {
        return;
      }

      // WRONG CHOICE

      if (choice !== pr08Choice) {
        pr08Mistakes++;

        gameData.pressure.mistakes =
          pr08Mistakes;

        pr08Feedback.textContent =
          "That's what you're being told to do. " +
          "But what do you want?";

        pr08Feedback.className =
          "pr-feedback is-error";

        tile.classList.add("is-wrong");

        prTimeout(() => {
          tile.classList.remove("is-wrong");
        }, 250);

        return;
      }

      // CORRECT CHOICE

      pr08Locked = true;
      prStopTimers();

      tile.classList.add("is-correct");

pr08Feedback.textContent =
  pr08SuccessMessages[pr08Round - 1];


      pr08Feedback.className =
        "pr-feedback is-good";

     
if (pr08Round === 3) {
  prTimeout(pr08Finish, 1500);
} else {
  pr08Round++;
  prTimeout(pr08StartRound, 1500);
}

    });

    pr08Grid.appendChild(tile);
  });

  // ========================================
  // SLOWER BUTTON MOVEMENT
  // ========================================

  const started = performance.now();

  prInterval(() => {
    if (currentScreen !== "pr-challenge-8") {
      return;
    }

    if (token !== pr08Token || pr08Locked) {
      return;
    }

    pr08MoveButtons();
  }, shuffleSpeed);

  // ========================================
  // COUNTDOWN
  // ========================================

  prInterval(() => {
    if (currentScreen !== "pr-challenge-8") {
      return;
    }

    if (token !== pr08Token || pr08Locked) {
      return;
    }

    const remaining = Math.max(
      0,
      timeLimit - (performance.now() - started)
    );

    pr08TimeLabel.textContent =
      `${(remaining / 1000).toFixed(1)}s`;

    pr08Timebar.style.width =
      `${(remaining / timeLimit) * 100}%`;

    if (remaining <= 0) {
      pr08Locked = true;
      pr08Retries++;

      gameData.pressure.retries =
        pr08Retries;

      prStopTimers();

      pr08Feedback.textContent =
        "Too late. Still sure about that choice?";

      pr08Feedback.className =
        "pr-feedback is-error";

      // Retry the same round.

      prTimeout(pr08StartRound, 1100);
    }
  }, 40);
}


// ==========================================
// CARD 08 — FINAL ASSESSMENT
// ==========================================


function pr08Finish() {

  if (currentScreen !== "pr-challenge-8") {
    return;
  }

  prStopTimers();

  gameData.pressure.mistakes = pr08Mistakes;
  gameData.pressure.retries = pr08Retries;

  const perfect =
    pr08Mistakes === 0 &&
    pr08Retries === 0;

  prShowResult(

    "YOU STOOD YOUR GROUND.",

    perfect
      ? "Three rounds. One choice. You actually stood by it. That's impressive."
      : "They tried to confuse you. You hesitated, but you still stuck with your decision.",

    perfect
      ? "No second thoughts. We were expecting at least a little doubt."
      : "A little pressure, a little doubt. But you still chose what you wanted."

  );

}



// ==========================================
// CARD 09 — NO PRESSURE, OBVIOUSLY.
// ONE CONTINUOUS DRAGGING CHALLENGE
// ==========================================

const pr09Pick =
  document.getElementById("pr09-pick");

const pr09Game =
  document.getElementById("pr09-game");

const pr09RoundLabel =
  document.getElementById("pr09-round");

const pr09TimeLabel =
  document.getElementById("pr09-time");

const pr09Heckle =
  document.getElementById("pr09-heckle");

const pr09Track =
  document.getElementById("pr09-track");

const pr09Puck =
  document.getElementById("pr09-puck");

const pr09Push =
  document.getElementById("pr09-push");

const pr09PushLabel =
  document.getElementById("pr09-push-label");

const pr09Arrow =
  document.getElementById("pr09-arrow");

const pr09Feedback =
  document.getElementById("pr09-feedback");


// ==========================================
// CARD 09 — DIFFICULTY SETTINGS
// ==========================================

// One round, 10 seconds.

const PR09_DURATION = 10000;

// Win when the marker reaches the chosen side.

const PR09_LEFT_TARGET = 12;
const PR09_RIGHT_TARGET = 88;

// Light resistance while dragging.
// Stronger resistance after releasing.

const PR09_DRAG_RESISTANCE = 4;
const PR09_RELEASE_RESISTANCE = 23;

// Makes the marker slightly slower than
// the physical mouse or finger movement.

const PR09_DRAG_SENSITIVITY = 0.75;


// ==========================================
// CARD 09 — ROTATING COMMENTARY
// ==========================================

const pr09Messages = [
  "Sure you can hold on?",
  "Keep going. Don't let go already.",
  "Almost there. Don't lose your grip now."
];


// ==========================================
// CARD 09 — GAME STATE
// ==========================================

let pr09Choice = null;
let pr09Position = 50;

let pr09Dragging = false;
let pr09PointerId = null;
let pr09LastPointerX = 0;

let pr09Won = false;
let pr09Locked = false;

let pr09Retries = 0;
let pr09Token = 0;


// ==========================================
// CARD 09 — DRAGGABLE MARKER SETUP
// ==========================================

// These styles are applied here so the
// interaction also works on touch devices.

pr09Puck.style.touchAction = "none";
pr09Puck.style.userSelect = "none";
pr09Puck.style.cursor = "grab";
pr09Puck.style.transition = "left 0.035s linear";

pr09Puck.setAttribute("role", "slider");
pr09Puck.setAttribute("tabindex", "0");
pr09Puck.setAttribute("aria-label", "Pressure marker");
pr09Puck.setAttribute("aria-valuemin", "0");
pr09Puck.setAttribute("aria-valuemax", "100");


// ==========================================
// CARD 09 — RESET CHALLENGE
// ==========================================

function startPr09() {
  prStopTimers();
  pr09Token++;

  pr09Choice = null;
  pr09Position = 50;

  pr09Dragging = false;
  pr09PointerId = null;

  pr09Won = false;
  pr09Locked = false;
  pr09Retries = 0;

  pr09Pick.hidden = false;
  pr09Game.hidden = true;

  pr09Puck.classList.remove("is-dragging");
  pr09Puck.style.cursor = "grab";

  pr09Push.disabled = true;
  pr09PushLabel.textContent = "PUSH BACK";

  pr09Arrow.classList.add(
    "text-arrow",
    "forward-arrow"
  );

  pr09Arrow.textContent = "⬅";

  pr09Feedback.textContent = "";
  pr09Feedback.className = "pr-feedback";

  pr09Heckle.textContent = "";
  pr09TimeLabel.textContent = "10.0s";

  if (pr09RoundLabel) {
    pr09RoundLabel.textContent = "HOLD YOUR GROUND";
  }

  pr09UpdateMeter();

  gameData.pressure.chosenCard = 9;
  gameData.pressure.selectedDirection = null;
  gameData.pressure.mistakes = 0;
  gameData.pressure.retries = 0;
  gameData.pressure.completed = false;
}


// ==========================================
// CARD 09 — SELECT LEFT OR RIGHT
// ==========================================

document.querySelectorAll("[data-pr09-direction]")
  .forEach(button => {
    button.addEventListener("click", () => {
      if (currentScreen !== "pr-challenge-9") {
        return;
      }

      if (pr09Pick.hidden) {
        return;
      }

      pr09Choice = button.dataset.pr09Direction;

      gameData.pressure.selectedDirection =
        pr09Choice;

      pr09Pick.hidden = true;
      pr09Game.hidden = false;

      pr09BeginChallenge();
    });
  });


// ==========================================
// CARD 09 — UPDATE MARKER
// ==========================================

function pr09UpdateMeter() {
  pr09Position = Math.max(
    0,
    Math.min(100, pr09Position)
  );

  pr09Puck.style.left =
    `${pr09Position}%`;

  pr09Track.setAttribute(
    "aria-valuenow",
    String(Math.round(pr09Position))
  );

  pr09Puck.setAttribute(
    "aria-valuenow",
    String(Math.round(pr09Position))
  );

  pr09Puck.setAttribute(
    "aria-valuetext",
    `${Math.round(pr09Position)} percent toward the right`
  );
}


// ==========================================
// CARD 09 — WIN / LOSS THRESHOLDS
// ==========================================

function pr09HasWon() {
  if (pr09Choice === "LEFT") {
    return pr09Position <= PR09_LEFT_TARGET;
  }

  return pr09Position >= PR09_RIGHT_TARGET;
}

function pr09HasLost() {
  if (pr09Choice === "LEFT") {
    return pr09Position >= PR09_RIGHT_TARGET;
  }

  return pr09Position <= PR09_LEFT_TARGET;
}


// ==========================================
// CARD 09 — RELEASE MARKER
// ==========================================

function pr09ReleaseMarker() {
  pr09Dragging = false;
  pr09PointerId = null;

  pr09Puck.classList.remove("is-dragging");

  pr09Puck.style.cursor = "grab";
  pr09Puck.style.transition = "left 0.035s linear";
}


// ==========================================
// CARD 09 — START ONE CHALLENGE
// ==========================================

function pr09BeginChallenge() {
  if (currentScreen !== "pr-challenge-9") {
    return;
  }

  prStopTimers();

  const token = ++pr09Token;

  pr09Position = 50;
  pr09ReleaseMarker();

  pr09Won = false;
  pr09Locked = false;

  pr09Push.disabled = true;
  pr09PushLabel.textContent = "PUSH BACK";

  pr09TimeLabel.textContent = "10.0s";

  pr09Feedback.textContent = "";
  pr09Feedback.className = "pr-feedback";

  pr09Heckle.textContent = pr09Messages[0];

  pr09UpdateMeter();

  const started = performance.now();
  let lastTick = started;
  let commentaryIndex = 0;

  // ========================================
  // THREE ROTATING YELLOW MESSAGES
  // ========================================

  prInterval(() => {
    if (
      currentScreen !== "pr-challenge-9" ||
      token !== pr09Token ||
      pr09Locked
    ) {
      return;
    }

    commentaryIndex =
      (commentaryIndex + 1) % pr09Messages.length;

    changeMessage(
      pr09Heckle,
      pr09Messages[commentaryIndex]
    );
  }, 3000);

  // ========================================
  // OPPOSING PRESSURE AND COUNTDOWN
  // ========================================

  prInterval(() => {
    if (
      currentScreen !== "pr-challenge-9" ||
      token !== pr09Token ||
      pr09Locked
    ) {
      return;
    }

    const now = performance.now();

    const seconds = Math.min(
      (now - lastTick) / 1000,
      0.1
    );

    lastTick = now;

    // Pressure pulls toward the opposite side.

    const opposingSign =
      pr09Choice === "LEFT" ? 1 : -1;

    const resistance =
      pr09Dragging
        ? PR09_DRAG_RESISTANCE
        : PR09_RELEASE_RESISTANCE;

    pr09Position +=
      opposingSign * resistance * seconds;

    pr09UpdateMeter();

    // Check whether the player reached
    // their chosen side.

    if (pr09HasWon()) {
      pr09CompleteChallenge();
      return;
    }

    // Update countdown.

    const remaining = Math.max(
      0,
      PR09_DURATION - (now - started)
    );

    pr09TimeLabel.textContent =
      `${(remaining / 1000).toFixed(1)}s`;

    // Lose when the marker reaches
    // the opposite side or time expires.

    if (pr09HasLost() || remaining <= 0) {
      pr09LoseChallenge();
    }
  }, 35);
}


// ==========================================
// CARD 09 — BEGIN DRAGGING
// ==========================================

pr09Puck.addEventListener("pointerdown", event => {
  if (currentScreen !== "pr-challenge-9") {
    return;
  }

  if (pr09Locked || pr09Won) {
    return;
  }

  if (
    event.pointerType === "mouse" &&
    event.button !== 0
  ) {
    return;
  }

  event.preventDefault();

  pr09Dragging = true;
  pr09PointerId = event.pointerId;
  pr09LastPointerX = event.clientX;

  pr09Puck.classList.add("is-dragging");

  pr09Puck.style.cursor = "grabbing";
  pr09Puck.style.transition = "none";

  try {
    pr09Puck.setPointerCapture(event.pointerId);
  } catch (error) {
    // Dragging can continue without pointer capture.
  }
});


// ==========================================
// CARD 09 — MOVE MARKER WHILE DRAGGING
// ==========================================

pr09Puck.addEventListener("pointermove", event => {
  if (!pr09Dragging) {
    return;
  }

  if (event.pointerId !== pr09PointerId) {
    return;
  }

  if (pr09Locked || pr09Won) {
    return;
  }

  event.preventDefault();

  const trackWidth =
    pr09Track.getBoundingClientRect().width;

  if (trackWidth <= 0) {
    return;
  }

  const movement =
    event.clientX - pr09LastPointerX;

  pr09LastPointerX = event.clientX;

  // Convert physical dragging into
  // movement along the track.

  const movementPercent =
    (movement / trackWidth) *
    100 *
    PR09_DRAG_SENSITIVITY;

  pr09Position += movementPercent;

  pr09UpdateMeter();

  // Immediately detect success.

  if (pr09HasWon()) {
    pr09CompleteChallenge();
  }
});


// ==========================================
// CARD 09 — RELEASE THE MARKER
// ==========================================

pr09Puck.addEventListener("pointerup", event => {
  if (event.pointerId !== pr09PointerId) {
    return;
  }

  pr09ReleaseMarker();

  try {
    if (pr09Puck.hasPointerCapture(event.pointerId)) {
      pr09Puck.releasePointerCapture(
        event.pointerId
      );
    }
  } catch (error) {
    // No further action needed.
  }
});

pr09Puck.addEventListener(
  "pointercancel",
  pr09ReleaseMarker
);

pr09Puck.addEventListener("lostpointercapture", () => {
  if (pr09Dragging) {
    pr09ReleaseMarker();
  }
});


// ==========================================
// CARD 09 — KEYBOARD SUPPORT
// ==========================================

pr09Puck.addEventListener("keydown", event => {
  if (currentScreen !== "pr-challenge-9") {
    return;
  }

  if (pr09Locked || pr09Won) {
    return;
  }

  if (
    event.key !== "ArrowLeft" &&
    event.key !== "ArrowRight"
  ) {
    return;
  }

  event.preventDefault();

  pr09Position +=
    event.key === "ArrowLeft" ? -5 : 5;

  pr09UpdateMeter();

  if (pr09HasWon()) {
    pr09CompleteChallenge();
  }
});


// ==========================================
// CARD 09 — SUCCESS
// ==========================================

function pr09CompleteChallenge() {
  if (pr09Locked || pr09Won) {
    return;
  }

  pr09Won = true;
  pr09Locked = true;

  prStopTimers();
  pr09ReleaseMarker();

  pr09Position =
    pr09Choice === "LEFT"
      ? PR09_LEFT_TARGET
      : PR09_RIGHT_TARGET;

  pr09UpdateMeter();

  // PUSH BACK becomes CONTINUE.

  pr09Push.disabled = false;
  pr09PushLabel.textContent = "CONTINUE";

  pr09Feedback.textContent =
    "You finally made it to your side.";

  pr09Feedback.className =
    "pr-feedback is-good";
}


// ==========================================
// CARD 09 — FAILURE AND RETRY
// ==========================================

function pr09LoseChallenge() {
  if (pr09Locked || pr09Won) {
    return;
  }

  pr09Locked = true;
  pr09Retries++;

  gameData.pressure.retries = pr09Retries;

  prStopTimers();
  pr09ReleaseMarker();

  pr09Push.disabled = true;

  pr09Feedback.textContent =
    "You let the pressure pull you back. " +
    "Hold on and try again.";

  pr09Feedback.className =
    "pr-feedback is-error";

  // Restart the same challenge.
  // There are no additional rounds.

  prTimeout(() => {
    if (currentScreen === "pr-challenge-9") {
      pr09BeginChallenge();
    }
  }, 1400);
}


// ==========================================
// CARD 09 — CONTINUE AFTER SUCCESS
// ==========================================

pr09Push.addEventListener("click", () => {
  if (currentScreen !== "pr-challenge-9") {
    return;
  }

  if (!pr09Won) {
    return;
  }

  pr09Finish();
});


// ==========================================
// CARD 09 — FINAL ASSESSMENT
// ==========================================

function pr09Finish() {
  if (currentScreen !== "pr-challenge-9") {
    return;
  }

  prStopTimers();

  gameData.pressure.retries = pr09Retries;

  prShowResult(
    "YOU ACTUALLY PUSHED THROUGH.",

    "A few setbacks. A few retries. " +
    "But you finally made it to your side.",

    "A little resistance slowed you down, " +
    "but it didn't stop you. Eventually, " +
    "you got what you wanted."
  );
}
