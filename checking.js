
/* ==========================================
   YOU HAVE NO CHOICE
   CHECKING IN — CARD 10
========================================== */


/* ==========================================
   FIVE MOODS AND RESPONSES
========================================== */


const checkMoods = [
  {
    level: 1,
    emoji: "😩",
    image: "mood-icons/01_absolutely_done.png",
    name: "ABSOLUTELY DONE",
    response:
      "We'd apologize, but we're not quite finished."
  },

  {
    level: 2,
    emoji: "😤",
    image: "mood-icons/02_frustrated.png",
    name: "FRUSTRATED",
    response:
      "There it is. We were wondering when you'd finally feel it."
  },

  {
    level: 3,
    emoji: "😐",
    image: "mood-icons/03_questioning_things.png",
    name: "QUESTIONING THINGS",
    response:
      "Questioning everything? Good. You probably should."
  },

  {
    level: 4,
    emoji: "🙂",
    image: "mood-icons/04_fine_i_guess.png",
    name: "FINE, I GUESS",
    response:
      "Still smiling? In that case, we clearly haven't tried hard enough."
  },

  {
    level: 5,
    emoji: "😄",
    image: "mood-icons/05_thriving.png",
    name: "THRIVING",
    response:
      "Wow. You're actually having a good time? We didn't expect that."
  }
];


/* ==========================================
   HTML ELEMENTS
========================================== */

const checkReadyBtn =
  document.getElementById("check-ready-btn");

const checkSlider =
  document.getElementById("check-slider");

const checkEmoji =
  document.getElementById("check-emoji");

const checkMoodName =
  document.getElementById("check-mood-name");

const checkResponse =
  document.getElementById("check-response");

const checkConfirm =
  document.getElementById("check-confirm");

const checkContinue =
  document.getElementById("check-continue");

const checkEmojiRain =
  document.getElementById("check-emoji-rain");


/* ==========================================
   GAME DATA
========================================== */

gameData.checking = {
  moodLevel: 3,
  moodName: "QUESTIONING THINGS",
  moodEmoji: "😐",
  completed: false
};


/* ==========================================
   INTERNAL STATE
========================================== */

let checkConfirmed = false;

let checkSelectedMood = checkMoods[2];

let checkRevealTimer = null;
let checkCleanupTimer = null;


/* ==========================================
   UPDATE MOOD DISPLAY
========================================== */

function checkUpdateMood() {

  if (checkConfirmed) {
    return;
  }

  const level = Number(checkSlider.value);

  const mood = checkMoods[level - 1];

  if (!mood) {
    return;
  }

  checkSelectedMood = mood;

  // Update emoji.

  
checkEmoji.src = mood.image;
checkEmoji.alt = `${mood.name} mood`;


  // Update mood label.

  checkMoodName.textContent = mood.name;

  // Update sarcastic response.

  checkResponse.textContent = mood.response;

  // Update slider's yellow fill.

  const progress = ((level - 1) / 4) * 100;

  checkSlider.style.background =
    `linear-gradient(
      to right,
      var(--yellow) ${progress}%,
      #72736d ${progress}%
    )`;

  // Accessibility.

  checkSlider.setAttribute(
    "aria-valuetext",
    `${level} out of 5: ${mood.name}`
  );

  // Small visual change.

  checkEmoji.classList.remove("is-changing");

  void checkEmoji.offsetWidth;

  checkEmoji.classList.add("is-changing");

}


/* ==========================================
   RESET MOOD INTERACTION
========================================== */

function checkStartMood() {

  // Clear any previous animation timers.

  clearTimeout(checkRevealTimer);
  clearTimeout(checkCleanupTimer);

  checkConfirmed = false;

  // Start from the middle.

  checkSlider.value = "3";
  checkSlider.disabled = false;

  // Reset buttons.

  checkConfirm.hidden = false;
  checkConfirm.disabled = false;

  checkContinue.hidden = true;
  checkContinue.classList.remove("is-visible");

  // Remove old floating emojis.

  checkEmojiRain.replaceChildren();

  // Show the starting mood.

  checkUpdateMood();

  // Clear completion for a new attempt.

  gameData.checking.completed = false;

}


/* ==========================================
   READ CARD → MOOD SLIDER
========================================== */

checkReadyBtn.addEventListener("click", () => {

  if (currentScreen !== "checking-preview") {
    return;
  }

  // Reset the interaction first.

  checkStartMood();

  // Show the actual Checking In game.

  navigate("checking-mood");

});


/* ==========================================
   SLIDER INTERACTION
========================================== */

checkSlider.addEventListener(
  "input",
  checkUpdateMood
);

checkSlider.addEventListener(
  "change",
  checkUpdateMood
);


/* ==========================================
   FLOATING EMOJI ANIMATION
========================================== */

function checkLaunchEmojis(imagePath) {

  // Remove any previous reactions.

  checkEmojiRain.replaceChildren();

  const emojiCount = 24;

  // Add multiple copies of the chosen emoji.

  for (let i = 0; i < emojiCount; i++) {

  
const floating =
  document.createElement("img");

floating.className = "check-floating-emoji";

floating.src = imagePath;
floating.alt = "";
floating.draggable = false;


    // Random horizontal starting position.

    
// Spread emojis evenly across the screen.


// Evenly distribute emojis across a centered area.

const columns = 12;
const column = i % columns;

const spreadWidth = 80;
const start = (100 - spreadWidth) / 2;

const left =
  start + ((column + 0.5) / columns) * spreadWidth;


    // Slightly different sizes.

    const size =
      25 + Math.random() * 25;

    // Slightly different animation lengths.

    const duration =
      2.4 + Math.random() * 0.7;

    // Stagger the reactions.

    const delay =
      Math.random() * 0.55;

    // Slight sideways movement.

    floating.style.left =
      `${left}%`;

    floating.style.setProperty(
      "--emoji-size",
      `${size}px`
    );

    floating.style.setProperty(
      "--float-duration",
      `${duration}s`
    );

    floating.style.setProperty(
      "--float-delay",
      `${delay}s`
    );

    // Add emoji to the screen.

    checkEmojiRain.appendChild(floating);

  }

  // Remove emojis after the animation.

  clearTimeout(checkCleanupTimer);

  checkCleanupTimer = setTimeout(() => {
    checkEmojiRain.replaceChildren();
  }, 3800);

}


/* ==========================================
   CONFIRM SELECTED MOOD
========================================== */

checkConfirm.addEventListener("click", () => {

  if (currentScreen !== "checking-mood") {
    return;
  }

  if (checkConfirmed) {
    return;
  }

  checkConfirmed = true;

  const mood = checkSelectedMood;

  // Save selected mood.

  gameData.checking.moodLevel =
    mood.level;

  gameData.checking.moodName =
    mood.name;

  gameData.checking.moodEmoji =
    mood.emoji;

  gameData.checking.completed = true;

  if (!gameData.completedStages.includes("checking")) {
    gameData.completedStages.push("checking");
  }

  saveData();

  // Lock the slider after confirmation.

  checkSlider.disabled = true;

  // Hide the confirm button.

  checkConfirm.hidden = true;

  // Launch floating emojis.

checkLaunchEmojis(mood.image);
  // Reveal CONTINUE shortly afterward.

  clearTimeout(checkRevealTimer);

  
checkRevealTimer = setTimeout(() => {

  if (currentScreen === "checking-mood") {
    checkContinue.hidden = false;
    checkContinue.classList.add("is-visible");
  }

}, 1500);


});



/* ==========================================
   CHECKING IN → FINAL CLASSIFICATION
========================================== */

checkContinue.addEventListener("click", () => {

  if (currentScreen !== "checking-mood") {
    return;
  }

  if (!checkConfirmed) {
    return;
  }

  // Save the confirmed mood.

  saveData();

  // Start the final evaluation.

  endStart();

});


/* ==========================================
   INITIALIZE DEFAULT DISPLAY
========================================== */

checkUpdateMood();
