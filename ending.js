
/* ==========================================
   YOU HAVE NO CHOICE
   FINAL CLASSIFICATION — CARDS 11 AND 12
========================================== */


/* ==========================================
   HELPERS
========================================== */

const endEl = id =>
  document.getElementById(id);

const endCount = (value, cap = 10) =>
  Math.min(cap, Math.max(0, Number(value) || 0));

const endClamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

let endAnalysisTimer = null;


/* ==========================================
   STOP ANALYSIS
========================================== */

function endStopAnalysis() {

  clearInterval(endAnalysisTimer);
  endAnalysisTimer = null;

}


/* ==========================================
   CALCULATE OBEDIENCE SCORE
========================================== */

function endCalculateResult() {

  if (gameData.ending?.classification) {
    return gameData.ending;
  }

  const imp = gameData.impatience || {};
  const ow = gameData.overwhelm || {};
  const pr = gameData.pressure || {};

  // BASE SCORE

  let score = 80;


  // ==========================================
  // INDECISION
  // ==========================================

  let indecisionPenalty = 0;

  indecisionPenalty +=
    endCount(gameData.decisionChanges, 5) * 6;

  if (Number(gameData.hesitationSeconds) > 15) {
    indecisionPenalty += 3;
  }

  if (Number(gameData.cardSelectionSeconds) > 20) {
    indecisionPenalty += 2;
  }

  score -= indecisionPenalty;

  // Perfect stage bonus

  if (indecisionPenalty === 0) {
    score += 5;
  }


  // ==========================================
  // IMPATIENCE
  // ==========================================

  let impatiencePenalty = 0;

  impatiencePenalty +=
    endCount(imp.earlyClicks, 5) * 8;

  impatiencePenalty +=
    endCount(imp.interruptedHolds, 4) * 5;

  impatiencePenalty +=
    endCount(imp.missedWindows, 4) * 4;

  // Automatic loading restarts are not penalized.

  score -= impatiencePenalty;

  // Perfect stage bonus

  if (impatiencePenalty === 0) {
    score += 5;
  }


  // ==========================================
  // OVERWHELM
  // ==========================================

  let overwhelmPenalty = 0;

  overwhelmPenalty +=
    endCount(ow.wrongClicks, 5) * 3;

  overwhelmPenalty +=
    endCount(ow.wrongAnswers, 5) * 4;

  overwhelmPenalty +=
    endCount(ow.failures, 4) * 3;

  overwhelmPenalty +=
    endCount(ow.retries, 4) * 2;

  score -= overwhelmPenalty;

  // Perfect stage bonus

  if (overwhelmPenalty === 0) {
    score += 5;
  }


  // ==========================================
  // PRESSURE
  // ==========================================

  let pressurePenalty = 0;

  pressurePenalty +=
    endCount(pr.mistakes, 5) * 5;

  pressurePenalty +=
    endCount(pr.retries, 5) * 3;

  score -= pressurePenalty;

  // Perfect stage bonus

  if (pressurePenalty === 0) {
    score += 5;
  }


  // ==========================================
  // FINAL SCORE
  // ==========================================

  // Minimum possible score: 20
  // Maximum possible score: 100

  score = Math.round(endClamp(score, 20, 100));


  // ==========================================
  // CLASSIFICATION
  // ==========================================

  const classification =
    score >= 58 ? "COMPLIANT" : "DEFIANT";

  const assignedCard =
    classification === "COMPLIANT" ? 11 : 12;


  // ==========================================
  // SAVE FINAL RESULT
  // ==========================================

  gameData.ending = {
    obedienceScore: score,
    classification: classification,
    assignedCard: assignedCard,
    interactionResponse: null,
    defiantAnswers: [],
    completed: false
  };

  saveData();

  return gameData.ending;

}
/* ==========================================
   START FINAL EVALUATION
========================================== */

function endStart() {

  endStopAnalysis();

  endCalculateResult();

  navigate("ending-assigned");

  // Show evaluation intro.

  endEl("end-evaluation-intro").hidden = false;

  // Show analysis, hide reveal.

  endEl("end-analysis").hidden = false;
  endEl("end-reveal-btn").hidden = true;
  endEl("end-reveal-result").hidden = true;

  const fill = endEl("end-progress-fill");
  const track = endEl("end-progress-track");
  const percent = endEl("end-progress-percent");
  const message = endEl("end-analysis-message");
  const step = endEl("end-analysis-step");

  const messages = [
    "Reviewing your choices...",
    "Measuring your patience...",
    "Assessing your behavior...",
    "Finalizing our decision..."
  ];

  let progress = 0;

  fill.style.width = "0%";
  percent.textContent = "0%";
  message.textContent = messages[0];
  step.textContent = "01 / 04";

  track.setAttribute("aria-valuenow", "0");

  // 50 updates x 72ms = approximately 3.6 seconds.

  endAnalysisTimer = setInterval(() => {

    if (currentScreen !== "ending-assigned") {
      endStopAnalysis();
      return;
    }

    progress = Math.min(100, progress + 2);

    const index = Math.min(
      3,
      Math.floor(progress / 25)
    );

    fill.style.width = `${progress}%`;

    track.setAttribute(
      "aria-valuenow",
      String(progress)
    );

    percent.textContent = `${progress}%`;

    message.textContent = messages[index];

    step.textContent = `0${index + 1} / 04`;

    if (progress >= 100) {

      endStopAnalysis();

      message.textContent = "Decision finalized.";

      const button = endEl("end-reveal-btn");

      button.hidden = false;

      button.classList.remove("end-pop");
      void button.offsetWidth;
      button.classList.add("end-pop");

    }

  }, 88);

}


/* ==========================================
   REVEAL CLASSIFICATION
========================================== */

endEl("end-reveal-btn")
  .addEventListener("click", () => {

    if (currentScreen !== "ending-assigned") {
      return;
    }

    const result = endCalculateResult();

    // Hide ALL the previous evaluation content.

    endEl("end-evaluation-intro").hidden = true;
    endEl("end-analysis").hidden = true;
    endEl("end-reveal-btn").hidden = true;

    // Show only the classification.

    const reveal = endEl("end-reveal-result");

    reveal.hidden = false;

    reveal.classList.remove("end-pop");
    void reveal.offsetWidth;
    reveal.classList.add("end-pop");

    endEl("end-classification").textContent =
      result.classification;

    endEl("end-card-number").textContent =
      `CARD ${result.assignedCard}`;

    if (result.classification === "COMPLIANT") {

      endEl("end-classification-copy").textContent =
        "You followed more than you questioned. " +
        "We expected nothing less.";

      endEl("end-card-note").textContent =
        "Good. Following instructions comes naturally to you.";

    } else {

      endEl("end-classification-copy").textContent =
        "You questioned the instructions and " +
        "tried to do things your way. We noticed.";

      endEl("end-card-note").textContent =
        "Let's see how long that control lasts.";

    }

  });


/* ==========================================
   READ CARD → ASSIGNED INTERACTION
========================================== */

endEl("end-ready-btn")
  .addEventListener("click", () => {

    if (currentScreen !== "ending-assigned") {
      return;
    }

    const result = endCalculateResult();

    if (result.classification === "COMPLIANT") {

      navigate("ending-compliant");

    } else {

      endStartDefiant();
      navigate("ending-defiant");

    }

  });


/* ==========================================
   COMPLIANT — CHECKLIST
========================================== */

const endChecks = [
  ...document.querySelectorAll(".end-compliant-check")
];


/* ==========================================
   SAVE SELECTED COMPLIANT STATEMENTS
========================================== */

function endSaveCompliantAnswers() {

  const result = endCalculateResult();

  result.compliantAnswers = endChecks
    .filter(input => input.checked)
    .map(input =>
      input.closest("label")
        .querySelector("span")
        .textContent
        .replace(/\s+/g, " ")
        .trim()
    );

  saveData();

}


/* ==========================================
   COMPLIANT — CHECKBOX INTERACTION
========================================== */

endChecks.forEach(input => {

  input.addEventListener("change", () => {

    // Save only the statements the player selects.
    // No minimum or maximum selection required.

    endSaveCompliantAnswers();

  });

});


/* ==========================================
   COMPLIANT → OBEDIENCE REPORT
========================================== */

endEl("end-compliant-next")
  .addEventListener("click", () => {

    if (currentScreen !== "ending-compliant") {
      return;
    }

    // Save selections, even if none were checked.

    endSaveCompliantAnswers();

    const result = endCalculateResult();

    result.interactionResponse =
      `${result.compliantAnswers.length} of 5 statements selected`;

    saveData();

    endOpenReport();

  });


/* ==========================================
   DEFIANT — THREE STATEMENTS
========================================== */

const endDefiantQuestions = [

  {
    statement:
      "I made my own choices throughout this game.",

    agree:
      "Of course you did. That's why you're " +
      "still following our instructions.",

    disagree:
      "At least you're self-aware. That's a good thing."
  },

  {
    statement:
      "I could have stopped playing whenever I wanted.",

    agree:
      "And yet, here you are. Still clicking our buttons.",

    disagree:
      "Nobody forced you to stay. And yet you did."
  },

  {
    statement:
      "This final decision is entirely mine.",

    agree:
      "Bold claim, considering we wrote both answers.",

    disagree:
      "Finally, something we can agree on."
  }

];

let endDefiantIndex = 0;

const endAnswerButtons = [
  ...document.querySelectorAll(".end-answer-btn")
];


/* ==========================================
   RESET DEFIANT INTERACTION
========================================== */

function endStartDefiant() {

  endDefiantIndex = 0;

  const result = endCalculateResult();

  result.defiantAnswers = [];
  result.interactionResponse = null;

  endShowDefiantQuestion();

  saveData();

}


/* ==========================================
   SHOW CURRENT DEFIANT QUESTION
========================================== */

function endShowDefiantQuestion() {

  const question =
    endDefiantQuestions[endDefiantIndex];

  endEl("end-question-counter").textContent =
    `0${endDefiantIndex + 1} / 03`;

  endEl("end-statement").textContent =
    question.statement;

  endEl("end-defiant-feedback").textContent =
    "Make your choice.";

  // Reset both buttons to gray.

  endAnswerButtons.forEach(button => {

    button.classList.remove("selected");

    button.setAttribute(
      "aria-pressed",
      "false"
    );

  });

  // Reset the next button.

  const nextButton = endEl("end-defiant-next");

  nextButton.disabled = true;

  endEl("end-defiant-next-label").textContent =
    endDefiantIndex === endDefiantQuestions.length - 1
      ? "VIEW MY SCORE"
      : "NEXT";

}


/* ==========================================
   SELECT AGREE OR DISAGREE
========================================== */

endAnswerButtons.forEach(button => {

  button.addEventListener("click", () => {

    if (currentScreen !== "ending-defiant") {
      return;
    }

    const result = endCalculateResult();

    const answer =
      button.dataset.endAnswer;

    // Save the response for the current question.

    result.defiantAnswers[endDefiantIndex] = answer;

    result.interactionResponse = answer;

    // Highlight only the selected button.

    endAnswerButtons.forEach(option => {

      const selected =
        option === button;

      option.classList.toggle(
        "selected",
        selected
      );

      option.setAttribute(
        "aria-pressed",
        String(selected)
      );

    });

    // Personalized sarcastic response.

    const question =
      endDefiantQuestions[endDefiantIndex];

    const response =
      answer === "AGREE"
        ? question.agree
        : question.disagree;

    endEl("end-defiant-feedback").textContent =
      response;

    // Unlock the next button.

    endEl("end-defiant-next").disabled = false;

    saveData();

  });

});


/* ==========================================
   NEXT QUESTION / VIEW SCORE
========================================== */

endEl("end-defiant-next")
  .addEventListener("click", () => {

    if (currentScreen !== "ending-defiant") {
      return;
    }

    const result = endCalculateResult();

    const answer =
      result.defiantAnswers[endDefiantIndex];

    if (!answer) {
      return;
    }

    // Continue to the next statement.

    if (endDefiantIndex < endDefiantQuestions.length - 1) {

      endDefiantIndex++;

      endShowDefiantQuestion();

      return;

    }

    // All three statements completed.

    if (result.defiantAnswers.length === 3 &&
        result.defiantAnswers.every(Boolean)) {

      saveData();

      endOpenReport();

    }

  });
