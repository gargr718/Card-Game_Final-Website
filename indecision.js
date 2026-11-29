
/* ==========================================
   YOU HAVE NO CHOICE
   INDECISION — CARDS 02 & 03
========================================== */

// ==========================================
// HTML ELEMENTS
// ==========================================

const selectionAdvice =
  document.getElementById("selection-advice");

const advice2 = document.getElementById("advice-2");
const advice3 = document.getElementById("advice-3");

const changeBtn = document.getElementById("change-btn");
const confirmBtn = document.getElementById("confirm-btn");

const secondThoughts =
  document.getElementById("second-thoughts");

const secondThoughtsCopy =
  document.getElementById("second-thoughts-copy");


// ==========================================
// INDECISION GAME STATE
// ==========================================

let selectedCard = null;

let selectionTimer = null;
let challengeTimer = null;

let selectionStart = 0;
let challengeStart = 0;

let selectionIndex = 0;
let selectionHover = null;

let card02Index = 0;
let card02Hover = null;
let card02HoverCount = 0;

let firstChoice = null;
let currentChoice = null;

let changes = 0;
let sameChoiceClicks = 0;

let optionCommentIndex = {
  certain: 0,
  unknown: 0
};

let whiteMessageIndex = 0;


// ==========================================
// COMPLETE INDECISION
// ==========================================

function completeIndecision() {

  if (!gameData.completedStages.includes("indecision")) {
    gameData.completedStages.push("indecision");
  }

}


// ==========================================
// PERSONALIZED RESULT
// ==========================================

function setReaction(title, copy, assessment) {

  document.getElementById("reaction-title")
    .textContent = title;

  document.getElementById("reaction-copy")
    .textContent = copy;

  document.getElementById("reaction-assessment")
    .textContent = assessment;

  navigate("reaction");

}


// ==========================================
// INDECISION — CARD SELECTION
// ==========================================

const selectionMessages = {

  default: [
    "We'd go with Card 02. Probably.",
    "Actually, Card 03 seems more interesting.",
    "No, wait. Card 02 is the sensible choice.",
    "Unless sensible isn't really your thing.",
    "Card 03 might be worth the risk.",
    "Why are you taking our advice anyway?",
    "We're leaning toward 02 again.",
    "You know what? We take it all back.",
    "Still deciding? That's almost impressive.",
    "Fine. Choose one. We'll question it later."
  ],

  "2": [
    "Card 02? We'd reconsider Card 03.",
    "Have you looked at Card 03? Just saying.",
    "Card 03 might be the better decision.",
    "Why are you so convinced about Card 02?",
    "We're not trying to influence you. Obviously.",
    "You can choose either. We'll question it anyways.",
    "Card 03 is right there. Don't ignore it."
  ],

  "3": [
    "Card 03? We'd reconsider Card 02.",
    "Have you looked at Card 02? Just saying.",
    "Card 02 might be the smarter choice.",
    "Are you sure Card 03 is what you want?",
    "We're not trying to influence you. Obviously.",
    "You can choose either. We'll question it anyways.",
    "Card 02 is right there. Don't ignore it."
  ]

};


// ==========================================
// SHOW CARD SELECTION ADVICE
// ==========================================

function showSelectionMessage() {

  const messages =
    selectionMessages[selectionHover || "default"];

  changeMessage(
    selectionAdvice,
    messages[selectionIndex % messages.length]
  );

  restartProgressBar("card-selection");

}


// ==========================================
// START CARD SELECTION ADVICE
// ==========================================

function startSelectionAdvice() {

  selectionStart = Date.now();

  selectionIndex = 0;
  selectionHover = null;

  showSelectionMessage();

  selectionTimer = setInterval(() => {

    if (currentScreen !== "card-selection") return;

    selectionIndex++;
    showSelectionMessage();

  }, 3500);

}


// ==========================================
// CARD SELECTION — HOVER AND CLICK
// ==========================================

document.querySelectorAll(".card-option")
  .forEach(button => {

    const number = button.dataset.card;

    function considerCard() {

      if (currentScreen !== "card-selection") return;
      if (selectionHover === number) return;

      selectionHover = number;
      selectionIndex = 0;

      showSelectionMessage();

    }

    function stopConsideringCard() {

      if (currentScreen !== "card-selection") return;
      if (selectionHover !== number) return;

      selectionHover = null;
      selectionIndex = 0;

      showSelectionMessage();

    }

    button.addEventListener("mouseenter", considerCard);
    button.addEventListener("focus", considerCard);

    button.addEventListener("mouseleave", stopConsideringCard);
    button.addEventListener("blur", stopConsideringCard);

    button.addEventListener("click", () => {

      if (currentScreen !== "card-selection") return;

      chooseCard(Number(number));

    });

  });


// ==========================================
// CHOOSE INDECISION CARD
// ==========================================

function chooseCard(number) {

  selectedCard = number;

  gameData.chosenCard = number;

  gameData.cardSelectionSeconds =
    elapsedSeconds(selectionStart);

  document.getElementById("ready-title")
    .textContent =
    `CARD ${String(number).padStart(2, "0")}`;

  document.getElementById("ready-subtitle")
    .textContent =
    number === 2
      ? "Don't Overthink It"
      : "Second Thoughts?";

  saveData();
  navigate("card-ready");

}


// ==========================================
// READ THE PHYSICAL CARD
// ==========================================

readyBtn.addEventListener("click", () => {

  if (selectedCard === 2) {

    navigate("challenge-2");

  } else if (selectedCard === 3) {

    navigate("challenge-3");

  }

});


// ==========================================
// CARD 02 — DON'T OVERTHINK IT
// ==========================================

const card02Messages = {

  default: [
    "Two buttons. Pick one.",
    "Actually, don't pick the yellow one.",
    "Unless you really want to. Your call.",
    "Gray seems safer. Or does it?",
    "Why are you listening to us?",
    "We're not trying to manipulate you. Obviously.",
    "The decision is yours. Supposedly.",
    "Still thinking? Neither are we."
  ],

  yellow: [
    "Yellow? We'd recommend gray instead.",
    "Have you considered gray? It's right there.",
    "Gray seems like the smarter decision.",
    "Why are you listening to us?",
    "We're not trying to manipulate you. Obviously.",
    "You can choose whatever you want. Apparently.",
    "Gray is beginning to look very appealing."
  ],

  gray: [
    "Gray? Yellow might be more interesting.",
    "Are you sure? We'd go with yellow.",
    "Yellow is looking like the better option.",
    "Why are you listening to us?",
    "We're not trying to manipulate you. Obviously.",
    "You can choose whatever you want. Apparently.",
    "That yellow button isn't going anywhere."
  ]

};


// ==========================================
// CARD 02 — ADVICE DISPLAY
// ==========================================

function showCard02Message() {

  const messages =
    card02Messages[card02Hover || "default"];

  changeMessage(
    advice2,
    messages[card02Index % messages.length]
  );

  restartProgressBar("challenge-2");

}


// ==========================================
// CARD 02 — START CHALLENGE
// ==========================================

function startCard02Advice() {

  challengeStart = Date.now();

  card02Index = 0;
  card02Hover = null;
  card02HoverCount = 0;

  gameData.adviceChangesSeen = 0;

  showCard02Message();

  challengeTimer = setInterval(() => {

    if (currentScreen !== "challenge-2") return;

    card02Index++;
    gameData.adviceChangesSeen++;

    showCard02Message();

  }, 3500);

}


// ==========================================
// CARD 02 — HOVER AND CHOOSE
// ==========================================

document.querySelectorAll("[data-choice]")
  .forEach(button => {

    const choice = button.dataset.choice;

    function considerChoice() {

      if (currentScreen !== "challenge-2") return;
      if (card02Hover === choice) return;

      card02Hover = choice;
      card02HoverCount++;
      card02Index = 0;

      showCard02Message();

    }

    function stopConsideringChoice() {

      if (currentScreen !== "challenge-2") return;
      if (card02Hover !== choice) return;

      card02Hover = null;
      card02Index = 0;

      showCard02Message();

    }

    button.addEventListener("mouseenter", considerChoice);
    button.addEventListener("focus", considerChoice);

    button.addEventListener("mouseleave", stopConsideringChoice);
    button.addEventListener("blur", stopConsideringChoice);

    button.addEventListener("click", () => {

      if (currentScreen !== "challenge-2") return;

      finishCard02(choice);

    });

  });


// ==========================================
// CARD 02 — DECISION RECORDED
// ==========================================

function finishCard02(choice) {

  const seconds = elapsedSeconds(challengeStart);

  gameData.finalChoice = choice;
  gameData.hesitationSeconds = seconds;

  gameData.choices = [{
    card: 2,
    choice: choice,
    seconds: seconds,
    adviceChanges: gameData.adviceChangesSeen,
    hoverCount: card02HoverCount
  }];

  completeIndecision();
  saveData();

  if (choice === "yellow") {

    setReaction(
      "SO YOU WENT WITH YELLOW.",

      "We advised against it. Then encouraged it. " +
      "Then changed our minds. But sure, tell yourself " +
      "that was entirely your decision.",

      "You followed your instincts. Or at least " +
      "that's what we'd like you to believe."
    );

  } else {

    setReaction(
      "HOW VERY CAUTIOUS.",

      "You chose the safe option. We changed our advice " +
      "several times, and you still managed to convince " +
      "yourself this was the sensible choice.",

      "A remarkable amount of confidence in a questionable decision."
    );

  }

}


// ==========================================
// CARD 03 — SECOND THOUGHTS?
// ==========================================

const optionLabels = {
  certain: "I'M SURE. PROBABLY.",
  unknown: "I HAVE NO IDEA. BUT LET'S PRETEND."
};

const optionMessages = {

  certain: [
    "You're sure? Really?",
    "Still going with this one?",
    "You seem very confident. Interesting.",
    "Are you sure, or just pretending?",
    "Back to this one again? Okay then.",
    "You really want this one, right?"
  ],

  unknown: [
    "No idea? Well, that's a great start.",
    "So you're just guessing now?",
    "You have no idea, but you're going with it?",
    "At least you're being honest.",
    "Back to guessing again? Fair enough.",
    "You don't know what you're doing, do you?"
  ]

};

const repeatedClickMessages = [
  "You already picked that one.",
  "Clicking it again won't change anything.",
  "Still the same choice. Just checking.",
  "Are you trying to convince yourself?",
  "You seem to need a lot of reassurance.",
  "Yes. Still the same answer."
];


// ==========================================
// CARD 03 — WHITE COMMENTARY
// ==========================================

const whiteMessages = [
  "Better? Or was the first one actually better?",
  "Back where you started. Interesting.",
  "At this point, even we're losing track.",
  "Sure this time? That's what you said last time.",
  "Another change. We're sensing a pattern.",
  "You seem very committed to not committing."
];


// ==========================================
// CARD 03 — RESET
// ==========================================

function resetCard03() {

  challengeStart = Date.now();

  firstChoice = null;
  currentChoice = null;

  changes = 0;
  sameChoiceClicks = 0;
  whiteMessageIndex = 0;

  optionCommentIndex = {
    certain: 0,
    unknown: 0
  };

  secondThoughts.hidden = true;

  document.querySelectorAll("[data-option]")
    .forEach(button => {

      button.classList.remove("selected");

      button.setAttribute("aria-pressed", "false");

    });

  changeMessage(
    advice3,
    "Pick one. Trust your instincts."
  );

}


// ==========================================
// CARD 03 — UPDATE SELECTED BUTTON
// ==========================================

function updateCard03Selection() {

  document.querySelectorAll("[data-option]")
    .forEach(button => {

      const isSelected =
        button.dataset.option === currentChoice;

      button.classList.toggle(
        "selected",
        isSelected
      );

      button.setAttribute(
        "aria-pressed",
        String(isSelected)
      );

    });

}


// ==========================================
// CARD 03 — OPTION COMMENTARY
// ==========================================

function showOptionComment(choice) {

  const messages = optionMessages[choice];

  const index =
    optionCommentIndex[choice] % messages.length;

  changeMessage(advice3, messages[index]);

  optionCommentIndex[choice]++;

}


// ==========================================
// CARD 03 — WHITE MESSAGE
// ==========================================

function showNextWhiteMessage() {

  const index =
    whiteMessageIndex % whiteMessages.length;

  changeMessage(
    secondThoughtsCopy,
    whiteMessages[index]
  );

  whiteMessageIndex++;

}


// ==========================================
// CARD 03 — SELECT AN OPTION
// ==========================================

document.querySelectorAll("[data-option]")
  .forEach(button => {

    button.addEventListener("click", () => {

      if (currentScreen !== "challenge-3") return;

      const choice = button.dataset.option;

      if (firstChoice === null) {

        firstChoice = choice;
        currentChoice = choice;

        showOptionComment(choice);

        secondThoughts.hidden = false;

        secondThoughtsCopy.textContent =
          "That felt right, didn't it? Still sure?";

      } else if (choice !== currentChoice) {

        changeCard03Choice();

      } else {

        const message =
          repeatedClickMessages[
            sameChoiceClicks % repeatedClickMessages.length
          ];

        sameChoiceClicks++;

        changeMessage(advice3, message);

      }

      updateCard03Selection();

    });

  });


// ==========================================
// CARD 03 — CHANGE MY MIND
// ==========================================

function changeCard03Choice() {

  if (currentScreen !== "challenge-3") return;

  if (currentChoice === null) return;

  currentChoice =
    currentChoice === "certain"
      ? "unknown"
      : "certain";

  changes++;

  showOptionComment(currentChoice);
  showNextWhiteMessage();
  updateCard03Selection();

  if (document.activeElement === changeBtn) {
    changeBtn.blur();
  }

}

changeBtn.addEventListener(
  "click",
  changeCard03Choice
);


// ==========================================
// CARD 03 — CONFIRM CHOICE
// ==========================================

confirmBtn.addEventListener("click", () => {

  if (currentScreen !== "challenge-3") return;

  if (currentChoice === null) return;

  finishCard03();

});


// ==========================================
// CARD 03 — DECISION RECORDED
// ==========================================

function finishCard03() {

  const seconds = elapsedSeconds(challengeStart);

  gameData.firstChoice = firstChoice;
  gameData.finalChoice = currentChoice;
  gameData.decisionChanges = changes;
  gameData.hesitationSeconds = seconds;

  gameData.choices = [{
    card: 3,
    firstChoice: firstChoice,
    finalChoice: currentChoice,
    changes: changes,
    repeatedClicks: sameChoiceClicks,
    seconds: seconds
  }];

  completeIndecision();
  saveData();

  if (changes === 0) {

    setReaction(
      "IMPRESSIVELY CERTAIN.",

      "One choice. No reconsideration. " +
      "Either your instincts are exceptional, " +
      "or you've simply mastered the art " +
      "of refusing to question yourself.",

      "Zero second thoughts. We're almost disappointed."
    );

  } else {

    setReaction(
      "FINALLY MADE UP YOUR MIND?",

      "You started somewhere, reconsidered everything, " +
      "and eventually arrived at an answer. " +
      "Whether it's actually your final answer " +
      "remains an open question.",

      `You changed your mind ${changes} ` +
      `${changes === 1 ? "time" : "times"}. ` +
      "We're beginning to see why this took so long."
    );

  }

}


// ==========================================
// INDECISION → IMPATIENCE
// ==========================================

continueBtn.addEventListener("click", () => {

  navigate("impatience-selection");

});
