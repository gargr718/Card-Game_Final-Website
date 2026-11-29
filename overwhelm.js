
/* ==========================================
   YOU HAVE NO CHOICE
   OVERWHELM — CARDS 06 & 07
========================================== */

// ==========================================
// OVERWHELM — GAME STATE
// ==========================================

let owSelectedCard = null;

gameData.overwhelm = {
  chosenCard: null,
  wrongClicks: 0,
  failures: 0,
  wrongAnswers: 0,
  completed: false
};


// ==========================================
// OVERWHELM — CARD SELECTION
// ==========================================

document.querySelectorAll("[data-ow-card]")
  .forEach(button => {

    button.addEventListener("click", () => {
      if (currentScreen !== "overwhelm-selection") {
        return;
      }

      owSelectedCard = Number(button.dataset.owCard);

      gameData.overwhelm.chosenCard = owSelectedCard;

      document.getElementById("ow-ready-number")
        .textContent = `CARD 0${owSelectedCard}`;

      document.getElementById("ow-ready-title")
        .textContent = owSelectedCard === 6
          ? "EASY ENOUGH, RIGHT?"
          : "KEEP UP, WILL YOU?";

      saveData();
      navigate("overwhelm-ready");
    });
  });

document.getElementById("ow-ready-btn")
  .addEventListener("click", () => {
    if (owSelectedCard === 6) {
      navigate("ow-challenge-6");
    }

    if (owSelectedCard === 7) {
      navigate("ow-challenge-7");
    }
  });


// ==========================================
// OVERWHELM — RESULT SCREEN
// ==========================================

function owShowResult(title, copy, assessment) {
  document.getElementById("ow-reaction-title")
    .textContent = title;

  document.getElementById("ow-reaction-copy")
    .textContent = copy;

  document.getElementById("ow-reaction-assessment")
    .textContent = assessment;

  gameData.overwhelm.completed = true;

  if (!gameData.completedStages.includes("overwhelm")) {
    gameData.completedStages.push("overwhelm");
  }

  saveData();
  navigate("ow-reaction");
}

document.getElementById("ow-result-next")
  .addEventListener("click", () => {
    navigate("pressure-selection");
  });


// ==========================================
// CARD 06 — EASY ENOUGH, RIGHT?
// ==========================================

const ow06Grid = document.getElementById("ow06-grid");
const ow06StartBtn = document.getElementById("ow06-start-btn");
const ow06Panel = document.getElementById("ow06-panel");
const ow06Status = document.getElementById("ow06-status");
const ow06Feedback = document.getElementById("ow06-feedback");
const ow06Count = document.getElementById("ow06-count");
const ow06Continue = document.getElementById("ow06-continue");

const ow06Labels = [
  "WAIT", "CLICK", "STOP", "NEXT", "HURRY", "IGNORE",
  "YES", "NO", "LATER", "NOW", "AGAIN", "GO",
  "HOLD", "MAYBE", "CHECK", "RETRY", "SKIP", "RIGHT",
  "LEFT", "NOPE", "FASTER", "SLOW", "HERE", "THERE",
  "PICK", "MOVE", "READ", "LOOK", "THINK", "RESET",
  "DONE", "MORE", "PAUSE", "START", "READY", "PLEASE"
];

const ow06RoundMessages = [
  "Easy enough. For now.",
  "Oh, there's more.",
  "Still keeping up?",
  "Getting a little lost?",
  "Last one. Don't mess it up."
];

const ow06WrongMessages = [
  "Wrong one. Nice try.",
  "That wasn't glowing. Just letting you know.",
  "Just clicking anything now?",
  "We said yellow. How much clearer can we be?"
];

const OW06_TOTAL_ROUNDS = 5;

let ow06Round = 0;
let ow06Glowing = new Set();
let ow06Cleared = new Set();

let ow06Finished = false;
let ow06Locked = false;

let ow06Failures = 0;
let ow06WrongClicks = 0;

let ow06RoundTimer = null;
let ow06CountdownTimer = null;
let ow06DelayTimer = null;

let ow06RoundStart = 0;
let ow06TimeLimit = 0;
let ow06RunToken = 0;

let ow06GlowCounts = [];


// ==========================================
// CARD 06 — SHUFFLE
// ==========================================

function ow06Shuffle(array) {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}


// ==========================================
// CARD 06 — STOP TIMERS
// ==========================================

function ow06StopTimers() {
  clearTimeout(ow06RoundTimer);
  clearInterval(ow06CountdownTimer);
  clearTimeout(ow06DelayTimer);

  ow06RoundTimer = null;
  ow06CountdownTimer = null;
  ow06DelayTimer = null;
}


// ==========================================
// CARD 06 — ROUND COUNTDOWN
// ==========================================

function ow06UpdateCount(seconds = null) {
  const base = `ROUND ${ow06Round}/${OW06_TOTAL_ROUNDS}`;

  ow06Count.textContent = seconds === null
    ? base
    : `${base} · ${seconds.toFixed(1)}s`;
}


// ==========================================
// CARD 06 — PREPARE CHALLENGE
// ==========================================

function startOw06() {
  ow06StopTimers();
  ow06RunToken++;

  ow06Round = 0;
  ow06Glowing = new Set();
  ow06Cleared = new Set();

  ow06Finished = false;
  ow06Locked = false;

  ow06Failures = 0;
  ow06WrongClicks = 0;

  ow06GlowCounts = ow06Shuffle([1, 2, 3, 4, 5]);

  gameData.overwhelm.chosenCard = 6;
  gameData.overwhelm.wrongClicks = 0;
  gameData.overwhelm.failures = 0;
  gameData.overwhelm.completed = false;

  ow06Grid.replaceChildren();

  ow06Continue.disabled = true;

  ow06Feedback.textContent = "";
  ow06Feedback.classList.remove("is-error");

  ow06Status.textContent = "Keep your eyes open.";

  // Create all 36 buttons.

  ow06Labels.forEach((label, index) => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = label;

    button.addEventListener("click", () => {
      ow06ClickButton(index);
    });

    ow06Grid.appendChild(button);
  });

  // Player must press START CHALLENGE.

  ow06Status.textContent = "Ready when you are.";
  ow06Count.textContent = "";

  ow06StartBtn.hidden = false;
  ow06Panel.hidden = true;

  document.getElementById("ow06-pre-instruction").hidden = false;

}


// ==========================================
// CARD 06 — START BUTTON
// ==========================================

ow06StartBtn.addEventListener("click", () => {
  if (currentScreen !== "ow-challenge-6") return;
  if (ow06Round !== 0 || ow06Finished) return;

  ow06StartBtn.hidden = true;
  document.getElementById("ow06-pre-instruction").hidden = true;
  ow06Panel.hidden = false;

  ow06StartRound();
});


// ==========================================
// CARD 06 — START A ROUND
// ==========================================

function ow06StartRound() {
  if (currentScreen !== "ow-challenge-6") return;
  if (ow06Finished) return;

  ow06StopTimers();

  ow06Locked = false;
  ow06Round++;

  const token = ++ow06RunToken;

  ow06Glowing.clear();

  const glowCount = ow06GlowCounts[ow06Round - 1];

  // More glowing buttons receive slightly more time.

  ow06TimeLimit = 1650 + glowCount * 450;

  // Select random available buttons.

  const available = [];

  for (let i = 0; i < ow06Labels.length; i++) {
    if (!ow06Cleared.has(i)) {
      available.push(i);
    }
  }

  const selected =
    ow06Shuffle(available).slice(0, glowCount);

  selected.forEach(index => {
    ow06Glowing.add(index);

    const button = ow06Grid.children[index];

    button.disabled = false;
    button.classList.add("is-glowing");

    button.setAttribute(
      "aria-label",
      `${ow06Labels[index]}, glowing`
    );
  });

  ow06Status.textContent =
    ow06RoundMessages[ow06Round - 1];

  ow06Feedback.textContent = "";
  ow06Feedback.classList.remove("is-error");

  ow06RoundStart = performance.now();

  ow06UpdateCount(ow06TimeLimit / 1000);

  // Update the visible countdown.

  ow06CountdownTimer = setInterval(() => {
    if (
      currentScreen !== "ow-challenge-6" ||
      token !== ow06RunToken
    ) {
      clearInterval(ow06CountdownTimer);
      ow06CountdownTimer = null;
      return;
    }

    const elapsed = performance.now() - ow06RoundStart;

    const remaining = Math.max(
      0,
      ow06TimeLimit - elapsed
    );

    ow06UpdateCount(remaining / 1000);
  }, 50);

  // Time limit expires.

  ow06RoundTimer = setTimeout(() => {
    ow06RoundTimer = null;

    if (currentScreen !== "ow-challenge-6") return;
    if (token !== ow06RunToken) return;
    if (ow06Glowing.size === 0) return;

    ow06Fail("Too slow. Start again.");
  }, ow06TimeLimit);
}


// ==========================================
// CARD 06 — FAILED ROUND
// ==========================================

function ow06Fail(message) {
  if (currentScreen !== "ow-challenge-6") return;
  if (ow06Finished || ow06Locked) return;

  ow06Locked = true;
  ow06Failures++;
  ow06RunToken++;

  gameData.overwhelm.failures = ow06Failures;

  ow06StopTimers();
  ow06Glowing.clear();

  ow06Grid.querySelectorAll("button")
    .forEach(button => {
      button.disabled = true;
      button.classList.remove("is-glowing");
    });

  ow06Status.textContent = "OOPS. TRY AGAIN.";
  ow06Feedback.textContent = message;
  ow06Feedback.classList.add("is-error");

  ow06Count.textContent = "BACK TO ROUND 1";

  const token = ow06RunToken;

  // Reset all five rounds after the feedback.

  ow06DelayTimer = setTimeout(() => {
    ow06DelayTimer = null;

    if (currentScreen !== "ow-challenge-6") return;
    if (token !== ow06RunToken) return;

    ow06Round = 0;

    ow06Glowing.clear();
    ow06Cleared.clear();

    ow06GlowCounts = ow06Shuffle([1, 2, 3, 4, 5]);

    ow06Grid.querySelectorAll("button")
      .forEach(button => {
        button.disabled = false;

        button.classList.remove(
          "is-glowing",
          "is-cleared"
        );
      });

    ow06Locked = false;
    ow06StartRound();
  }, 1100);
}


// ==========================================
// CARD 06 — BUTTON INTERACTION
// ==========================================

function ow06ClickButton(index) {
  if (currentScreen !== "ow-challenge-6") return;
  if (ow06Finished || ow06Locked) return;

  const button = ow06Grid.children[index];

  if (!button || button.disabled) return;

  // Clicking a non-glowing button fails immediately.

  if (!ow06Glowing.has(index)) {
    ow06WrongClicks++;

    gameData.overwhelm.wrongClicks =
      ow06WrongClicks;

    const message = ow06WrongMessages[
      (ow06WrongClicks - 1) %
      ow06WrongMessages.length
    ];

    ow06Fail(message);
    return;
  }

  // Correct button.

  ow06Glowing.delete(index);
  ow06Cleared.add(index);

  button.classList.remove("is-glowing");
  button.classList.add("is-cleared");
  button.disabled = true;

  if (ow06Glowing.size > 0) return;

  ow06StopTimers();
  ow06RunToken++;

  // All five rounds completed.

  if (ow06Round === OW06_TOTAL_ROUNDS) {
    ow06Finished = true;

    ow06Status.textContent = "Finally. You survived.";
    ow06Count.textContent = "5 / 5 COMPLETED";

    ow06Feedback.classList.remove("is-error");

    ow06Feedback.textContent =
      "There. You did it. Was that so hard?";

    ow06Continue.disabled = false;
    return;
  }

  // Start the next round after a short pause.

  ow06Locked = true;

  const token = ow06RunToken;

  ow06DelayTimer = setTimeout(() => {
    ow06DelayTimer = null;

    if (currentScreen !== "ow-challenge-6") return;
    if (token !== ow06RunToken) return;

    ow06Locked = false;
    ow06StartRound();
  }, 180);
}


// ==========================================
// CARD 06 — CONTINUE TO ASSESSMENT
// ==========================================

ow06Continue.addEventListener("click", () => {
  if (currentScreen !== "ow-challenge-6") return;
  if (!ow06Finished) return;

  const copy = ow06Failures === 0
    ? "Five rounds, no mistakes. Well, that was quick."
    : "A few missed clicks, a few restarts. But you made it eventually. Wasn't so hard, was it?";

  const assessment = ow06Failures === 0
    ? "Quick reflexes. We'll have to make it harder next time."
    : "Turns out this needed practice. Who knew?";

  owShowResult(
    "FEELING OVERWHELMED YET?",
    copy,
    assessment
  );
});


// ==========================================
// CARD 07 — KEEP UP, WILL YOU?
// ==========================================

const ow07StartBtn = document.getElementById("ow07-start-btn");
const ow07Panel = document.getElementById("ow07-panel");
const ow07Instruction = document.getElementById("ow07-instruction");
const ow07Display = document.getElementById("ow07-display");
const ow07PhaseLabel = document.getElementById("ow07-phase-label");
const ow07Counter = document.getElementById("ow07-counter");
const ow07AnswerArea = document.getElementById("ow07-answer-area");
const ow07Slots = document.getElementById("ow07-slots");
const ow07Bank = document.getElementById("ow07-bank");
const ow07CheckBtn = document.getElementById("ow07-check");
const ow07Hint = document.getElementById("ow07-hint");
const ow07Feedback = document.getElementById("ow07-feedback");
const ow07Success = document.getElementById("ow07-success");
const ow07Continue = document.getElementById("ow07-continue");


// ==========================================
// CARD 07 — INSTRUCTIONS
// ==========================================

const ow07Instructions = [
  "STOP RIGHT HERE",
  "LOOK LEFT",
  "WALK FORWARD",
  "KEEP RIGHT",
  "FIND THE EXIT",
  "WAIT RIGHT THERE",
  "GO BACK",
  "PULL TO OPEN",
  "DO NOT ENTER",
  "KEEP MOVING",
  "ONE WAY ONLY",
  "START AGAIN"
];

const OW07_MEMORY_LENGTH = 5;
const OW07_INSTRUCTION_MS = 1550;

let ow07Sequence = [];
let ow07Placed = Array(OW07_MEMORY_LENGTH).fill(null);
let ow07Locked = Array(OW07_MEMORY_LENGTH).fill(false);
let ow07BankOrder = [];
let ow07Selected = null;
let ow07WrongAnswers = 0;
let ow07Finished = false;
let ow07Ready = false;
let ow07Timer = null;
let ow07RunToken = 0;


// ==========================================
// CARD 07 — SHUFFLE
// ==========================================

function ow07Shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}


// ==========================================
// CARD 07 — PREPARE CHALLENGE
// ==========================================

function startOw07() {

document.getElementById("ow-challenge-7")
  .classList.remove("ow07-completed");

  clearTimeout(ow07Timer);
  ow07Timer = null;
  ow07RunToken++;

  ow07Sequence = [];
  ow07Placed = Array(OW07_MEMORY_LENGTH).fill(null);
  ow07Locked = Array(OW07_MEMORY_LENGTH).fill(false);
  ow07BankOrder = [];
  ow07Selected = null;
  ow07WrongAnswers = 0;
  ow07Finished = false;
  ow07Ready = false;

  ow07StartBtn.hidden = false;
  document.getElementById("ow07-pre-instruction").hidden = false;
  ow07Panel.hidden = true;
  ow07Display.hidden = false;
  ow07AnswerArea.hidden = true;

  ow07Success.hidden = true;
  ow07Success.classList.remove("is-visible");

  ow07Continue.hidden = true;
  ow07Continue.disabled = true;
  ow07CheckBtn.disabled = true;

  ow07Hint.textContent = "";
  ow07Feedback.textContent = "";
  ow07Feedback.classList.remove("is-error");

  ow07Slots.replaceChildren();
  ow07Bank.replaceChildren();

  gameData.overwhelm.chosenCard = 7;
  gameData.overwhelm.wrongAnswers = 0;
  gameData.overwhelm.completed = false;
}


// ==========================================
// CARD 07 — START BUTTON
// ==========================================

ow07StartBtn.addEventListener("click", () => {
  if (currentScreen !== "ow-challenge-7") return;
  if (ow07StartBtn.hidden) return;

  ow07StartBtn.hidden = true;
  document.getElementById("ow07-pre-instruction").hidden = true;
  ow07Panel.hidden = false;

  ow07BeginInstructions();
});


// ==========================================
// CARD 07 — DISPLAY TWELVE INSTRUCTIONS
// ==========================================

function ow07BeginInstructions() {
  const token = ++ow07RunToken;

  ow07Sequence = [...ow07Instructions];

  ow07PhaseLabel.textContent = "INCOMING INSTRUCTIONS";
  ow07Display.hidden = false;
  ow07AnswerArea.hidden = true;

  let index = 0;

  function showNext() {
    if (
      currentScreen !== "ow-challenge-7" ||
      token !== ow07RunToken
    ) {
      return;
    }

    if (index === ow07Sequence.length) {
      ow07BeginSorting();
      return;
    }

    ow07Counter.textContent =
      `${String(index + 1).padStart(2, "0")} / ${ow07Sequence.length}`;

    changeMessage(
      ow07Instruction,
      ow07Sequence[index]
    );

    index++;

    ow07Timer = setTimeout(
      showNext,
      OW07_INSTRUCTION_MS
    );
  }

  showNext();
}


// ==========================================
// CARD 07 — BEGIN SORTING
// ==========================================

function ow07BeginSorting() {
  ow07Ready = true;

  ow07Display.hidden = true;
  ow07AnswerArea.hidden = false;

  ow07PhaseLabel.textContent = "";
  ow07Counter.textContent = "";

  ow07BankOrder = ow07Shuffle(ow07Sequence);

  ow07Feedback.textContent = "";
  ow07Feedback.classList.remove("is-error");

  ow07RenderSort();
}


// ==========================================
// CARD 07 — PLACE AN INSTRUCTION
// ==========================================

function ow07Place(item, index) {

  if (
    currentScreen !== "ow-challenge-7" ||
    !ow07Ready ||
    ow07Finished
  ) {
    return;
  }

  if (!ow07Sequence.includes(item)) return;
  if (index < 0 || index >= OW07_MEMORY_LENGTH) return;

  // Correct boxes cannot be changed.

  if (ow07Locked[index]) return;

  const previousIndex = ow07Placed.indexOf(item);

  // Don't move an instruction from a confirmed box.

  if (
    previousIndex >= 0 &&
    ow07Locked[previousIndex]
  ) {
    return;
  }

  const displaced = ow07Placed[index];

  ow07Placed[index] = item;

  // Swap instructions when necessary.

  if (previousIndex >= 0 && previousIndex !== index) {
    ow07Placed[previousIndex] = displaced;
  }

  ow07Selected = null;

  // Clear the previous correctness count.
  // The next CHECK ORDER will calculate it again.

  ow07Feedback.textContent = "";
  ow07Feedback.classList.remove("is-error");

  ow07RenderSort();

}


// ==========================================
// CARD 07 — RENDER SORTING BOARD
// ==========================================

function ow07RenderSort() {
  ow07Slots.replaceChildren();
  ow07Bank.replaceChildren();

  // Five numbered slots.

  ow07Placed.forEach((item, index) => {
    const slot = document.createElement("button");

    slot.type = "button";
    slot.className = "ow07-slot";
    slot.dataset.slot = String(index);

    // Confirmed correct boxes show a subtle yellow outline
    // and tick using the is-correct CSS class.

    slot.classList.toggle("is-correct", ow07Locked[index]);

    slot.setAttribute(
      "aria-label",
      `Position ${index + 1}: ${item || "empty"}${ow07Locked[index] ? ", correct" : ""}`
    );

    if (ow07Locked[index]) {
      slot.setAttribute("aria-disabled", "true");
    }

    const number = document.createElement("span");
    number.className = "ow07-slot-number";
    number.textContent = `0${index + 1}`;

    const label = document.createElement("span");
    label.textContent = item || "DROP HERE";

    slot.append(number, label);

    // Correct boxes cannot be edited or cleared.

    slot.addEventListener("click", () => {
      if (ow07Locked[index]) return;

      if (ow07Selected !== null) {
        ow07Place(ow07Selected, index);
      } else if (item !== null) {
        ow07Placed[index] = null;
        ow07RenderSort();
      }
    });

    slot.addEventListener("dragover", event => {
      if (ow07Locked[index]) return;
      event.preventDefault();
    });

    slot.addEventListener("drop", event => {
      if (ow07Locked[index]) return;
      event.preventDefault();

      ow07Place(
        event.dataTransfer.getData("text/plain"),
        index
      );
    });

    // Only incorrect/unconfirmed slots can be dragged.

    if (item !== null && !ow07Locked[index]) {
      slot.draggable = true;

      slot.addEventListener("dragstart", event => {
        event.dataTransfer.setData("text/plain", item);
        event.dataTransfer.effectAllowed = "move";
      });
    }

    ow07Slots.appendChild(slot);
  });

  // Shuffled instructions not already placed.

  ow07BankOrder
    .filter(item => !ow07Placed.includes(item))
    .forEach(item => {
      const tile = document.createElement("button");

      tile.type = "button";
      tile.className = "ow07-tile";
      tile.textContent = item;
      tile.draggable = true;

      tile.setAttribute(
        "aria-pressed",
        String(ow07Selected === item)
      );

      tile.classList.toggle(
        "is-selected",
        ow07Selected === item
      );

      tile.addEventListener("dragstart", event => {
        event.dataTransfer.setData("text/plain", item);
        event.dataTransfer.effectAllowed = "move";
      });

      tile.addEventListener("click", () => {
        ow07Selected =
          ow07Selected === item ? null : item;

        ow07RenderSort();
      });

      ow07Bank.appendChild(tile);
    });

  // Enable CHECK ORDER only when all slots are filled.

  ow07CheckBtn.disabled =
    ow07Placed.some(item => item === null);
}


// ==========================================
// CARD 07 — RETURN TO INSTRUCTION BANK
// ==========================================

ow07Bank.addEventListener("dragover", event => {
  event.preventDefault();
});

ow07Bank.addEventListener("drop", event => {
  event.preventDefault();

  if (!ow07Ready || ow07Finished) return;

  const dragged =
    event.dataTransfer.getData("text/plain");

  const index = ow07Placed.indexOf(dragged);

  if (index === -1 || ow07Locked[index]) return;

  ow07Placed[index] = null;
  ow07Selected = null;

  ow07RenderSort();
});


// ==========================================
// CARD 07 — CHECK ORDER
// ==========================================

ow07CheckBtn.addEventListener("click", () => {
  if (
    currentScreen !== "ow-challenge-7" ||
    !ow07Ready ||
    ow07Finished
  ) {
    return;
  }

  if (ow07Placed.some(item => item === null)) return;

  const correct = ow07Sequence
    .slice(0, OW07_MEMORY_LENGTH)
    .every((item, index) => {
      return ow07Placed[index] === item;
    });

  // Incorrect sequence: identify every correct box.

  if (!correct) {
    ow07WrongAnswers++;

    gameData.overwhelm.wrongAnswers = ow07WrongAnswers;

    // Lock each correctly placed instruction.

    ow07Placed.forEach((item, index) => {
      if (item === ow07Sequence[index]) {
        ow07Locked[index] = true;
      }
    });

    const correctCount = ow07Locked.filter(Boolean).length;

    // Show only the correctness count.

    ow07Feedback.classList.remove("is-error");
    ow07Feedback.textContent = `${correctCount} / 5 CORRECT`;

    // Find the first remaining incorrect box.

    const firstWrongIndex = ow07Locked.findIndex(
      locked => !locked
    );

    // Hints correspond to positions 01–05.

    const hints = [
      "Before anything else, you need to stop.",
      "After stopping, look to one side.",
      "After looking to one side, it's time to move forward.",
      "Once you've walked forward, keep to one side.",
      "Finally, find your way out."
    ];

    // Display one hint for the first incorrect position.
    // Once fixed, the next check targets the next incorrect box.

    ow07Hint.textContent = firstWrongIndex === -1
      ? ""
      : `HINT — ${hints[firstWrongIndex]}`;

    ow07RenderSort();

    saveData();
    return;
  }

  // Correct sequence: reveal animated success.

  ow07Finished = true;
  ow07Ready = false;
document.getElementById("ow-challenge-7")
  .classList.add("ow07-completed");
  gameData.overwhelm.wrongAnswers =
    ow07WrongAnswers;

  ow07CheckBtn.disabled = true;

  ow07Feedback.textContent = "";
  ow07Feedback.classList.remove("is-error");
  ow07Hint.textContent = "";

  ow07AnswerArea.hidden = true;
  ow07Success.hidden = false;

  // Display the personalized result and assessment
  // directly below the animated tick.

  const copy = ow07WrongAnswers === 0
    ? "Twelve instructions. Five in order. That was a lot to remember, but you actually kept up."
    : "Twelve instructions, a few wrong turns, and a little mismatch. But you managed to get there eventually.";

  const assessment = ow07WrongAnswers === 0
    ? "Good memory. We'll be less predictable next time."
    : "A little more thinking than expected, wasn't it? At least you got there.";

  document.getElementById("ow07-result-copy")
    .textContent = copy;

  document.getElementById("ow07-result-assessment")
    .textContent = assessment;

  gameData.overwhelm.completed = true;

  if (!gameData.completedStages.includes("overwhelm")) {
    gameData.completedStages.push("overwhelm");
  }

  saveData();

  // Restart the yellow tick animation.

  ow07Success.classList.remove("is-visible");

  void ow07Success.offsetWidth;

  ow07Success.classList.add("is-visible");

  // Reveal CONTINUE after the animation.

  const token = ++ow07RunToken;

  ow07Timer = setTimeout(() => {
    if (
      currentScreen !== "ow-challenge-7" ||
      token !== ow07RunToken
    ) {
      return;
    }

    ow07Continue.hidden = false;
    ow07Continue.disabled = false;
  }, 2000);
});


// ==========================================
// CARD 07 — CONTINUE TO PRESSURE
// ==========================================

ow07Continue.addEventListener("click", () => {
  if (
    currentScreen !== "ow-challenge-7" ||
    !ow07Finished
  ) {
    return;
  }

  navigate("pressure-selection");
});
