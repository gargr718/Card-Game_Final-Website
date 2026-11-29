
/* ==========================================
   YOU HAVE NO CHOICE
   MAIN JAVASCRIPT
   Navigation + Shared Game Data
========================================== */

// ==========================================
// HTML ELEMENTS
// ==========================================

const screens = document.querySelectorAll(".screen");

const backBtn = document.getElementById("back-btn");
const startBtn = document.getElementById("start-btn");
const readyBtn = document.getElementById("ready-btn");
const continueBtn = document.getElementById("continue-btn");


// ==========================================
// SHARED GAME DATA
// ==========================================

const gameData = {
  chosenCard: null,
  cardSelectionSeconds: 0,
  firstChoice: null,
  finalChoice: null,
  decisionChanges: 0,
  hesitationSeconds: 0,
  adviceChangesSeen: 0,
  completedStages: [],
  choices: [],

  impatience: {
    chosenCard: null,
    earlyClicks: 0,
    missedWindows: 0,
    attempts: 0,
    reactionSeconds: null,
    loadingRestarts: 0,
    continueClicks: 0,
    interruptedHolds: 0,
    completed: false,
    totalSeconds: 0
  }
};


// ==========================================
// GENERAL GAME STATE
// ==========================================

let currentScreen = "home";
let history = [];


// ==========================================
// TIMER CLEANUP
// ==========================================

function clearTimers() {

  // Indecision timers
  clearInterval(selectionTimer);
  clearInterval(challengeTimer);

  selectionTimer = null;
  challengeTimer = null;

  // Impatience timers
  if (typeof clearImpatienceTimers === "function") {
    clearImpatienceTimers();
  }

  // Overwhelm — Card 06
  if (typeof ow06StopTimers === "function") {
    ow06StopTimers();
  }

  // Overwhelm — Card 07
  if (typeof ow07Timer !== "undefined") {
    clearTimeout(ow07Timer);
    ow07Timer = null;
  }

  // Pressure — Cards 08 and 09
  if (typeof prStopTimers === "function") {
    prStopTimers();
  }

}


// ==========================================
// SCREEN NAVIGATION
// ==========================================

function navigate(screenId, goingBack = false) {

  // Stop timers from the previous screen.
  clearTimers();

  // Record previous screen for BACK navigation.
  if (!goingBack && currentScreen !== screenId) {
    history.push(currentScreen);
  }

  // Hide all screens.
  screens.forEach(screen => {
    screen.classList.remove("active");
  });

  // Find destination.
  const nextScreen = document.getElementById(screenId);

  if (!nextScreen) {
    console.error("Screen not found:", screenId);
    return;
  }

  // Display destination.
  nextScreen.classList.add("active");
  currentScreen = screenId;

  // Update BACK button.
  backBtn.hidden =
    screenId === "home" || history.length === 0;

  // Homepage-specific styling.
  document.body.classList.toggle(
    "on-home",
    screenId === "home"
  );

  // Reset scroll position.
  window.scrollTo(0, 0);


  // ========================================
  // INDECISION
  // ========================================

  if (screenId === "card-selection") {
    startSelectionAdvice();
  }

  if (screenId === "challenge-2") {
    startCard02Advice();
  }

  if (screenId === "challenge-3") {
    resetCard03();
  }


  // ========================================
  // IMPATIENCE
  // ========================================

  if (screenId === "imp-challenge-4") {
    startImp04();
  }

  if (screenId === "imp-challenge-5") {
    startImp05();
  }


  // ========================================
  // OVERWHELM
  // ========================================

  if (screenId === "ow-challenge-6") {
    startOw06();
  }

  if (screenId === "ow-challenge-7") {
    startOw07();
  }


  // ========================================
  // PRESSURE
  // ========================================

  if (screenId === "pr-challenge-8") {
    startPr08();
  }

  if (screenId === "pr-challenge-9") {
    startPr09();
  }

}


// ==========================================
// BACK BUTTON
// ==========================================

function goBack() {

  if (history.length === 0) return;

  const previousScreen = history.pop();

  navigate(previousScreen, true);
}

backBtn.addEventListener("click", goBack);


// ==========================================
// SHARED MESSAGE ANIMATION
// ==========================================

function changeMessage(element, text) {

  element.textContent = text;

  element.classList.remove("message-change");

  // Restart the animation.
  void element.offsetWidth;

  element.classList.add("message-change");
}


// ==========================================
// ADVICE PROGRESS BAR
// ==========================================

function restartProgressBar(screenId) {

  const bar = document.querySelector(
    `#${screenId} .advice-progress-fill`
  );

  if (!bar) return;

  bar.classList.remove("running");

  // Restart the CSS animation.
  void bar.offsetWidth;

  bar.classList.add("running");
}


// ==========================================
// ELAPSED TIME
// ==========================================

function elapsedSeconds(start) {

  return Number(
    ((Date.now() - start) / 1000).toFixed(1)
  );
}


// ==========================================
// SAVE GAME DATA
// ==========================================

function saveData() {

  try {

    sessionStorage.setItem(
      "yhncGameData",
      JSON.stringify(gameData)
    );

  } catch (error) {

    // Gameplay continues even if storage is unavailable.

  }

}


// ==========================================
// HOMEPAGE — START GAME
// ==========================================

startBtn.addEventListener("click", () => {

  navigate("card-selection");

});


// ==========================================
// INITIAL WEBSITE STATE
// ==========================================

backBtn.hidden = true;

document.body.classList.add("on-home");
