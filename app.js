const slides = [
  {
    image: "assets/S__118997025_0.jpg",
    label: "首頁",
    narration: "哈佛大學：最佳抗衰動作。附六個懶人友好動作，在家就能做。女性抗衰運動。",
    seconds: 0,
  },
  {
    image: "assets/S__118997026_0.jpg",
    label: "1. 解決腹部贅肉",
    narration: "第一個，解決腹部贅肉。平板支撐，保持二分鐘。",
    seconds: 120,
  },
  {
    image: "assets/S__118997027_0.jpg",
    label: "2. 可以纖細小腿",
    narration: "第二個，可以纖細小腿。下犬式，保持一分鐘。",
    seconds: 60,
  },
  {
    image: "assets/S__118997028_0.jpg",
    label: "3. 瘦肩背",
    narration: "第三個，瘦肩背。大貓趴式，保持三分鐘。",
    seconds: 180,
  },
  {
    image: "assets/S__118997029_0.jpg",
    label: "4. 瘦腰瘦手臂",
    narration: "第四個，瘦腰瘦手臂。天鵝式拉伸，左右各保持一分鐘。",
    seconds: 120,
    midpointText: "換另一邊",
  },
  {
    image: "assets/S__118997030_0.jpg",
    label: "5. 改善假胯寬",
    narration: "第五個，改善假胯寬。起跑式，左右各保持一分鐘。",
    seconds: 120,
    midpointText: "換另一邊",
  },
  {
    image: "assets/S__118997031_0.jpg",
    label: "6. 有助於平坦小腹",
    narration: "第六個，有助於平坦小腹。獅身式，保持二分鐘。",
    seconds: 120,
  },
];

const slideImage = document.querySelector("#slideImage");
const slideLabel = document.querySelector("#slideLabel");
const timerDisplay = document.querySelector("#timerDisplay");
const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");
const speakBtn = document.querySelector("#speakBtn");
const startBtn = document.querySelector("#startBtn");
const pauseBtn = document.querySelector("#pauseBtn");

let currentIndex = 0;
let remainingSeconds = 0;
let timerId = null;
let midpointAnnounced = false;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function getCurrentSlide() {
  return slides[currentIndex];
}

function stopTimer() {
  window.clearInterval(timerId);
  timerId = null;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = 0.92;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function ringBell() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const audio = new AudioContext();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(880, audio.currentTime);
  oscillator.frequency.setValueAtTime(660, audio.currentTime + 0.18);
  gain.gain.setValueAtTime(0.0001, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.32, audio.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.55);

  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + 0.58);
}

function renderSlide({ shouldSpeak = false } = {}) {
  const slide = getCurrentSlide();
  stopTimer();
  midpointAnnounced = false;
  remainingSeconds = slide.seconds;

  slideImage.src = slide.image;
  slideImage.alt = slide.label;
  slideLabel.textContent = `${currentIndex + 1} / ${slides.length}　${slide.label}`;
  timerDisplay.textContent = slide.seconds ? formatTime(slide.seconds) : "標題頁";

  prevBtn.disabled = currentIndex === 0;
  nextBtn.disabled = currentIndex === slides.length - 1;
  startBtn.disabled = slide.seconds === 0;
  pauseBtn.disabled = true;
  startBtn.textContent = slide.seconds ? "開始倒數" : "沒有倒數";

  if (shouldSpeak) speak(slide.narration);
}

function goToSlide(index, options) {
  currentIndex = Math.max(0, Math.min(slides.length - 1, index));
  renderSlide(options);
}

function finishTimer() {
  stopTimer();
  ringBell();
  pauseBtn.disabled = true;
  startBtn.disabled = getCurrentSlide().seconds === 0;

  if (currentIndex < slides.length - 1) {
    window.setTimeout(() => goToSlide(currentIndex + 1, { shouldSpeak: true }), 850);
  } else {
    timerDisplay.textContent = "完成";
    speak("今天的六個動作完成了。");
  }
}

function tick() {
  const slide = getCurrentSlide();
  remainingSeconds -= 1;
  timerDisplay.textContent = formatTime(Math.max(remainingSeconds, 0));

  if (
    slide.midpointText &&
    !midpointAnnounced &&
    remainingSeconds === Math.floor(slide.seconds / 2)
  ) {
    midpointAnnounced = true;
    ringBell();
    speak(slide.midpointText);
  }

  if (remainingSeconds <= 0) finishTimer();
}

function startTimer() {
  const slide = getCurrentSlide();
  if (!slide.seconds) return;

  if (remainingSeconds <= 0) {
    remainingSeconds = slide.seconds;
    midpointAnnounced = false;
  }

  speak(slide.narration);
  startBtn.textContent = "繼續倒數";
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  stopTimer();
  timerId = window.setInterval(tick, 1000);
}

function pauseTimer() {
  stopTimer();
  startBtn.disabled = false;
  pauseBtn.disabled = true;
}

prevBtn.addEventListener("click", () => goToSlide(currentIndex - 1, { shouldSpeak: true }));
nextBtn.addEventListener("click", () => goToSlide(currentIndex + 1, { shouldSpeak: true }));
speakBtn.addEventListener("click", () => speak(getCurrentSlide().narration));
startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") goToSlide(currentIndex - 1, { shouldSpeak: true });
  if (event.key === "ArrowRight") goToSlide(currentIndex + 1, { shouldSpeak: true });
  if (event.key === " ") {
    event.preventDefault();
    timerId ? pauseTimer() : startTimer();
  }
});

renderSlide();
