const scoreEl = document.getElementById('score');
const timeEl = document.getElementById('time');
const livesEl = document.getElementById('lives');
const messageEl = document.querySelector('.message');
const progressFill = document.getElementById('progress-fill');
const startBtn = document.querySelector('.start-btn');
const playAgainBtn = document.querySelector('.play-again-btn');
const resetBtn = document.querySelector('.reset-btn');
const howBtn = document.querySelector('.how-btn');
const closeHowBtn = document.querySelector('.close-how-btn');
const resultModal = document.querySelector('.result-modal');
const howModal = document.querySelector('.how-modal');
const resultTitle = document.getElementById('result-title');
const resultDetails = document.querySelector('.result-details');
const buttons = Array.from(document.querySelectorAll('.grid button'));

const GOAL_CANS = 5;
let score = 0;
let timeLeft = 30;
let lives = 3;
let collected = 0;
let timerId = null;
let gameActive = false;

function createTileLayout() {
  const tiles = [
    ...Array(GOAL_CANS).fill('can'),
    ...Array(3).fill('dirty'),
    'empty',
  ];
  return tiles.sort(() => Math.random() - 0.5);
}

function resetBoard() {
  buttons.forEach(button => {
    button.disabled = true;
    button.className = '';
    button.textContent = '';
    button.dataset.type = '';
    button.setAttribute('aria-label', 'Hidden tile');
  });
}

function assignTiles() {
  const layout = createTileLayout();
  buttons.forEach((button, index) => {
    button.dataset.type = layout[index];
    button.disabled = false;
  });
}

function revealButton(button) {
  const type = button.dataset.type;

  if (type === 'can') {
    button.textContent = '💧';
    button.classList.add('can');
    button.setAttribute('aria-label', 'Clean water');
  } else if (type === 'dirty') {
    button.textContent = '☁️';
    button.classList.add('dirty');
    button.setAttribute('aria-label', 'Pollution');
  } else {
    button.textContent = '🌊';
    button.classList.add('empty');
    button.setAttribute('aria-label', 'Empty tile');
  }

  button.disabled = true;
}

function updateUI() {
  scoreEl.textContent = score;
  timeEl.textContent = `${timeLeft}s`;
  livesEl.textContent = lives;
  progressFill.style.width = `${Math.min(100, (collected / GOAL_CANS) * 100)}%`;
  progressFill.style.backgroundColor = collected >= GOAL_CANS ? '#2ebf5e' : '#2e9bd6';
}

function setMessage(text) {
  messageEl.textContent = text;
}

function handleTileClick(button) {
  if (!gameActive || button.disabled) {
    return;
  }

  revealButton(button);
  const type = button.dataset.type;

  if (type === 'can') {
    score += 10;
    collected += 1;
    setMessage('Nice! Clean water collected.');
  } else if (type === 'dirty') {
    lives -= 1;
    score = Math.max(0, score - 5);
    setMessage('Oops! Pollution cost you 5 points and 1 life.');
  } else {
    setMessage('No water here. Keep searching.');
  }

  updateUI();

  if (collected >= GOAL_CANS) {
    endGame(true);
  } else if (lives <= 0) {
    endGame(false);
  }
}

function tick() {
  if (!gameActive) {
    return;
  }

  timeLeft -= 1;
  updateUI();

  if (timeLeft <= 0) {
    endGame(false);
  }
}

function revealRemainingTiles() {
  buttons.filter(button => !button.disabled).forEach(revealButton);
}

function showResult(won) {
  resultModal.classList.remove('hidden');
  resultTitle.textContent = won ? 'You Did It!' : 'Game Over';
  resultDetails.textContent = `Final score: ${score} · Water cans: ${collected}/${GOAL_CANS} · Lives left: ${lives}`;
  if (won) {
    resultTitle.textContent = 'Mission Complete!';
  }
}

function hideResult() {
  resultModal.classList.add('hidden');
}

function resetGameState() {
  clearInterval(timerId);
  score = 0;
  timeLeft = 30;
  lives = 3;
  collected = 0;
  gameActive = false;

  resetBoard();
  updateUI();
  hideResult();

  startBtn.textContent = 'Start Game';
  startBtn.disabled = false;
  setMessage('Game reset. Press Start to begin again.');
}

function celebrateWin() {
  const emojis = ['💧', '🎉', '💛', '🚰'];

  for (let i = 0; i < 30; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.4}s`;
    piece.style.animationDuration = `${1.2 + Math.random()}s`;

    document.body.appendChild(piece);

    setTimeout(() => {
      piece.remove();
    }, 2500);
  }
}

function showHowToPlay() {
  howModal.classList.remove('hidden');
}

function hideHowToPlay() {
  howModal.classList.add('hidden');
}

function endGame(won) {
  clearInterval(timerId);
  gameActive = false;
  buttons.forEach(button => (button.disabled = true));

  if (won) {
    setMessage(`Goal reached! You collected ${collected} water cans.`);
    celebrateWin();
  } else if (lives <= 0) {
    setMessage('Game over — pollution cost too many lives.');
    revealRemainingTiles();
  } else {
    setMessage('Time is up! Try again to help the community.');
    revealRemainingTiles();
  }

  startBtn.disabled = false;
  showResult(won);
}

function startGame() {
  hideResult();
  clearInterval(timerId);

  score = 0;
  timeLeft = 30;
  lives = 3;
  collected = 0;
  gameActive = true;

  resetBoard();
  assignTiles();
  updateUI();

  setMessage('Game started! Collect all 5 water cans.');
  startBtn.textContent = 'Restart Game';
  startBtn.disabled = false;

  timerId = setInterval(tick, 1000);
}

startBtn.addEventListener('click', startGame);
playAgainBtn.addEventListener('click', startGame);
resetBtn.addEventListener('click', resetGameState);
howBtn.addEventListener('click', showHowToPlay);
closeHowBtn.addEventListener('click', hideHowToPlay);

buttons.forEach(button => {
  button.addEventListener('click', () => handleTileClick(button));
});

resetBoard();
setMessage('Press Start to begin the clean water challenge.');
updateUI();
