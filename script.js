const TOTAL = 10;
let selectedTable = null;
let currentQ = 0;
let correctCount = 0;
let questions = [];
let wrongAnswers = [];

function buildSetup() {
  const sel = document.getElementById('table-select');
  for (let i = 1; i <= 20; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.onclick = () => selectTable(i, btn);
    sel.appendChild(btn);
  }
  buildRoadStripes();
  buildDots();
}

function buildRoadStripes() {
  const road = document.getElementById('road');
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('div');
    s.className = 'road-stripe';
    s.style.left = (i * 48 + 10) + 'px';
    road.insertBefore(s, road.firstChild);
  }
}

function buildDots() {
  const row = document.getElementById('dot-row');
  row.innerHTML = '';
  for (let i = 0; i < TOTAL; i++) {
    const d = document.createElement('div');
    d.className = 'dot';
    d.id = 'dot-' + i;
    d.textContent = i + 1;
    row.appendChild(d);
  }
}

/* Highlight current dot as active */
function setActiveDot(index) {
  document.querySelectorAll('.dot').forEach((d, i) => {
    if (!d.classList.contains('correct') && !d.classList.contains('wrong')) {
      d.classList.toggle('active', i === index);
    }
  });
}

/* Confetti burst */
function launchConfetti(count) {
  const colors = ['#5B4FCF','#FF6B6B','#FFD93D','#2ECC71','#FF9500','#9B8FFF','#FF8E8E'];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.width  = (Math.random() * 10 + 6) + 'px';
    el.style.height = (Math.random() * 10 + 6) + 'px';
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    el.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
    el.style.animationDelay    = (Math.random() * 0.8) + 's';
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }
}

function selectTable(n, btn) {
  selectedTable = n;
  document.querySelectorAll('#table-select button').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

function generateQuestions() {
  const pool = [];
  for (let b = 1; b <= 10; b++) pool.push(b);
  pool.sort(() => Math.random() - 0.5);
  const extra = [];
  for (let b = 1; b <= 10; b++) extra.push(b);
  extra.sort(() => Math.random() - 0.5);
  const combined = [...pool, ...extra].slice(0, TOTAL);
  return combined.map(b => ({ a: selectedTable, b: b, ans: selectedTable * b }));
}

function startGame() {
  if (!selectedTable) { alert('Please choose a multiplication table first!'); return; }
  currentQ = 0; correctCount = 0; wrongAnswers = [];
  questions = generateQuestions();
  document.getElementById('setup').classList.add('hidden');
  document.getElementById('win-screen').classList.add('hidden');
  document.getElementById('gameplay').classList.remove('hidden');
  document.getElementById('table-display').textContent = selectedTable;
  document.getElementById('correct-count').textContent = 0;
  document.getElementById('car-container').style.transition = 'none';
  document.getElementById('car-container').style.left = '0%';
  document.getElementById('progress-fill').style.width = '0';
  setTimeout(() => {
    document.getElementById('car-container').style.transition = 'left 0.7s cubic-bezier(.4,0,.2,1)';
  }, 60);
  buildDots();
  document.getElementById('feedback').textContent = '';
  document.getElementById('feedback').className = '';
  nextQuestion();
}

function nextQuestion() {
  const input = document.getElementById('answer-input');
  input.value = '';
  input.disabled = false;
  document.getElementById('submit-btn').disabled = false;
  document.getElementById('feedback').textContent = '';
  document.getElementById('feedback').className = '';
  const q = questions[currentQ];
  document.getElementById('question').textContent = q.a + ' × ' + q.b + ' = ?';
  document.getElementById('q-count').textContent = (currentQ + 1) + '/' + TOTAL;
  setActiveDot(currentQ);
  setTimeout(() => input.focus(), 50);
}

function submitAnswer() {
  const input = document.getElementById('answer-input');
  const val = parseInt(input.value);
  if (isNaN(val) || input.value.trim() === '') { input.focus(); return; }
  input.disabled = true;
  document.getElementById('submit-btn').disabled = true;

  const q = questions[currentQ];
  const isCorrect = (val === q.ans);
  const dot = document.getElementById('dot-' + currentQ);

  if (isCorrect) {
    correctCount++;
    dot.classList.remove('active');
    dot.classList.add('correct');
    dot.textContent = '✓';
    const cv = document.getElementById('correct-count');
    cv.textContent = correctCount;
    cv.classList.remove('bump');
    void cv.offsetWidth; // reflow to restart animation
    cv.classList.add('bump');
    showFeedback(true, null, null);
    moveCar(correctCount);
  } else {
    dot.classList.remove('active');
    dot.classList.add('wrong');
    dot.textContent = '✗';
    wrongAnswers.push({ q: q.a + ' × ' + q.b, correct: q.ans, given: val });
    showFeedback(false, q.ans, val);
  }

  currentQ++;
  if (currentQ >= TOTAL) {
    setTimeout(showEnd, 1300);
  } else {
    setTimeout(nextQuestion, 1400);
  }
}

function showFeedback(correct, rightAns, givenAns) {
  const fb = document.getElementById('feedback');
  if (correct) {
    fb.textContent = '🎉 Correct! Your car moves forward!';
    fb.className = 'correct';
  } else {
    fb.textContent = '❌ Wrong! You typed ' + givenAns + ' — the correct answer is ' + rightAns + '. Score: ' + correctCount + '/' + currentQ;
    fb.className = 'wrong';
  }
}

function moveCar(n) {
  const pct = (n / TOTAL) * 78;
  document.getElementById('car-container').style.left = pct + '%';
  document.getElementById('progress-fill').style.width = ((n / TOTAL) * 100) + '%';
}

function showEnd() {
  document.getElementById('gameplay').classList.add('hidden');
  const win = document.getElementById('win-screen');
  win.classList.remove('hidden');
  const pct = Math.round((correctCount / TOTAL) * 100);
  let emoji = correctCount === TOTAL ? '🏆' : correctCount >= 7 ? '🌟' : correctCount >= 5 ? '😊' : '💪';
  let title = correctCount === TOTAL ? 'Perfect! You reached the finish line!' :
              correctCount >= 7 ? 'Great race! Almost there!' :
              correctCount >= 5 ? 'Good job! Keep it up!' :
              'Good effort! Keep practising!';
  let msg = 'You answered ' + correctCount + ' out of ' + TOTAL + ' correctly (' + pct + '%).';
  document.getElementById('win-emoji').textContent = emoji;
  document.getElementById('win-title').textContent = title;
  document.getElementById('win-msg').textContent = msg;
  document.getElementById('final-score').textContent = '🏅 Final Score: ' + correctCount + ' / ' + TOTAL;

  const wl = document.getElementById('wrong-list');
  if (wrongAnswers.length > 0) {
    let html = '<h3>📝 Questions to review:</h3>';
    wrongAnswers.forEach(w => {
      html += '<div class="wrong-item">'
            + '<span>' + w.q + ' = <strong>' + w.correct + '</strong></span>'
            + '<span style="opacity:0.7">you wrote ' + w.given + '</span>'
            + '</div>';
    });
    wl.innerHTML = html;
  } else {
    wl.innerHTML = '<p style="text-align:center;color:#1a6b3a;font-weight:700;font-size:16px;">🎊 No mistakes — perfect round!</p>';
  }

  // Launch confetti based on score
  const burst = correctCount === TOTAL ? 120 : correctCount >= 7 ? 70 : correctCount >= 5 ? 40 : 20;
  launchConfetti(burst);
}

function resetGame() {
  document.getElementById('win-screen').classList.add('hidden');
  document.getElementById('gameplay').classList.add('hidden');
  document.getElementById('setup').classList.remove('hidden');
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') {
    const sb = document.getElementById('submit-btn');
    if (!sb.disabled && !document.getElementById('gameplay').classList.contains('hidden')) {
      submitAnswer();
    }
  }
});

buildSetup();
