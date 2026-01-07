/**
 * ============================================
 * MAIN ENTRY POINT (index.js)
 * ============================================
 *
 * This file is the starting point of your application.
 * It handles:
 * - Getting DOM elements
 * - Form validation
 * - Starting the quiz
 * - Loading/error states
 *
 * DOM ELEMENTS TO GET:
 * - quizOptionsForm: #quizOptions
 * - playerNameInput: #playerName
 * - categoryInput: #categoryMenu
 * - difficultyOptions: #difficultyOptions
 * - questionsNumber: #questionsNumber
 * - startQuizBtn: #startQuiz
 * - questionsContainer: .questions-container
 *
 * FUNCTIONS TO IMPLEMENT:
 * - showLoading() - Display loading spinner
 * - hideLoading() - Remove loading spinner
 * - showError(message) - Display error card
 * - validateForm() - Check if form is valid
 * - showFormError(message) - Show error on form
 * - resetToStart() - Reset to initial state
 * - startQuiz() - Main function to start quiz
 */
import Question from './question.js';
import Quiz from './quiz.js';

// ============================================
// TODO: Get DOM Element References
// ============================================
// Use document.getElementById() and document.querySelector()
const quizForm = document.querySelector("#quizOptions");
const playerNameInput = document.querySelector("#playerName");
const categoryInput = document.querySelector("#categoryMenu");
const difficultyInput = document.querySelector("#difficultyOptions");
const questionsNumberInput = document.querySelector("#questionsNumber");
const startQuizBtn = document.querySelector("#startQuiz");

// ============================================
// TODO: Create variable to store current quiz
// ============================================
// let currentQuiz = null;
let currentQuiz = null;

// ============================================
// TODO: Create showLoading() function
// ============================================
// Set questionsContainer.innerHTML to loading HTML
// See index.html for the HTML structure
function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}

// ============================================
// TODO: Create hideLoading() function
// ============================================
// Find and remove the loading overlay
function hideLoading() {
  questionsContainer.innerHTML = "";
}

// ============================================
// TODO: Create showError(message) function
// ============================================
// Set questionsContainer.innerHTML to error HTML
// Include the message parameter in the display
// Add click listener to retry button that calls resetToStart()
function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${message}</p>
      <button class="btn-play retry-btn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;

  const retryBtn = questionsContainer.querySelector(".retry-btn");
  retryBtn.addEventListener("click", resetToStart);
}

// ============================================
// TODO: Create validateForm() function
// ============================================
// Return object: { isValid: boolean, error: string | null }
// Check:
// 1. questionsNumber has a value
// 2. Value is >= 1 (minimum questions)
// 3. Value is <= 50 (maximum questions)
function validateForm() {
  const value = parseInt(questionsNumberInput.value, 10);

  if (isNaN(value)) {
    return {
      isValid: false,
      error: "Please enter the number of questions.",
    };
  }

  if (value < 1) {
    return {
      isValid: false,
      error: "Minimum 1 question required.",
    };
  }

  if (value > 50) {
    return {
      isValid: false,
      error: "Maximum 50 questions allowed.",
    };
  }

  return {
    isValid: true,
    error: null,
  };
}

// ============================================
// TODO: Create showFormError(message) function
// ============================================
// Create error div with class 'form-error'
// Insert before the start button
// Remove after 3 seconds with fade effect
function showFormError(message) {
  const existingError = document.querySelector(".form-error");
  if (existingError) existingError.remove();

  let errorDiv = document.createElement("div");
  errorDiv.className = "form-error";
  errorDiv.innerHTML = `
    <i class="fa-solid fa-circle-exclamation"></i> ${message}
  `;

  startQuizBtn.parentElement.insertBefore(errorDiv, startQuizBtn);

  setTimeout(() => {
    errorDiv.classList.add("fade-out");
  }, 2500);

  setTimeout(() => {
    errorDiv.remove();
  }, 3000);
}

// ============================================
// TODO: Create resetToStart() function
// ============================================
// 1. Clear questionsContainer
// 2. Reset form values
// 3. Show the form (remove 'hidden' class)
// 4. Set currentQuiz = null
function resetToStart() {
  questionsContainer.innerHTML = "";

  playerNameInput.value = "";
  categoryInput.value = "";
  difficultyInput.value = "easy";
  questionsNumberInput.value = 10;

  quizForm.classList.remove("hidden");

  currentQuiz = null;
}

// ============================================
// TODO: Create async startQuiz() function
// ============================================
// This is the main function, called when Start button is clicked
//
// Steps:
// 1. Validate the form
// 2. If not valid, show error and return
// 3. Get form values:
//    - playerName (use 'Player' if empty)
//    - category
//    - difficulty
//    - numberOfQuestions
// 4. Create new Quiz instance
// 5. Hide the form (add 'hidden' class)
// 6. Show loading spinner
// 7. Try to fetch questions:
//    - await currentQuiz.getQuestions()
//    - Hide loading
//    - Check if questions exist
//    - Create first Question and display it
// 8. Catch any errors:
//    - Hide loading
//    - Show error message
async function startQuiz() {
  const { isValid, error } = validateForm();
  if (!isValid) {
    showFormError(error);
    return;
  }

  const playerName = playerNameInput.value.trim() || 'Player';
  const category = categoryInput.value;
  const difficulty = difficultyInput.value;
  const numberOfQuestions = parseInt(questionsNumberInput.value, 10);

  currentQuiz = new Quiz({playerName, category, difficulty, numberOfQuestions});

  quizForm.classList.add('hidden');
  showLoading();

  try {
    await currentQuiz.getQuestions();
    hideLoading();

    if (!currentQuiz.questions || currentQuiz.questions.length === 0) {
      showError('No questions found.');
      return;
    }

    new Question(currentQuiz, questionsContainer, resetToStart).displayQuestion();
  } catch (err) {
    hideLoading();
    showError('Failed to load questions. Please try again.');
    console.error(err);
  }
}


// ============================================
// TODO: Add Event Listeners
// ============================================
// 1. startQuizBtn click -> call startQuiz()
startQuizBtn.addEventListener("click", startQuiz);

// 2. questionsNumber keydown -> if Enter, call startQuiz()
quizForm.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    startQuiz();
  }
});