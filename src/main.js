const MODES = [
  ['Data Delivery', '▣', 45, 'Find the Data Cube and deliver it to your base.', ['Routing', 'Data Cube', 'Pathfinding']],
  ['Network Tetris', '▦', 60, 'Clear packet lines and push garbage blocks to your rival.', ['Load', 'Optimization', 'Throughput']],
  ['Latency Lords', '◉', 60, 'Click latency pulses before they disappear.', ['Latency', 'Reaction', 'Ping']],
  ['Tank Protocol', '▲', 90, 'Control the arena with ricochet shots and boosts.', ['Protocol', 'Arena', 'Boost']],
  ['Optimum Quiz', '?', 45, 'Answer ecosystem questions faster than your opponent.', ['RLNC', 'Flexnode', 'Ecosystem']],
  ['Word Wars', 'Aa', 60, 'Collect network terms and fight for golden words.', ['Relay', 'Packet', 'Network']],
].map(([name, icon, duration, goal, terms]) => ({ name, icon, duration, goal, terms }));

const RANKS = ['Bronze Node', 'Silver Relay', 'Gold Router', 'Platinum Flexnode', 'Diamond Backbone', 'Master RLNC', 'Optimum Architect'];
const QUIZ = [
  { question: 'What does RLNC help optimize?', answers: ['Data transmission', 'Avatar colors', 'Sound volume'], correct: 0 },
  { question: 'What is a Flexnode in this concept?', answers: ['A network participant', 'A maze wall', 'A tank shell'], correct: 0 },
  { question: 'Which metric is central to Latency Lords?', answers: ['Reaction speed', 'Inventory size', 'Skin rarity'], correct: 0 },
];

const state = {
  screen: 'home',
  match: null,
  playerScore: 0,
  opponentScore: 0,
  timeLeft: 0,
  quizIndex: 0,
  pulse: { x: 48, y: 52, value: 3 },
  eventLog: ['Welcome to Optimum Arena. Press Play to start matchmaking.'],
  profile: { xp: 1240, rating: 980, credits: 320, wins: 7 },
  timers: [],
};

const $ = (selector) => document.querySelector(selector);
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];

function rank() {
  return RANKS[Math.min(RANKS.length - 1, Math.floor(state.profile.rating / 250))];
}

function addLog(message) {
  state.eventLog = [message, ...state.eventLog].slice(0, 6);
  renderLog();
}

function clearTimers() {
  state.timers.forEach(clearInterval);
  state.timers = [];
}

function startMatchmaking() {
  clearTimers();
  state.screen = 'queue';
  state.eventLog = ['Searching global network for a rival...'];
  render();
  setTimeout(() => addLog('No instant player found. AI fallback is warming up.'), 900);
  setTimeout(() => {
    const realPlayerFound = Math.random() > 0.45;
    const mode = pickRandom(MODES);
    state.match = { mode, ai: !realPlayerFound, opponent: realPlayerFound ? `Player-${randomInt(1000, 9999)}` : 'Optimum AI' };
    state.playerScore = 0;
    state.opponentScore = 0;
    state.quizIndex = 0;
    state.timeLeft = mode.duration;
    state.screen = 'match';
    addLog(`${mode.name} selected. ${realPlayerFound ? 'PvP opponent connected.' : 'AI match started; PvP search continues.'}`);
    render();
    runMatchTimers();
  }, 2200);
}

function runMatchTimers() {
  clearTimers();
  state.timers.push(setInterval(() => {
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) finishMatch();
    render();
  }, 1000));
  state.timers.push(setInterval(() => {
    state.opponentScore += randomInt(1, state.match.ai ? 5 : 4);
    if (Math.random() > 0.55) addLog(`${state.match.opponent} scored through ${pickRandom(state.match.mode.terms)}.`);
    render();
  }, 1800));
}

function scoreAction(multiplier = 1) {
  const gain = randomInt(3, 8) * multiplier;
  state.playerScore += gain;
  state.pulse = { x: randomInt(12, 88), y: randomInt(18, 82), value: randomInt(2, 5) };
  addLog(`You gained ${gain} points.`);
  render();
}

function answerQuiz(index) {
  const quiz = QUIZ[state.quizIndex % QUIZ.length];
  if (index === quiz.correct) {
    state.playerScore += 12;
    addLog('Correct answer: +12 points.');
  } else {
    state.opponentScore += 8;
    addLog('Wrong answer: opponent gets tempo.');
  }
  state.quizIndex += 1;
  render();
}

function finishMatch() {
  clearTimers();
  const won = state.playerScore >= state.opponentScore;
  const xp = won ? 90 : 45;
  const rating = won ? 28 : -12;
  const credits = won ? 35 : 18;
  state.profile.xp += xp;
  state.profile.rating = Math.max(0, state.profile.rating + rating);
  state.profile.credits += credits;
  state.profile.wins += won ? 1 : 0;
  state.screen = 'result';
  addLog(`${won ? 'Victory' : 'Defeat'}: +${xp} XP, ${rating > 0 ? '+' : ''}${rating} rating, +${credits} credits.`);
  render();
}

function renderHome() {
  $('#main-screen').innerHTML = `
    <div class="home-grid">
      <div class="headline">
        <p class="eyebrow">Fast PvP mini-games for the Optimum ecosystem</p>
        <h1>Play, route, react, compete.</h1>
        <p>Jump into 5–10 minute arena matches inspired by data delivery, latency, network load, RLNC knowledge, and competitive routing.</p>
        <button id="play" class="primary">🎮 Play</button>
      </div>
      <div class="profile-card">
        <div class="avatar">🧠</div>
        <h2>Optimum Pilot</h2>
        <p>${rank()}</p>
        <div class="stats-grid">
          <span><strong>${state.profile.xp}</strong> XP</span>
          <span><strong>${state.profile.rating}</strong> Rating</span>
          <span><strong>${state.profile.credits}</strong> Credits</span>
          <span><strong>${state.profile.wins}</strong> Wins</span>
        </div>
      </div>
    </div>`;
  $('#play').addEventListener('click', startMatchmaking);
}

function renderQueue() {
  $('#main-screen').innerHTML = `<div class="queue-panel"><div class="scanner">⚡</div><h2>Matchmaking across the Optimum network</h2><p>Looking for a real opponent. AI fallback will start if the queue is quiet.</p></div>`;
}

function renderMatch() {
  const { match, pulse } = state;
  const quiz = QUIZ[state.quizIndex % QUIZ.length];
  const isQuiz = match.mode.name === 'Optimum Quiz';
  $('#main-screen').innerHTML = `
    <div class="match-panel">
      <div class="match-header"><div><p class="eyebrow">${match.ai ? 'AI fallback match' : 'Live PvP match'}</p><h2>${match.mode.icon} ${match.mode.name}</h2><p>${match.mode.goal}</p></div><div class="timer">${state.timeLeft}s</div></div>
      <div class="scoreboard"><span>You <strong>${state.playerScore}</strong></span><span>${match.opponent} <strong>${state.opponentScore}</strong></span></div>
      <div class="arena ${match.mode.name.toLowerCase().replaceAll(' ', '-')}">
        ${isQuiz ? `<div class="quiz-box"><h3>${quiz.question}</h3>${quiz.answers.map((answer, index) => `<button data-answer="${index}">${answer}</button>`).join('')}</div>` : `<button class="pulse" style="left:${pulse.x}%;top:${pulse.y}%">+${pulse.value}</button>`}
      </div>
      <div class="action-row"><button data-action="1">Quick move</button><button data-action="2">Combo</button><button data-action="3">Golden play</button></div>
    </div>`;
  document.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => scoreAction(Number(button.dataset.action))));
  document.querySelector('.pulse')?.addEventListener('click', () => scoreAction(pulse.value));
  document.querySelectorAll('[data-answer]').forEach((button) => button.addEventListener('click', () => answerQuiz(Number(button.dataset.answer))));
}

function renderResult() {
  $('#main-screen').innerHTML = `<div class="result-panel"><h2>${state.playerScore >= state.opponentScore ? 'Victory secured' : 'Signal lost'}</h2><p>${state.match.mode.name} ended ${state.playerScore} : ${state.opponentScore} against ${state.match.opponent}.</p><button id="again" class="primary">🎮 Play again</button></div>`;
  $('#again').addEventListener('click', startMatchmaking);
}

function renderModes() {
  $('#mode-list').innerHTML = MODES.map((mode) => `<article class="mode-card ${state.match?.mode.name === mode.name ? 'active' : ''}"><b>${mode.icon}</b><div><strong>${mode.name}</strong><p>${mode.goal}</p></div></article>`).join('');
}

function renderLog() {
  $('#event-log').innerHTML = state.eventLog.map((item) => `<p>${item}</p>`).join('');
}

function render() {
  $('#rank').textContent = `🏆 ${rank()}`;
  renderModes();
  renderLog();
  if (state.screen === 'home') renderHome();
  if (state.screen === 'queue') renderQueue();
  if (state.screen === 'match') renderMatch();
  if (state.screen === 'result') renderResult();
}

render();
