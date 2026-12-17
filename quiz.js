
// Milestone 3 - Responsive navigation menu

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const menuIcon = document.getElementById("menuIcon");

if (menuToggle && navLinks && menuIcon) {

    menuToggle.addEventListener("click", function () {

        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuIcon.textContent = isOpen ? "✕" : "☰";

    });

}

// Only run the quiz code on the quiz page
if (document.getElementById("quizForm")) {

// Get the quiz form and page elements
const quizForm = document.getElementById("quizForm");
const timer = document.getElementById("timer");
const results = document.getElementById("results");
const submitButton = document.getElementById("submitQuiz");
const resetButton = document.getElementById("resetQuiz");

// Correct answers for all ten questions
const answers = {
    q1: "b",
    q2: "c",
    q3: "a",
    q4: "d",
    q5: "b",
    q6: "c",
    q7: "200",
    q8: "https",
    q9: ["webpages", "images", "videos"],
    q10: ["communication", "security", "status"]
};

// Correct answers with simple explanations
const explanations = [
    "HTTP allows browsers and web servers to exchange information.",

    "Your web browser sends a request when you visit a website.",

    "A 404 error means the requested page could not be found.",

    "HTTP/3 is the newest version listed in the question.",

    "HTTPS helps protect personal and payment information during transmission.",

    "GET is commonly used to retrieve webpages and other resources.",

    "200 OK means the request was successful.",

    "HTTPS is the secure version of HTTP.",

    "HTTP can deliver webpages, pictures and videos.",

    "HTTP enables web communication, HTTPS protects transmitted information, and status codes describe request results."
];

// Set a 10-minute time limit
const timeLimit = 600;

let startTime;
let countdown;
let submitted = false;

// Convert seconds into minutes and seconds
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return minutes + ":" + String(remaining).padStart(2, "0");
}

// Update the countdown timer
function updateTimer() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const timeLeft = Math.max(0, timeLimit - elapsed);

    timer.textContent = "Time Remaining: " + formatTime(timeLeft);

    // Warn the user when one minute remains
    if (timeLeft <= 60) {
        timer.classList.add("timer-warning");
    }

    // Automatically submit when time runs out
    if (timeLeft === 0) {
        gradeQuiz(true);
    }
}

// Start or restart the timer
function startTimer() {
    clearInterval(countdown);

    startTime = Date.now();

    timer.classList.remove("timer-warning");

    updateTimer();

    countdown = setInterval(updateTimer, 1000);
}

// Calculate the quiz score
function gradeQuiz(timeExpired = false) {

    if (submitted) {
        return;
    }

    submitted = true;

    clearInterval(countdown);

    let score = 0;
    let feedback = "";

    const formData = new FormData(quizForm);

    const timeSpent = Math.min(
        timeLimit,
        Math.floor((Date.now() - startTime) / 1000)
    );

    timer.textContent = "Time Remaining: " +
        formatTime(timeLimit - timeSpent);

    // Check all ten questions
    for (let i = 1; i <= 10; i++) {

        const question = "q" + i;
        let correct = false;

        // Check multiple-selection questions
        if (i === 9 || i === 10) {

            const selected = formData.getAll(question);

            correct =
                selected.length === answers[question].length &&
                answers[question].every(
                    answer => selected.includes(answer)
                );
        }

        // Check multiple-choice and written answers
        else {

            const selected = (formData.get(question) || "")
                .trim()
                .toLowerCase();

            correct = selected === answers[question];

            // Accept alternative correct written answers
            if (i === 7 && selected === "200 ok") {
                correct = true;
            }

            if (i === 8 &&
                selected === "hypertext transfer protocol secure") {
                correct = true;
            }
        }

        // Award one point for each correct answer
        if (correct) {
            score++;
        }

        const status = correct ? "Correct" : "Incorrect";
        const resultClass = correct ? "correct" : "incorrect";

        // Create individual question results
        feedback += `
            <div class="question-result ${resultClass}">
                <h3>Question ${i}: ${status}</h3>
                <p>Score: ${correct ? 1 : 0}/1</p>
                <p>Correct answer: ${explanations[i - 1]}</p>
            </div>
        `;
    }

    // Calculate percentage and pass/fail status
    const percentage = score * 10;
    const passed = percentage >= 70;

    // Display results on the same page
    results.innerHTML = `
        <h2>Quiz Results</h2>

        ${timeExpired ? "<p>Time expired. Your quiz was automatically submitted.</p>" : ""}

        <div class="result-summary ${passed ? "correct" : "incorrect"}">

            <h3>${passed ? "PASS" : "FAIL"}</h3>

            <p>${passed
                ? "Great job! You understand the basics of HTTP."
                : "Keep learning and give it another try!"}</p>

            <p>Total Score: ${score}/10 (${percentage}%)</p>

            <p>Time Spent: ${formatTime(timeSpent)}</p>

        </div>

        <h2>Individual Question Results</h2>

        ${feedback}
    `;

    results.hidden = false;

    // Prevent answers from being changed after submission
    quizForm.querySelectorAll("input").forEach(input => {
        input.disabled = true;
    });

    submitButton.disabled = true;

    results.scrollIntoView({
        behavior: "smooth"
    });
}

// Handle quiz submission
quizForm.addEventListener("submit", function(event) {

    event.preventDefault();

    gradeQuiz(Date.now() - startTime >= timeLimit * 1000);
});

// Clear answers and results when retaking the quiz
resetButton.addEventListener("click", function() {

    quizForm.reset();

    quizForm.querySelectorAll("input").forEach(input => {
        input.disabled = false;
    });

    submitButton.disabled = false;

    results.innerHTML = "";
    results.hidden = true;

    submitted = false;

    startTimer();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// Start the timer when the page loads
startTimer();}