const introScreen = document.getElementById("introScreen");
const cardScreen = document.getElementById("cardScreen");
const openBtn = document.getElementById("openBtn");
const musicToggle = document.getElementById("musicToggle");
const musicIcon = document.getElementById("musicIcon");
const musicLabel = document.getElementById("musicLabel");
const bgMusic = document.getElementById("bgMusic");
const letterBook = document.getElementById("letterBook");
const openLetterBtn = document.getElementById("openLetterBtn");
const letterCover = document.getElementById("letterCover");

let isPlaying = false;
let audioCtx = null;
let synthTimer = null;

const PLAY_SVG = `
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
    <polygon points="8,5 19,12 8,19" fill="currentColor"></polygon>
  </svg>
`;

const PAUSE_SVG = `
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
    <rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor"></rect>
    <rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor"></rect>
  </svg>
`;

function updateMusicUI(playing) {
  isPlaying = playing;
  musicIcon.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
  musicLabel.textContent = playing ? "PAUSE" : "TAP TO PLAY";
}

// Gentle Web Audio fallback chime if assets/music.mp3 is not provided yet
function startFallbackChime() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }

  const notes = [523.25, 659.25, 783.99, 987.77, 783.99, 659.25];
  let step = 0;

  const playNote = () => {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = notes[step % notes.length];

    const now = audioCtx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 1.15);
    step += 1;
  };

  playNote();
  synthTimer = setInterval(playNote, 900);
}

function stopFallbackChime() {
  if (synthTimer) {
    clearInterval(synthTimer);
    synthTimer = null;
  }
}

async function startMusic() {
  try {
    await bgMusic.play();
    updateMusicUI(true);
  } catch {
    // Fallback if assets/music.mp3 doesn't exist yet
    startFallbackChime();
    updateMusicUI(true);
  }
}

function stopMusic() {
  bgMusic.pause();
  stopFallbackChime();
  updateMusicUI(false);
}

function initScrollAnimations() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.08 }
  );

  revealItems.forEach((el) => observer.observe(el));
}

openBtn.addEventListener("click", () => {
  introScreen.classList.add("fade-out");
  startMusic();

  setTimeout(() => {
    introScreen.classList.add("hidden");
    cardScreen.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => {
      requestAnimationFrame(initScrollAnimations);
    });
  }, 480);
});

musicToggle.addEventListener("click", () => {
  if (isPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
});

if (openLetterBtn && letterBook) {
  openLetterBtn.addEventListener("click", () => {
    letterBook.classList.add("is-open");
  });
}

if (letterCover && letterBook) {
  letterCover.addEventListener("click", () => {
    letterBook.classList.add("is-open");
  });
}

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

function resetCard() {
  stopMusic();
  if (bgMusic) {
    bgMusic.currentTime = 0;
  }
  introScreen.classList.remove("hidden", "fade-out");
  cardScreen.classList.add("hidden");
  if (letterBook) {
    letterBook.classList.remove("is-open");
  }
  document.querySelectorAll(".reveal.is-visible").forEach((el) => {
    el.classList.remove("is-visible");
  });
  window.scrollTo(0, 0);
}

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    resetCard();
  } else {
    window.scrollTo(0, 0);
  }
});
