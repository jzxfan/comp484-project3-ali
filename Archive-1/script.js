const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originTextElement = document.querySelector("#origin-text p");
let originText = originTextElement.textContent;
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#errors");
const scoreList = document.querySelector("#score-list");

// Paragraphs for random selection:
const paragraphs = [
    "The quick brown fox jumps over the lazy dog near the quiet river bank.",
    "Practice makes progress, so keep your eyes on the screen and your hands on the keys.",
    "A good programmer writes code that humans can read and computers can run.",
    "The sun set slowly behind the mountains as the city lights began to glow.",
    "Typing fast is useful, but typing accurately will save you more time in the long run.",
    "Every great journey begins with a single step and a clear sense of direction."
];

const scoresKey = "typingTestTopScores";
let interval = null;
let timerRunning = false;
let startTime = 0;
let elapsedHundredths = 0;
let errorCount = 0;
let hasError = false;

// Add leading zero to numbers 9 or below (purely for aesthetics):
function leadingZero(time) {
    return time <= 9 ? "0" + time : time;
}

// Format hundredths as mm:ss:hh:
function formatTime(totalHundredths) {
    const minutes = Math.floor(totalHundredths / 6000);
    const seconds = Math.floor((totalHundredths % 6000) / 100);
    const hundredths = totalHundredths % 100;
    return leadingZero(minutes) + ":" + leadingZero(seconds) + ":" + leadingZero(hundredths);
}

// Run a standard minute/second/hundredths timer:
function runTimer() {
    elapsedHundredths = Math.floor((Date.now() - startTime) / 10);
    theTimer.innerHTML = formatTime(elapsedHundredths);
    updateWpm();
}

// Calculate and display WPM:
function updateWpm() {
    const totalSeconds = elapsedHundredths / 100;
    if (totalSeconds === 0) {
        wpmDisplay.innerHTML = 0;
        return;
    }
    const wpm = (testArea.value.length / 5) / (totalSeconds / 60);
    wpmDisplay.innerHTML = Math.round(wpm);
}

// Match the text entered with the provided text on the page:
function spellCheck() {
    const textEntered = testArea.value;
    const originTextMatch = originText.substring(0, textEntered.length);

    if (textEntered === originText) {
        if (timerRunning) {
            clearInterval(interval);
            timerRunning = false;
            runTimer();
            saveScore(elapsedHundredths);
        }
        hasError = false;
        testWrapper.style.borderColor = "#429890";
    } else if (textEntered === originTextMatch) {
        hasError = false;
        testWrapper.style.borderColor = "#65CCF3";
    } else {
        // Count each new mistake once:
        if (!hasError) {
            errorCount++;
            errorDisplay.innerHTML = errorCount;
        }
        hasError = true;
        testWrapper.style.borderColor = "#E95D0F";
    }
}

// Start the timer:
function start() {
    if (!timerRunning && elapsedHundredths === 0) {
        timerRunning = true;
        startTime = Date.now();
        interval = setInterval(runTimer, 10);
    }
}

// Get saved scores from localStorage:
function getScores() {
    return JSON.parse(localStorage.getItem(scoresKey)) || [];
}

// Save score and keep the top three:
function saveScore(time) {
    const scores = getScores();
    scores.push(time);
    scores.sort((a, b) => a - b);
    localStorage.setItem(scoresKey, JSON.stringify(scores.slice(0, 3)));
    displayScores();
}

// Show top three scores:
function displayScores() {
    scoreList.innerHTML = "";
    getScores().forEach(score => {
        const scoreItem = document.createElement("li");
        scoreItem.textContent = formatTime(score);
        scoreList.appendChild(scoreItem);
    });
}

// Reset everything:
function reset() {
    clearInterval(interval);
    interval = null;
    timerRunning = false;
    elapsedHundredths = 0;
    errorCount = 0;
    hasError = false;

    testArea.value = "";
    theTimer.innerHTML = "00:00:00";
    wpmDisplay.innerHTML = 0;
    errorDisplay.innerHTML = 0;
    testWrapper.style.borderColor = "grey";

    originText = paragraphs[Math.floor(Math.random() * paragraphs.length)];
    originTextElement.textContent = originText;
}

// Event listeners for keyboard input and the reset button:
testArea.addEventListener("input", start);
testArea.addEventListener("input", spellCheck);
resetButton.addEventListener("click", reset);

// Load saved scores:
displayScores();
