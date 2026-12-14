const $ = (id) => document.getElementById(id);
let quizQuestions = [
  { q: "Which language structures the content of a web page?", options: ["CSS", "HTML", "Python", "SQL"] },
  { q: "Which technology is mainly used to style a web page?", options: ["CSS", "Node.js", "Git", "HTTP"] },
  { q: "Which keyword declares a variable that can be reassigned in JavaScript?", options: ["const", "let", "static", "define"] },
  { q: "What does API stand for?", options: ["Application Programming Interface", "Applied Program Internet", "Advanced Page Input", "App Process Integration"] }
];
let quizIndex = 0, quizAnswers = [];

async function api(url, options = {}) {
  const response = await fetch(url, { headers: { "Content-Type": "application/json" }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Something went wrong");
  return data;
}
async function loadDashboard() {
  try {
    const data = await api("/api/dashboard");
    $("stat-enrolled").textContent = data.stats.enrolled;
    $("stat-lessons").textContent = data.stats.lessonsCompleted;
    $("stat-hours").textContent = data.stats.learningHours;
    $("stat-completion").textContent = data.stats.completion + "%";
    renderCourses(data.courses, data.progress);
  } catch (error) {
    $("course-list").innerHTML = `<p class="loading">Could not load courses. Is the server running?</p>`;
  }
}
function renderCourses(courses, progress) {
  $("course-list").innerHTML = courses.map(course => {
    const p = progress.find(item => item.courseId === course.id) || { completed: 0, total: course.lessons };
    const percent = Math.round(p.completed / p.total * 100);
    return `<article class="course-card">
      <div class="course-art ${course.color}">${course.icon}</div>
      <div class="category">${course.category}</div><h3>${course.title}</h3>
      <p>${course.description}</p>
      <div class="course-meta"><span>${p.completed}/${p.total} lessons</span><span>${percent}%</span></div>
      <div class="progress-track"><div class="progress-fill" style="width:${percent}%"></div></div>
      <button class="course-action" data-course="${course.id}" data-completed="${p.completed}" data-total="${p.total}">${percent === 100 ? "Completed ✓" : "Complete next lesson +"}</button>
    </article>`;
  }).join("");
  document.querySelectorAll("[data-course]").forEach(button => button.addEventListener("click", async () => {
    const total = Number(button.dataset.total), completed = Math.min(total, Number(button.dataset.completed) + 1);
    try { await api("/api/progress", { method: "POST", body: JSON.stringify({ courseId: Number(button.dataset.course), completed }) }); loadDashboard(); }
    catch (e) { alert(e.message); }
  }));
}

function showQuestion() {
  const q = quizQuestions[quizIndex];
  $("quiz-area").innerHTML = `<div class="question">${quizIndex + 1}. ${q.q}</div>
    ${q.options.map((option, i) => `<label class="option"><input type="radio" name="answer" value="${i}" ${quizAnswers[quizIndex] === i ? "checked" : ""}>${option}</label>`).join("")}
    <button class="quiz-next" id="quiz-next">${quizIndex === quizQuestions.length - 1 ? "Submit answers" : "Next question →"}</button>`;
  $("quiz-area").querySelectorAll('input[name="answer"]').forEach(input => input.addEventListener("change", () => quizAnswers[quizIndex] = Number(input.value)));
  $("quiz-next").addEventListener("click", async () => {
    if (quizAnswers[quizIndex] === undefined) return alert("Please select an answer.");
    if (quizIndex < quizQuestions.length - 1) { quizIndex++; showQuestion(); }
    else {
      try {
        const result = await api("/api/quiz", { method: "POST", body: JSON.stringify({ name: "Student", answers: quizAnswers }) });
        $("quiz-area").innerHTML = `<button class="course-action" id="retry-quiz">Try again</button>`;
        $("quiz-result").textContent = `You scored ${result.score} out of ${result.total}. ${result.score === result.total ? "Excellent work!" : "Keep practising — you are improving!"}`;
        $("retry-quiz").addEventListener("click", startQuiz);
      } catch (e) { alert(e.message); }
    }
  });
}
function startQuiz() { quizIndex = 0; quizAnswers = []; $("quiz-result").textContent = ""; showQuestion(); }
$("start-quiz").addEventListener("click", startQuiz);

$("assistant-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = $("assistant-input"), message = input.value.trim();
  if (!message) return;
  const chat = $("chat-box");
  chat.insertAdjacentHTML("beforeend", `<div class="user-message">${escapeHtml(message)}</div>`);
  input.value = "";
  chat.insertAdjacentHTML("beforeend", `<div class="bot-message" id="typing">Thinking…</div>`);
  chat.scrollTop = chat.scrollHeight;
  try {
    const data = await api("/api/assistant", { method: "POST", body: JSON.stringify({ message }) });
    $("typing").textContent = data.reply;
  } catch (e) { $("typing").textContent = "Sorry, I could not answer just now. Please try again."; }
  chat.scrollTop = chat.scrollHeight;
});
function escapeHtml(text) { return text.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

loadDashboard();
