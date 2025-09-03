
// ========== Question Class ==========
class Question {
  constructor(title, image, answers, correct) {
    this.title = title;
    this.image = image;
    this.answers = answers;
    this.correct = correct;
  }
}

// ========== Exam Class ==========
class Exam {
  constructor(questions, duration) {     // duration = 60sec
    this.questions = this.shuffleArray(questions);   //shuffile for the questions
    this.duration = duration;
    this.currentIndex = 0;
    this.score = 0;
    this.remainingTime = duration;
    this.timerInterval = null;
    this.studentName = "";
  }

  startExam() {
    this.showQuestion();
    this.startTimer();
  }

  showQuestion() {
    const question = this.questions[this.currentIndex];
    const questionTitle = document.getElementById("question-title");
    const questionImage = document.getElementById("question-image");
    const answersContainer = document.getElementById("answers-container");
    const nextBtn = document.getElementById("next-btn");

    questionTitle.textContent = question.title;
    questionImage.src = question.image;
    answersContainer.innerHTML = "";
    nextBtn.disabled = true;

    const shuffledAnswers = this.shuffleArray([...question.answers]);   //random or shuffile for answers
    shuffledAnswers.forEach(answer => { // answer = e that will loop the answers index
      const btn = document.createElement("button");
      btn.textContent = answer;
      btn.classList.add("answer-btn");
      btn.addEventListener("click", () => this.selectAnswer(btn, question.correct));
      answersContainer.appendChild(btn);
    });
  }

  selectAnswer(button, correctAnswer) {
    document.querySelectorAll(".answer-btn").forEach(btn => btn.classList.remove("selected"));
    button.classList.add("selected");
    document.getElementById("next-btn").disabled = false;  //disabled nxt-btn in css till choose an answer
    button.dataset.correct = (button.textContent === correctAnswer);
  }

  nextQuestion() {
    const selectedButton = document.querySelector(".answer-btn.selected");
    if (selectedButton && selectedButton.dataset.correct === "true") {
      this.score++;
    }
    this.currentIndex++;
    if (this.currentIndex < this.questions.length) {
      this.showQuestion();
    } else {
      this.endExam();
    }
  }

  startTimer() {
    const timerProgress = document.getElementById("timer-progress");
    const timerCountdown = document.getElementById("timer-countdown");

    this.timerInterval = setInterval(() => {
      this.remainingTime--;
      const progressPercent = (this.remainingTime / this.duration) * 100;
      timerProgress.style.width = `${progressPercent}%`;

      timerCountdown.textContent = `${this.remainingTime}s`;

      if (this.remainingTime <= 0) {
        clearInterval(this.timerInterval);
        alert("Time is over");
        this.endExam();
      }
    }, 1000);
  }

  endExam() {
    clearInterval(this.timerInterval);
    document.getElementById("exam-screen").classList.add("hidden");  // hide exam screen
    document.getElementById("result-screen").classList.remove("hidden"); // show result screen

    const percentage = Math.round((this.score / this.questions.length) * 100);
    const degree = percentage * 3.6;

    const circularProgress = document.querySelector('.circular-progress');
    circularProgress.style.background = `conic-gradient(#4caf50 ${degree}deg, #ddd 0deg)`;

    circularProgress.innerHTML = '';
    const innerCircle = document.createElement('div');
    innerCircle.classList.add('inner-circle');
    innerCircle.textContent = `${percentage}%`;
    circularProgress.appendChild(innerCircle);

    const scoreText = document.getElementById("score-text");
    scoreText.textContent = `${this.studentName}, you have answered ${this.score} right question(s) from ${this.questions.length}`;
  }

  shuffleArray(array) {  
    return array.sort(() => Math.random() - 0.5);
  }
}
let exam = null;

// ========== Initialization ==========
fetch("questions.json").then(response => response.json()).then(data => {  // turn the json (string) to an object to can deal with
  const questions = data.map(q => new Question(q.title, q.image, q.answers, q.correct));  //inisialize the questions
  exam = new Exam(questions, 60);
})
  .catch(err => console.error("Error loading questions:", err));

// ========== Events ==========
document.getElementById("start-btn").addEventListener("click", () => {
  const name = prompt("Enter Your Name:");
  if (name && isNaN(name)) {
    exam.studentName = name;
    document.getElementById("home-screen").classList.add("hidden");   // hide home screen
    document.getElementById("exam-screen").classList.remove("hidden"); // show exam screen
    exam.startExam();
  } else {
    alert("You must enter a name to start the exam!");
  }
});

document.getElementById("next-btn").addEventListener("click", () => {
  exam.nextQuestion();
});
