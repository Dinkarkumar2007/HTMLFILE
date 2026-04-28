let quiz = [];
let current = 0;
let score = 0;
let lives = 3;
let username = "";
let timer;
let timeLeft = 15;

const loginBox = document.getElementById("loginBox");
const quizBox = document.getElementById("quizBox");
const leaderboardBox = document.getElementById("leaderboardBox");

const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("nextBtn");
const timerEl = document.getElementById("timer");
const livesEl = document.getElementById("lives");
const playerEl = document.getElementById("player");

const correctSound = document.getElementById("correctSound");
const wrongSound = document.getElementById("wrongSound");


// 🔐 Start Game
function startGame() {
    username = document.getElementById("username").value;
    if (!username) return alert("Enter name");

    loginBox.style.display = "none";
    quizBox.style.display = "block";

    playerEl.innerText = "Player: " + username;
    updateLives();
    loadQuiz();
}

// 🌐 Fetch questions
async function loadQuiz() {
    let res = await fetch("https://opentdb.com/api.php?amount=20");
    let data = await res.json();

    quiz = data.results.map(q => {
        let options = [...q.incorrect_answers];
        let correctIndex = Math.floor(Math.random() * (options.length + 1));
        options.splice(correctIndex, 0, q.correct_answer);

        return {
            question: decodeHTML(q.question),
            options: options.map(o => decodeHTML(o)),
            answer: correctIndex
        };
    });

    current = 0; // 🔥 important
    loadQuestion();
}

// 🧠 Decode HTML
function decodeHTML(html) {
    let txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
}

// ⏱️ Timer
function startTimer() {
    timeLeft = 15;
    timerEl.innerText = "Time: " + timeLeft;

    timer = setInterval(() => {
        timeLeft--;
        timerEl.innerText = "Time: " + timeLeft;

        if (timeLeft === 0) {
            clearInterval(timer);

            // ❌ time over = life lost
            lives--;
            updateLives();

            if (lives === 0) {
                endGame();
            } else {
                nextBtn.style.display = "block";
            }
        }
    }, 1000);
}

// ❤️ Update Lives
function updateLives() {
    livesEl.innerText = "❤️".repeat(lives);
}

// 📦 Load Question
function loadQuestion() {
    clearInterval(timer);
    startTimer();

    let q = quiz[current];
    questionEl.innerHTML = q.question;
    optionsEl.innerHTML = "";

    q.options.forEach((opt, index) => {
        let btn = document.createElement("button");
        btn.innerHTML = opt;
        btn.onclick = () => checkAnswer(index);
        optionsEl.appendChild(btn);
    });

    nextBtn.style.display = "none";
}

// ✅ Check Answer
function checkAnswer(index) {
    clearInterval(timer);

    let correctIndex = quiz[current].answer;
    let buttons = optionsEl.querySelectorAll("button");

    buttons.forEach((b, i) => {
        if (i === correctIndex) b.classList.add("correct");
        if (i === index && i !== correctIndex) b.classList.add("wrong");
        b.disabled = true;
    });

    if (index === correctIndex) {
        score++;
        correctSound.play();
    } else {
        lives--;
        updateLives();
        wrongSound.play();
    }

    if (lives === 0) {
        setTimeout(endGame, 1000);
    } else {
        nextBtn.style.display = "block";
    }
}

// ➡️ Next
nextBtn.onclick = () => {
    current++;

    if (current < quiz.length) {
        loadQuestion();
    } else {
        loadQuiz(); // ♾️ unlimited
    }
};

function getRank(score) {
    if (score >= 10) return "🥇 Gold";
    else if (score >= 5) return "🥈 Silver";
    else return "🥉 Bronze";
}

// 🏁 End Game
function endGame() {
    quizBox.style.display = "none";
    leaderboardBox.style.display = "block";

    saveScore();
    showLeaderboard();

    // 🔥 Rank show
    let rankText = getRank(score);
    document.getElementById("rank").innerText = "Your Rank: " + rankText;
}

// 💾 Save Score
function saveScore() {
    let scores = JSON.parse(localStorage.getItem("scores")) || [];
    scores.push({ name: username, score: score });
    localStorage.setItem("scores", JSON.stringify(scores));
}

// 🏆 Leaderboard
function showLeaderboard() {
    let scores = JSON.parse(localStorage.getItem("scores")) || [];
    scores.sort((a, b) => b.score - a.score);

    let list = document.getElementById("leaderboard");
    list.innerHTML = "";

    scores.slice(0, 5).forEach(s => {
        let li = document.createElement("li");
        li.innerText = `${s.name} - ${s.score}`;
        list.appendChild(li);
    });
}