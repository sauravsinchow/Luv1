/* ================================================================
   ROMANTIC SNOOPY-INSPIRED WEBSITE · script.js
   Pure vanilla JS — no frameworks, no dependencies
   ================================================================ */

/* ── SCREEN MANAGEMENT ─────────────────────────────────────────── */

const screens = {
  home:   document.getElementById('screen-home'),
  no:     document.getElementById('screen-no'),
  gifts:  document.getElementById('screen-gifts'),
  music:  document.getElementById('screen-music'),
  love:   document.getElementById('screen-love'),
  final:  document.getElementById('screen-final'),
};

let currentScreen = 'home';

function showScreen(name) {
  const prev = screens[currentScreen];
  const next = screens[name];
  if (!next || name === currentScreen) return;

  // Fade out current
  prev.classList.remove('active');

  // Slight delay so CSS transition plays before new screen appears on top
  setTimeout(() => {
    next.classList.add('active');
    next.scrollTop = 0;
  }, 60);

  currentScreen = name;
}

/* ── STARS BACKGROUND ──────────────────────────────────────────── */

function createStars() {
  const container = document.getElementById('stars-container');
  const count = window.innerWidth < 600 ? 55 : 90;

  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';

    const size = Math.random() * 4 + 2;
    const x    = Math.random() * 100;
    const y    = Math.random() * 100;
    const dur  = (Math.random() * 5 + 3).toFixed(1);
    const del  = (Math.random() * 6).toFixed(1);
    const op   = (Math.random() * 0.5 + 0.3).toFixed(2);
    const drift= -(Math.random() * 12 + 4).toFixed(0);

    Object.assign(star.style, {
      width:  size + 'px',
      height: size + 'px',
      left:   x + '%',
      top:    y + '%',
    });
    star.style.setProperty('--dur',   dur + 's');
    star.style.setProperty('--delay', del + 's');
    star.style.setProperty('--op',    op);
    star.style.setProperty('--drift', drift + 'px');

    container.appendChild(star);
  }
}

/* ── HOME SCREEN ───────────────────────────────────────────────── */

document.getElementById('btn-yes-home').addEventListener('click', () => {
  showScreen('gifts');
});

document.getElementById('btn-no-home').addEventListener('click', () => {
  showScreen('no');
});

/* ── NO SCREEN ─────────────────────────────────────────────────── */

document.getElementById('btn-tryagain').addEventListener('click', () => {
  showScreen('home');
});

/* ── GIFTS SCREEN ──────────────────────────────────────────────── */

document.getElementById('btn-back-gifts').addEventListener('click', () => {
  showScreen('home');
});

// Gift 1 → Love Letter
const gift1 = document.getElementById('gift-1');
gift1.addEventListener('click', openLetter);
gift1.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openLetter(); });

// Gift 2 → Music Player (autoplay on open)
const gift2 = document.getElementById('gift-2');
gift2.addEventListener('click', () => {
  showScreen('music');
  startMusicNotes();
  // Small delay so the screen is visible before play
  setTimeout(() => setPlayState(true), 300);
});
gift2.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { showScreen('music'); startMusicNotes(); setTimeout(() => setPlayState(true), 300); } });

// Gift 3 → Why I Love You
const gift3 = document.getElementById('gift-3');
gift3.addEventListener('click', () => {
  showScreen('love');
  goToCard(0);
});
gift3.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { showScreen('love'); goToCard(0); } });

/* ── LOVE LETTER MODAL ─────────────────────────────────────────── */

const letterModal = document.getElementById('modal-letter');

function openLetter() {
  letterModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLetter() {
  letterModal.classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('close-letter').addEventListener('click', closeLetter);
document.getElementById('letter-overlay').addEventListener('click', closeLetter);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && letterModal.classList.contains('open')) closeLetter(); });

/* ── MUSIC PLAYER ──────────────────────────────────────────────── */

const audio         = document.getElementById('audio-player');
const btnPlay       = document.getElementById('btn-play');
const iconPlay      = document.getElementById('icon-play');
const iconPause     = document.getElementById('icon-pause');
const progressFill  = document.getElementById('progress-fill');
const progressThumb = document.getElementById('progress-thumb');
const progressBar   = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const totalTimeEl   = document.getElementById('total-time');
const vinyl         = document.getElementById('vinyl-disc');

let isPlaying = false;

function formatTime(sec) {
  if (isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function setPlayState(playing) {
  isPlaying = playing;
  iconPlay.style.display  = playing ? 'none' : 'block';
  iconPause.style.display = playing ? 'block' : 'none';

  if (playing) {
    vinyl.classList.add('spinning');
    audio.play().catch(() => {/* autoplay blocked — user must interact */});
  } else {
    vinyl.classList.remove('spinning');
    audio.pause();
  }
}

btnPlay.addEventListener('click', () => setPlayState(!isPlaying));

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width = pct + '%';
  progressThumb.style.left = pct + '%';
  progressBar.setAttribute('aria-valuenow', Math.round(pct));
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  totalTimeEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  setPlayState(false);
  audio.currentTime = 0;
  progressFill.style.width = '0%';
  progressThumb.style.left = '0%';
});

// Seek on progress bar click
progressBar.addEventListener('click', e => {
  if (!audio.duration) return;
  const rect = progressBar.getBoundingClientRect();
  const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  audio.currentTime = pct * audio.duration;
});

// Keyboard seek on progress bar
progressBar.addEventListener('keydown', e => {
  if (!audio.duration) return;
  if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
  if (e.key === 'ArrowLeft')  audio.currentTime = Math.max(0, audio.currentTime - 5);
});

audio.volume = 1.0;

// Stop music when leaving music screen
document.getElementById('btn-back-music').addEventListener('click', () => {
  setPlayState(false);
  clearInterval(notesInterval);
  notesInterval = null;
  document.getElementById('notes-container').innerHTML = '';
  showScreen('gifts');
});

/* Floating music notes */
let notesInterval = null;

function spawnNote() {
  const container = document.getElementById('notes-container');
  const notes     = ['♩', '♪', '♫', '♬', '🎵', '🎶'];
  const note      = document.createElement('div');
  note.className  = 'music-note';
  note.textContent = notes[Math.floor(Math.random() * notes.length)];
  note.style.left = Math.random() * 90 + '%';
  note.style.setProperty('--nsz',    (Math.random() * 1.2 + 0.9) + 'rem');
  note.style.setProperty('--ndur',   (Math.random() * 3 + 3) + 's');
  note.style.setProperty('--ndelay', '0s');
  note.style.setProperty('--nrot',   (Math.random() * 60 - 30) + 'deg');
  container.appendChild(note);
  setTimeout(() => note.remove(), 7000);
}

function startMusicNotes() {
  if (notesInterval) return;
  notesInterval = setInterval(spawnNote, 800);
}

/* ── LOVE CAROUSEL ─────────────────────────────────────────────── */

const track    = document.getElementById('carousel-track');
const cards    = Array.from(track.querySelectorAll('.love-card'));
const dotsWrap = document.getElementById('carousel-dots');
const btnPrev  = document.getElementById('btn-prev');
const btnNext  = document.getElementById('btn-next');

let currentCard = 0;
let touchStartX = 0;
let touchEndX   = 0;

// Build dots
cards.forEach((_, i) => {
  const dot = document.createElement('div');
  dot.className = 'dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', `Card ${i + 1}`);
  dot.addEventListener('click', () => goToCard(i));
  dotsWrap.appendChild(dot);
});

function goToCard(index) {
  currentCard = Math.max(0, Math.min(cards.length - 1, index));
  track.style.transform = `translateX(-${currentCard * 100}%)`;

  // Update dots
  dotsWrap.querySelectorAll('.dot').forEach((d, i) => {
    d.classList.toggle('active', i === currentCard);
  });

  // Update nav buttons
  btnPrev.disabled = currentCard === 0;
  btnNext.disabled = currentCard === cards.length - 1;

  // If on the last love card, show final question after a delay
  if (currentCard === cards.length - 1) {
    setTimeout(() => showFinalQuestion(), 6000);
  }
}

function showFinalQuestion() {
  showScreen('final');
}

btnPrev.addEventListener('click', () => goToCard(currentCard - 1));
btnNext.addEventListener('click', () => goToCard(currentCard + 1));

// Touch / swipe support
track.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
track.addEventListener('touchend',   e => {
  touchEndX = e.changedTouches[0].screenX;
  const diff = touchStartX - touchEndX;
  if (Math.abs(diff) > 40) {
    goToCard(diff > 0 ? currentCard + 1 : currentCard - 1);
  }
});

// Keyboard navigation for carousel
document.addEventListener('keydown', e => {
  if (currentScreen !== 'love') return;
  if (e.key === 'ArrowRight') goToCard(currentCard + 1);
  if (e.key === 'ArrowLeft')  goToCard(currentCard - 1);
});

document.getElementById('btn-back-love').addEventListener('click', () => {
  goToCard(0);
  showScreen('gifts');
});

/* ── FINAL QUESTION SCREEN ─────────────────────────────────────── */

document.getElementById('btn-back-final').addEventListener('click', () => {
  resetFinalScreen();
  showScreen('gifts');
});

const btnYesFinal   = document.getElementById('btn-yes-final');
const btnNoFinal    = document.getElementById('btn-no-final');
const questionWrap  = document.querySelector('.final-question-wrap');
const celebration   = document.getElementById('celebration');

btnYesFinal.addEventListener('click', () => {
  questionWrap.style.display = 'none';
  celebration.classList.remove('hidden');
  celebration.classList.add('visible');
  launchCelebration();
});

// "Yes (but in red)" also triggers celebration
btnNoFinal.addEventListener('click', () => {
  questionWrap.style.display = 'none';
  celebration.classList.remove('hidden');
  celebration.classList.add('visible');
  launchCelebration();
});

function resetFinalScreen() {
  questionWrap.style.display = '';
  celebration.classList.remove('visible');
  celebration.classList.add('hidden');
  document.getElementById('confetti-container').innerHTML = '';
  document.getElementById('hearts-container').innerHTML   = '';
}

/* ── CELEBRATION EFFECTS ───────────────────────────────────────── */

function launchCelebration() {
  spawnConfetti();
  spawnFloatingHearts();
}

function spawnConfetti() {
  const container = document.getElementById('confetti-container');
  const colors    = ['#ff6b9d','#ffb3c6','#d4b8ff','#b8e0ff','#b8f0d8','#ffd700','#ff9f43'];
  const count     = 120;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const isCircle = Math.random() > 0.6;
    piece.style.left   = Math.random() * 100 + '%';
    piece.style.setProperty('--cc',    colors[Math.floor(Math.random() * colors.length)]);
    piece.style.setProperty('--cw',    (Math.random() * 8 + 5) + 'px');
    piece.style.setProperty('--ch',    (Math.random() * 12 + 6) + 'px');
    piece.style.setProperty('--cr',    isCircle ? '50%' : '2px');
    piece.style.setProperty('--cdur',  (Math.random() * 2 + 2.5) + 's');
    piece.style.setProperty('--cdelay',(Math.random() * 1.5) + 's');
    piece.style.setProperty('--crot',  (Math.random() * 720 - 360) + 'deg');
    piece.style.setProperty('--cdx',   (Math.random() * 120 - 60) + 'px');
    container.appendChild(piece);
  }
  setTimeout(() => container.innerHTML = '', 5000);
}

function spawnFloatingHearts() {
  const container = document.getElementById('hearts-container');
  const emojis    = ['❤️','💕','💖','💗','💓','💞','✨','🌟'];
  const count     = 30;

  for (let i = 0; i < count; i++) {
    const heart = document.createElement('div');
    heart.className  = 'float-heart';
    heart.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    heart.style.left = Math.random() * 95 + '%';
    heart.style.setProperty('--sz',     (Math.random() * 1.6 + 0.9) + 'rem');
    heart.style.setProperty('--fdur',   (Math.random() * 3 + 2.5) + 's');
    heart.style.setProperty('--fdelay', (Math.random() * 2) + 's');
    heart.style.setProperty('--rot',    (Math.random() * 60 - 30) + 'deg');
    container.appendChild(heart);
  }
  setTimeout(() => container.innerHTML = '', 7000);
}

/* ── GIFT CARD CLICK ANIMATION ─────────────────────────────────── */

[gift1, gift2, gift3].forEach(card => {
  card.addEventListener('mousedown', () => { card.style.transform = 'scale(0.95)'; });
  card.addEventListener('mouseup',   () => { card.style.transform = ''; });
  card.addEventListener('mouseleave',() => { card.style.transform = ''; });
});

/* ── INIT ──────────────────────────────────────────────────────── */

createStars();
goToCard(0); // initialize carousel state
