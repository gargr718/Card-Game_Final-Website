
/* ==========================================
   YOU HAVE NO CHOICE
   SCORE ANALYSIS + END OF GAME
========================================== */


/* ==========================================
   GENERATE SCORE ANALYSIS
========================================== */

function endOpenReport() {

  const result = endCalculateResult();

  const imp = gameData.impatience || {};
  const ow = gameData.overwhelm || {};
  const pr = gameData.pressure || {};
  const mood = gameData.checking || {};


  /* ========================================
     SCORE AND CLASSIFICATION
  ======================================== */

  endEl("end-report-score").textContent =
    `${result.obedienceScore}/100`;

  endEl("end-report-class").textContent =
    result.classification;


  /* ========================================
     INDECISION
  ======================================== */

  const chosenCard =
    Number(gameData.chosenCard);

  const changes =
    endCount(gameData.decisionChanges, 999);

  let indecisionText =
    "No decision data recorded";

  if (changes > 0) {

    // Use words for one through five changes.

    const changeWords = {
      1: "once",
      2: "twice",
      3: "three times",
      4: "four times",
      5: "five times"
    };

    const changeLabel =
      changeWords[changes] || `${changes} times`;

    indecisionText =
      `Changed their mind ${changeLabel}`;

  } else if (chosenCard === 2 || chosenCard === 3) {

    indecisionText =
      "Stuck with the selected choice";

  }

  endEl("end-report-indecision").textContent =
    indecisionText;


  /* ========================================
     IMPATIENCE
  ======================================== */

  const early =
    endCount(imp.earlyClicks, 999);

  const interrupted =
    endCount(imp.interruptedHolds, 999);

  const missed =
    endCount(imp.missedWindows, 999);

  let impatienceText =
    "No timing data recorded";

  if (early > 0) {

    impatienceText =
      `${early} early click` +
      `${early === 1 ? "" : "s"}`;

  } else if (interrupted > 0) {

    impatienceText =
      `${interrupted} interrupted hold` +
      `${interrupted === 1 ? "" : "s"}`;

  } else if (missed > 0) {

    impatienceText =
      `${missed} missed window` +
      `${missed === 1 ? "" : "s"}`;

  } else if (imp.completed) {

    impatienceText =
      "Completed without unnecessary interruptions";

  }

  endEl("end-report-impatience").textContent =
    impatienceText;


  /* ========================================
     OVERWHELM
  ======================================== */

  const overwhelmErrors =
    endCount(ow.wrongClicks, 999) +
    endCount(ow.wrongAnswers, 999) +
    endCount(ow.failures, 999) +
    endCount(ow.retries, 999);

  let overwhelmText =
    "No setback data recorded";

  if (overwhelmErrors > 0) {

    overwhelmText =
      `${overwhelmErrors} recorded setback` +
      `${overwhelmErrors === 1 ? "" : "s"}`;

  } else if (ow.completed) {

    overwhelmText =
      "Challenge completed successfully";

  }

  endEl("end-report-overwhelm").textContent =
    overwhelmText;


  /* ========================================
     PRESSURE
  ======================================== */

  const pressureAttempts =
    endCount(pr.mistakes, 999) +
    endCount(pr.retries, 999);

  let pressureText =
    "No attempt data recorded";

  if (pressureAttempts > 0) {

    pressureText =
      `Took ${pressureAttempts} extra attempt` +
      `${pressureAttempts === 1 ? "" : "s"}`;

  } else if (pr.completed) {

    pressureText =
      "Held your ground and moved ahead";

  }

  endEl("end-report-pressure").textContent =
    pressureText;


  /* ========================================
     CHECKING IN — CUSTOM MOOD IMAGES
  ======================================== */

  const moodImage =
    endEl("end-report-mood-image");

  const moodText =
    endEl("end-report-mood");

  // Exact custom images used in checking.js.

  const moodImages = {
    1: "mood-icons/01_absolutely_done.png",
    2: "mood-icons/02_frustrated.png",
    3: "mood-icons/03_questioning_things.png",
    4: "mood-icons/04_fine_i_guess.png",
    5: "mood-icons/05_thriving.png"
  };

  if (mood.completed) {

    const level =
      Number(mood.moodLevel);

    const name =
      mood.moodName || "Recorded";

    // Display the selected mood name.

    moodText.textContent = name;

    // Use the matching PNG instead of an emoji.

    if (moodImages[level]) {

      moodImage.src =
        moodImages[level];

      moodImage.alt = "";

      moodImage.hidden = false;

    } else {

      moodImage.hidden = true;

    }

  } else {

    moodText.textContent =
      "Not recorded";

    moodImage.hidden = true;

  }


 
/* ========================================
   FINAL INTERACTION RESPONSE
======================================== */

if (result.classification === "COMPLIANT") {

  // Count the boxes selected in Card 11.

  const checked =
    Array.isArray(result.compliantAnswers)
      ? result.compliantAnswers.length
      : 0;

  const compliantResponses = [

    // 0 boxes
    "Not a single one? Maybe you should pay closer attention next time.",

    // 1 box
    "Just one? You're being pretty selective with your involvement.",

    // 2 boxes
    "Two statements. Cooperative, but only on your terms.",

    // 3 boxes
    "Three statements. At least you're self-aware.",

    // 4 boxes
    "Four out of five. Almost completely convinced, aren't you?",

    // 5 boxes
    "Every single box? You really did take this seriously."

  ];

  endEl("end-report-response").textContent =
    compliantResponses[Math.min(checked, 5)];

} else {

  // Read all three answers from Card 12.

  const answers =
    Array.isArray(result.defiantAnswers)
      ? result.defiantAnswers
      : [];

  // Count how many times the player selected AGREE.

  const agreeCount =
    answers.filter(answer => answer === "AGREE").length;

  const defiantResponses = [

    // 0 AGREE / 3 DISAGREE
    "Three disagreements? Well, there's a reason we classified you as defiant.",

    // 1 AGREE / 2 DISAGREE
    "One agreement. So you do agree with us sometimes.",

    // 2 AGREE / 1 DISAGREE
    "Two agreements? You're getting surprisingly cooperative.",

    // 3 AGREE / 0 DISAGREE
    "Three agreements? That's pretty ironic for someone classified as defiant."

  ];

  endEl("end-report-response").textContent =
    answers.length === 3
      ? defiantResponses[agreeCount]
      : "No final response recorded.";

}


/* ========================================
   OUR FINAL ASSESSMENT
======================================== */

if (result.classification === "COMPLIANT") {

  endEl("end-report-assessment").textContent =
    "You actually made it through. " +
    "We knew you'd follow along.";

} else {

  endEl("end-report-assessment").textContent =
    "You already knew you'd end up here, " +
    "which is why you just did it your way.";

}



  /* ========================================
     SAVE COMPLETION
  ======================================== */

  if (!gameData.completedStages.includes("ending")) {

    gameData.completedStages.push("ending");

  }

  saveData();

  navigate("obedience-report");

}


/* ==========================================
   REPORT → END OF GAME
========================================== */

endEl("end-report-next")
  .addEventListener("click", () => {

    if (currentScreen !== "obedience-report") {
      return;
    }

    const result = endCalculateResult();

    result.completed = true;

    saveData();

    navigate("game-complete");

    // Restart completion animation.

    const mark =
      endEl("end-complete-mark");

    mark.classList.remove(
      "end-finish-animate"
    );

    void mark.offsetWidth;

    mark.classList.add(
      "end-finish-animate"
    );

    // Optional vibration on supported devices.

    if (typeof navigator.vibrate === "function") {

      navigator.vibrate(70);

    }

  });


/* ==========================================
   PLAY AGAIN
========================================== */

endEl("end-play-again")
  .addEventListener("click", () => {

    try {

      sessionStorage.removeItem(
        "yhncGameData"
      );

    } catch (error) {

      // Continue even if storage is unavailable.

    }

    window.location.reload();

  });
