// عناصر الصفحة
const inputFile = document.getElementById("videoFile");
const loadSampleBtn = document.getElementById("loadSample");
const video = document.getElementById("courseVideo");
const sourceEl = document.getElementById("videoSource");
const status = document.getElementById("status");

const questionBox = document.getElementById("questionBox");
const questionText = document.getElementById("questionText");
const answersDiv = document.getElementById("answers");
const skipBtn = document.getElementById("skipBtn");

// إعداد الأسئلة (قابلة للتعديل). هذه أسئلة عامة مناسبة لمقدمة بايثون.
// إذا تبي أسئلة مرتبطة تمامًا بمحتوى الفيديو لازم تعدل النصوص أو تضيف أسئلة بنفسك.
const questionsTemplate = [
  { text: "هل فهمت المقدمة التي شاهدتها حتى الآن؟", answers: ["نعم", "لا"], correct: null },
  { text: "هل ذكر الفيديو أمثلة على المتغيرات (variables)؟", answers: ["نعم", "لا"], correct: null },
  { text: "هل تم توضيح كيفية تعريف دالة (function) في بايثون؟", answers: ["نعم", "لا"], correct: null }
];

// إعداد ديناميكي للأوقات: بعد تحميل ميتاداتا الفيديو نحسب 3 أوقات كنسب من طول الفيديو
let questions = []; // ستكون مصفوفة تحتوي على {time, text, answers, correct}
let triggered = []; // لمرة واحدة لكل سؤال

// تحميل فيديو من الاختيار المحلي
inputFile.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.includes("mp4")) {
    alert("منفضلك اختر ملف MP4.");
    return;
  }
  const url = URL.createObjectURL(file);
  loadVideo(url, file.name);
});

// زر تحميل فيديو تجريبي
loadSampleBtn.addEventListener("click", () => {
  // رابط تجريبي (غير عن بايثون لكن للاختبار). لو عندك mp4 على الانترنت ضع رابطه هنا.
  const demo = "https://www.w3schools.com/html/mov_bbb.mp4";
  loadVideo(demo, "sample");
});

function loadVideo(src, name = "") {
  console.log("Loading video:", name || src);
  status.textContent = "جاري تحميل معلومات الفيديو...";
  sourceEl.src = src;
  video.load();
  // بعد تحميل الميتاداتا نضبط أسئلة على أساس المدة
  video.addEventListener("loadedmetadata", onMetadataLoaded, { once: true });
  video.addEventListener("error", (e) => {
    console.error("Video error:", e);
    status.textContent = "حدث خطأ في تحميل الفيديو. افتح Console (F12) للمزيد.";
  });
}

function onMetadataLoaded() {
  const dur = video.duration;
  console.log("Duration (s):", dur);
  status.textContent = `طول الفيديو: ${Math.round(dur)} ثانية`;
  // نختار أوقات عند 15%، 50%، 80% — أو يمكن تعديلها هنا
  const t1 = Math.floor(dur * 0.15);
  const t2 = Math.floor(dur * 0.5);
  const t3 = Math.floor(dur * 0.8);

  questions = [
    { time: t1, ...questionsTemplate[0] },
    { time: t2, ...questionsTemplate[1] },
    { time: t3, ...questionsTemplate[2] }
  ];
  triggered = questions.map(() => false);

  console.log("Questions will trigger at (s):", questions.map(q => q.time));
  status.textContent += " — الأسئلة جاهزة. شغل الفيديو وانتظر التوقف.";
}

// عند تحديث زمن الفيديو نتحقق لو في سؤال لم يظهر بعد
video.addEventListener("timeupdate", () => {
  const current = Math.floor(video.currentTime);
  // ابحث عن أي سؤال لم يُطلق وكانت وقته <= الوقت الحالي
  for (let i = 0; i < questions.length; i++) {
    if (!triggered[i] && current >= questions[i].time) {
      triggered[i] = true; // لا نعيد السؤال
      video.pause();
      showQuestion(i);
      break;
    }
  }
});

// عرض السؤال
function showQuestion(idx) {
  const q = questions[idx];
  questionText.textContent = q.text || "سؤال";
  answersDiv.innerHTML = "";
  q.answers.forEach((ans, i) => {
    const btn = document.createElement("button");
    btn.textContent = ans;
    btn.addEventListener("click", () => answerSelected(idx, i));
    answersDiv.appendChild(btn);
  });
  questionBox.classList.remove("hidden");
}

// عند الإجابة
function answerSelected(qIdx, ansIdx) {
  const q = questions[qIdx];
  // في هذه النسخة الإجابة الصحيحة غير محددة (null)، نُعلّق فقط
  if (q.correct === null) {
    alert("تم تسجيل إجابتك: " + q.answers[ansIdx]);
  } else {
    const ok = q.answers[ansIdx] === q.correct;
    alert(ok ? "✔ إجابة صحيحة" : "❌ إجابة خاطئة");
  }
  closeQuestion();
}

// زر تخطي
skipBtn.addEventListener("click", closeQuestion);

function closeQuestion() {
  questionBox.classList.add("hidden");
  // استئناف الفيديو
  try { video.play(); } catch (e) { console.warn("play() failed:", e); }
}
