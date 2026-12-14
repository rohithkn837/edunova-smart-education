const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "data.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function readData() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { return { courses: [], progress: [], quizResults: [], questions: [] }; }
}
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

if (!fs.existsSync(DATA_FILE)) {
  writeData({
    courses: [
      { id: 1, title: "Web Development", category: "Technology", level: "Beginner", lessons: 12, duration: "4 weeks", description: "Build responsive websites with HTML, CSS and JavaScript.", color: "violet", icon: "⌘" },
      { id: 2, title: "Python Programming", category: "Programming", level: "Beginner", lessons: 16, duration: "6 weeks", description: "Learn Python fundamentals and create useful projects.", color: "blue", icon: "🐍" },
      { id: 3, title: "Data Science Basics", category: "Technology", level: "Intermediate", lessons: 10, duration: "5 weeks", description: "Explore data, visualisation and practical analysis.", color: "orange", icon: "◫" },
      { id: 4, title: "Communication Skills", category: "Personal Growth", level: "All levels", lessons: 8, duration: "3 weeks", description: "Improve presentations, teamwork and confidence.", color: "green", icon: "✦" }
    ],
    progress: [
      { courseId: 1, completed: 7, total: 12 },
      { courseId: 2, completed: 4, total: 16 }
    ],
    quizResults: [],
    questions: []
  });
}

app.get("/api/dashboard", (req, res) => {
  const data = readData();
  const completed = data.progress.reduce((sum, p) => sum + p.completed, 0);
  const total = data.progress.reduce((sum, p) => sum + p.total, 0);
  res.json({
    courses: data.courses,
    progress: data.progress,
    stats: {
      enrolled: data.progress.length,
      lessonsCompleted: completed,
      learningHours: Math.round(completed * 0.7),
      completion: total ? Math.round(completed / total * 100) : 0
    },
    recentResults: data.quizResults.slice(-5).reverse()
  });
});

app.get("/api/courses", (req, res) => res.json(readData().courses));

app.post("/api/progress", (req, res) => {
  const { courseId, completed } = req.body;
  const data = readData();
  const course = data.courses.find(c => c.id === Number(courseId));
  if (!course) return res.status(404).json({ error: "Course not found" });
  let item = data.progress.find(p => p.courseId === course.id);
  if (!item) {
    item = { courseId: course.id, completed: 0, total: course.lessons };
    data.progress.push(item);
  }
  item.completed = Math.max(0, Math.min(item.total, Number(completed) || 0));
  writeData(data);
  res.json({ success: true, progress: item });
});

app.post("/api/quiz", (req, res) => {
  const { name = "Student", answers = [] } = req.body;
  const questions = [
    { q: "Which language structures the content of a web page?", options: ["CSS", "HTML", "Python", "SQL"], answer: 1, explanation: "HTML defines the structure and content of web pages." },
    { q: "Which technology is mainly used to style a web page?", options: ["CSS", "Node.js", "Git", "HTTP"], answer: 0, explanation: "CSS controls layout, colours, spacing and visual presentation." },
    { q: "Which keyword declares a variable that can be reassigned in JavaScript?", options: ["const", "let", "static", "define"], answer: 1, explanation: "Use let when a variable's value may change." },
    { q: "What does API stand for?", options: ["Application Programming Interface", "Applied Program Internet", "Advanced Page Input", "App Process Integration"], answer: 0, explanation: "An API is a defined way for software systems to communicate." }
  ];
  const score = questions.reduce((sum, q, i) => sum + (Number(answers[i]) === q.answer ? 1 : 0), 0);
  const result = { name: String(name).slice(0, 40), score, total: questions.length, date: new Date().toISOString() };
  const data = readData();
  data.quizResults.push(result);
  writeData(data);
  res.json({ ...result, questions: questions.map(q => ({ question: q.q, correctAnswer: q.options[q.answer], explanation: q.explanation })) });
});

app.post("/api/assistant", (req, res) => {
  const message = String(req.body.message || "").trim();
  if (!message) return res.status(400).json({ error: "Please enter a question." });
  const lower = message.toLowerCase();
  let reply = "Try breaking the topic into small parts: understand the definition, study one example, then solve a practice question. What part would you like to explore first?";
  if (lower.includes("html")) reply = "HTML (HyperText Markup Language) gives a web page its structure. Start with headings, paragraphs, links, images and forms. Example: <h1>Hello, learner!</h1> creates a main heading.";
  else if (lower.includes("css")) reply = "CSS (Cascading Style Sheets) controls how a page looks. Learn selectors, the box model, Flexbox and responsive media queries. Try changing a card's background, padding and border-radius.";
  else if (lower.includes("javascript") || lower.includes(" js")) reply = "JavaScript adds behaviour to websites. Begin with variables, conditions, loops, functions and DOM events. A button click listener is a great first mini-project.";
  else if (lower.includes("python")) reply = "Python is a beginner-friendly programming language. Start with variables, data types, if/else, loops, functions and lists. Practise by building a marks calculator.";
  else if (lower.includes("study") || lower.includes("plan")) reply = "A simple study plan: 1) Set one clear goal. 2) Study for 25 minutes. 3) Take a 5-minute break. 4) Practise without looking at notes. 5) Review mistakes the next day.";
  res.json({ reply, note: "EduNova demo assistant — connect an AI provider for generated, context-aware answers." });
});

app.get("/api/health", (req, res) => res.json({ status: "ok", app: "EduNova API" }));

app.listen(PORT, () => console.log(`EduNova is running at http://localhost:${PORT}`));
