// ===== SETTINGS (edit here) =====
const CONFIG = {
  year: 2027,           // promo runs 1–28 February of this year
  demoDay: 14,          // preview day 1–28; set to null to use the real date
  showDemoSelect: true, // set to false before release
  minBonus: 40, highBonus: 80,
  ticketsPerDay: 1,     // Grand Draw tickets for each claimed day
  demoBonusTickets: 5,  // demo only (e.g. referrals): 13 days + 5 = 18
  milestones: [7, 14, 21, 28]
};
const LINK = 'https://example.com/ref/CUPID-DEMO';
const STORE = 'cupid-claimed-' + CONFIG.year;

// ===== RULES (the server must repeat these checks) =====
function realDay() { // 0 = not started, 29 = ended
  const n = new Date(), m = n.getMonth();
  if (n.getFullYear() < CONFIG.year || (n.getFullYear() === CONFIG.year && m < 1)) return 0;
  if (n.getFullYear() === CONFIG.year && m === 1) return Math.min(n.getDate(), 29);
  return 29;
}
const today = () => demoDay ?? realDay();
const active = () => today() >= 1 && today() <= 28;
const claimedToday = () => claimed.has(today());
function streak() { // consecutive claimed days up to today (today may still be open)
  let d = Math.min(today(), 28), n = 0;
  if (!claimed.has(d)) d--;
  while (claimed.has(d)) { n++; d--; }
  return n;
}
function bestStreak() {
  let best = 0, n = 0;
  for (let d = 1; d <= 28; d++) { n = claimed.has(d) ? n + 1 : 0; best = Math.max(best, n); }
  return best;
}
const tickets = () => claimed.size * CONFIG.ticketsPerDay + (demoDay ? CONFIG.demoBonusTickets : 0);
const CODES = [
  'LOVE1', 'LOVE2', 'LOVE3', 'LOVE4', 'LOVE5', 'LOVE6', 'LOVE7',
  'LOVE8', 'LOVE9', 'LOVE10', 'LOVE11', 'LOVE12', 'LOVE13', 'LOVE14',
  'LOVE15', 'LOVE16', 'LOVE17', 'LOVE18', 'LOVE19', 'LOVE20', 'LOVE21',
  'LOVE22', 'LOVE23', 'LOVE24', 'LOVE25', 'LOVE26', 'LOVE27', 'LOVE28'
];
const code = () => CODES[today() - 1] || '';
const wager = () => (today() === 14 || today() === 28 ? 30 : 35);
function tier(a) {
  if (!active() || claimedToday() || a < CONFIG.minBonus) return null;
  return a < CONFIG.highBonus ? { pct: 50, fs: 100, spin: '0.20', max: '€1,000' }
                              : { pct: 100, fs: 150, spin: '0.40', max: '€1,500' };
}

// ===== STATE =====
let demoDay = CONFIG.demoDay, mode = 'all', logged = true, amt = 40, day = 1, pay = 'Card';
let current = 'offer', after = null, timer, lastDay, success = '';
let claimed = new Set();
function loadClaimed() {
  claimed = new Set();
  if (demoDay) { for (let d = 1; d < demoDay; d++) claimed.add(d); return; }
  try { claimed = new Set(JSON.parse(localStorage.getItem(STORE)) || []); } catch {}
}
function saveClaimed() {
  if (!demoDay) try { localStorage.setItem(STORE, JSON.stringify([...claimed])); } catch {}
}

// ===== VIEWS =====
const $ = s => document.querySelector(s);
const ic = (i, w = 150, h = 120) => `<svg width="${w}" height="${h}" aria-hidden="true"><use href="#${i}"/></svg>`;
const btn = (label, attr) => `<button class="lime full" ${attr}>${label}</button>`;
const list = a => `<ul>${a.map(x => `<li><b>${x[0]}</b><span>${x[1]}</span></li>`).join('')}</ul>`;
const rewards = { 7: '80 Free Spins', 14: 'Secret Mystery Box: 100 Free Spins', 21: '150 Free Spins (€0.20)', 28: 'Grand Finale Draw Entry' };
const streakList = () => list(CONFIG.milestones.map(n => [n + ' Days' + (bestStreak() >= n ? ' ✓' : ''), rewards[n] + ' • Wager x35']));
const summary = () => {
  const t = tier(amt);
  if (t) return `You get <b>€${amt + amt * t.pct / 100}</b> balance + <b>${t.fs} FS</b> (€${t.spin}/spin)<br>Wager x${wager()} • Max win ${t.max}`;
  return !active() ? 'No daily offer right now.' : claimedToday() ? 'Today’s code is already used. No bonus.' : `Deposit €${CONFIG.minBonus} or more to get the bonus.`;
};
const opts = () => [[40, '€40–€79', '100 FS (€0.20/spin) + 50% Bonus', '€1,000'], [80, '€80+', '150 FS (€0.40/spin) + 100% Bonus', '€1,500']]
  .map((o, i) => `<button class="opt" data-go="${o[0]}"><b>Option ${i + 1}: deposit ${o[1]}</b><br>${o[2]}<br>Wager x${wager()} • Max win ${o[3]} →</button>`).join('');
const views = {
  offer: () => !active() ? `<h2>${today() < 1 ? 'The vault opens on 1 February' : 'The promo has ended'}</h2>` :
    `${ic('gift', 200, 170)}<h2>Day ${today()} offer</h2>
    <div class="code">${logged ? code() + ' <button data-copy>COPY</button>' : '<span class="blur">••••••</span>'}</div>
    <p>🎰 Game of the Day: <b>Sweet Bonanza</b> (sample)</p>${claimedToday() ? '<p><b>Reward claimed ✓</b></p>' : opts()  + btn('DEPOSIT & CLAIM NOW', 'data-claim')}`,
  cashier: () => `<h2>💝 Cashier</h2><div class="row">${[40, 80, 150, 300].map(a => `<button class="${amt === a ? 'on' : ''}" data-amt="${a}">€${a}</button>`).join('')}</div><input id="sumIn" type="number" min="20" value="${amt}" aria-label="Deposit amount in euros"><div class="row">${['Card', 'Skrill', 'Crypto'].map(m => `<button class="${pay === m ? 'on' : ''}" data-pay="${m}">${m}</button>`).join('')}</div><input value="${active() && !claimedToday() ? code() : ''}" placeholder="Promo code" aria-label="Promo code" readonly><div class="sum" id="sum">${summary()}</div>${btn('DEPOSIT NOW', 'data-done')}<p>Demo only. No money is taken.</p>`,
  success: () => `${ic('gift', 200, 170)}<h2>Deposit of €${amt} complete!</h2><div class="sum">${success}</div>${btn('PLAY NOW', 'data-open="search"')}`,
  claimed: () => `${ic('bow', 220, 110)}<h2>Day ${day}</h2><p>${claimed.has(day) ? 'Reward claimed ✓' : 'This offer has expired.'}</p>${btn('OPEN TODAY’S VAULT', 'data-open="offer"')}`,
  locked: () => `${ic('lock', 130, 135)}<h2>Day ${day} is locked</h2><p>Opens on <b>${day} February</b>${today() >= 1 ? `, in ${day - today()} day(s)` : ''}.</p>`,
  finale: () => `${ic('safe', 220, 180)}<h2>€100,000 Grand Finale</h2><p>Draw on 28 February. </p>${today() === 28 && !claimedToday() ? '<div class="code">' + (logged ? code() + ' <button data-copy>COPY</button>' : '<span class="blur">••••••</span>') + '</div>' + opts() + btn('DEPOSIT & CLAIM NOW', 'data-claim') : btn('DEPOSIT NOW', 'data-claim')}`,
  streak: () => `<h2>🔥 Weekly Streak Bonus</h2><p>Your streak: <b>${streak()} days</b></p>${streakList()}`,
  winner: () => `${ic('chip', 120, 120)}<h2>Latest winners</h2>${list([['Jackpot_UK', '€500'], ['LuckyKiwi', '€200'], ['Spins_CA', '€310']])}<p>Sample data.</p>${btn('PLAY & WIN', 'data-claim')}`,
  refer: () => `${ic('gift', 200, 170)}<h2>Bring a friend, get €50</h2><p>Your friend registers and deposits €30+, you get €50 + 200 Free Spins.</p><input value="${LINK}" readonly aria-label="Referral link">${btn('COPY LINK', 'data-link')}`,
  account: () => `<h2>👤 My account</h2>${list([['Streak', streak() + ' days'], ['Claimed', claimed.size + ' / 28']])}${btn('DEPOSIT', 'data-claim')}<button class="full" data-logout style="margin-top:8px">Log out</button>`,
  auth: () => `${ic('heart', 90, 86)}<h2>Sign up to open the vault</h2><input type="email" placeholder="Email" aria-label="Email"><input type="password" placeholder="Password" aria-label="Password">${btn('CONTINUE (demo)', 'data-login')}`,
  search: () => `<h2>Games</h2><input id="find" placeholder="Search games" aria-label="Search games">${['Sweet Bonanza', 'Starburst', 'Book of Dead'].map(g => `<button class="opt" data-game="${g}">🎰 ${g}</button>`).join('')}`,
  terms: () => `<h2>Terms &amp; Conditions</h2><ol><li>Promo period: 1–28 February.</li><li>Each promo code is valid strictly for 24h (00:00–23:59), once per player.</li><li>Wagering is x35 standard, x25–x30 on Days 14 &amp; 28.</li><li>The referral reward is credited after the friend registers and deposits €30+.</li></ol><p>18+ only. Play responsibly.</p>`,
  how: () => `<h2>How it works</h2>${list([['1', 'Open today’s card'], ['2', 'Deposit with the code'], ['3', 'Keep your streak'], ['4', 'Win in the 28 Feb draw']])}`,
  board: () => `<h2>🏆 Leaderboard</h2>${list([['1. Jackpot_UK', '27 days'], ['2. LuckyKiwi', '24 days'], ['3. Spins_CA', '21 days'], ['You', claimed.size + ' days']])}`
};

// ===== ACTIONS =====
function toast(t) { const e = $('#toast'); e.textContent = t; try { e.hidePopover(); } catch {} try { e.showPopover(); } catch {} clearTimeout(timer); timer = setTimeout(() => { try { e.hidePopover(); } catch {} }, 2500); }
async function copy(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg); } catch { toast('Copy manually: ' + t); } }
function open(v) {
  if (!logged && ['cashier', 'account', 'refer'].includes(v)) { after = v; v = 'auth'; }
  current = v; $('#body').innerHTML = views[v](); if (!$('#dlg').open) $('#dlg').showModal();
}
function claim() { if (logged && active() && !claimedToday()) copy(code(), `Code ${code()} copied!`); open('cashier'); }
function deposit() {
  if (!(amt >= 20)) return toast('Minimum deposit is €20');
  success = summary();
  if (tier(amt)) { claimed.add(today()); saveClaimed(); }
  render(); open('success');
}

// ===== RENDER =====
function dayCard(d) {
  const t = today(), pink = d === 14;
  if (logged && claimed.has(d)) return `<button class="day claimed" data-day="${d}">DAY ${d}<svg class="bow" aria-hidden="true"><use href="#bow"/></svg><small>CLAIMED</small></button>`;
  if (d === t) return `<button class="day d14" data-open="offer">DAY ${d} ${ic(pink ? 'punlock' : 'open', 44, 55)}<small>TODAY</small></button>`;
  if (d < t) return `<button class="day missed" data-day="${d}">DAY ${d}<small>${logged ? 'MISSED' : 'ENDED'}</small></button>`;
  return `<button class="day locked" data-day="${d}">DAY ${d} 🔒${ic(pink ? 'plock' : 'lock', 52, 64)}</button>`;
}
function render() {
  const t = today(); lastDay = t; logged = mode !== 'out';
  document.querySelectorAll('[data-mode]').forEach(b => { b.classList.toggle('lime', b.dataset.mode === mode); b.setAttribute('aria-pressed', b.dataset.mode === mode); });
  $('#guest').hidden = mode !== 'all'; $('#auth').hidden = mode === 'in'; $('#user').hidden = !logged; $('#progress').hidden = !logged;
  $('#days').querySelectorAll('.day').forEach(e => e.remove());
  $('#days').insertAdjacentHTML('afterbegin', Array.from({ length: 27 }, (_, i) => dayCard(i + 1)).join(''));
  $('#today .badge').textContent = t < 1 ? 'STARTS 1 FEBRUARY' : t > 28 ? 'PROMO ENDED' : t === 14 ? 'DAY 14 • VALENTINE’S SPECIAL' : `DAY ${t} • TODAY`;
  $('#code').innerHTML = !active() ? '—' : logged ? `${code()} <button data-copy>COPY</button>` : '<span class="blur" aria-hidden="true">••••••</span>';
  $('#hint').textContent = !active() ? '' : !logged ? 'Sign up / Log in to reveal today’s secret code' : claimedToday() ? 'Claimed ✓ Come back tomorrow' : 'Valid today until 23:59';
  $('#progress b').textContent = streak() + ' / 28 Days';
  $('#progress .bar i').style.width = streak() / 28 * 100 + '%';
  document.querySelectorAll('.streak li').forEach((li, i) => {
    const n = CONFIG.milestones[i], done = logged && bestStreak() >= n;
    li.classList.toggle('done', done); li.querySelector('b').textContent = n + ' Days' + (done ? ' ✓' : '');
  });
  $('.finale .badge').textContent = t > 28 ? 'Draw closed' : t === 28 ? 'Draw day!' : t < 1 ? 'Draw on 28 February' : `${28 - t} days to go`;
}
function tick() {
  if (today() !== lastDay) render(); // new day: calendar updates by itself
  const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0);
  const s = Math.floor((m - n) / 1000);
  document.querySelectorAll('[data-time]').forEach(e => e.textContent = [s / 3600, s / 60 % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':'));
}

// ===== START: layout =====
$('#days').append($('.finale'));
const mark = (el, v) => { el.classList.add('click'); el.dataset.open = v; el.tabIndex = 0; };
mark($('#today'), 'offer'); mark($('.finale'), 'finale'); mark($('#progress'), 'account'); mark($('#refer').parentNode, 'refer'); mark($('.streak'), 'streak');
$('.feature').append($('.streak'));
$('#winners').innerHTML = [['Jackpot_UK', '€500'], ['LuckyKiwi', '€200'], ['Spins_CA', '€310']].map(w => `<li class="click" data-open="winner" tabindex="0"><b>${w[0]}</b><b style="color:#C6F800">${w[1]}</b></li>`).join('');
const winnersPanel = $('#winners').parentNode; winnersPanel.classList.add('wide'); $('#days').append(winnersPanel);
$('.grid>aside:last-child').remove();
if (CONFIG.showDemoSelect) {
  $('#modes').insertAdjacentHTML('beforeend', ` <select id="demo" aria-label="Demo day"><option value="">Real date</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}" ${demoDay === i + 1 ? 'selected' : ''}>Demo: ${i + 1} Feb</option>`).join('')}</select>`);
}

// ===== EVENTS =====
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-open]'); if (!t) return; const d = t.dataset;
  if (t.matches('.x')) $('#dlg').close();
  else if ('claim' in d || t.id === 'heroCta') claim();
  else if ('copy' in d) copy(code(), `Code ${code()} copied!`);
  else if ('link' in d) copy(LINK, 'Referral link copied!');
  else if (t.id === 'refer') open('refer');
  else if (d.day) { day = +d.day; open(day < today() || claimed.has(day) ? 'claimed' : 'locked'); }
  else if (d.go) { amt = +d.go; claim(); }
  else if (d.amt) { amt = +d.amt; open('cashier'); }
  else if (d.pay) { pay = d.pay; open('cashier'); }
  else if ('done' in d) deposit();
  else if ('login' in d) { mode = 'in'; render(); const v = after; after = null; if (v) open(v); else $('#dlg').close(); }
  else if ('logout' in d) { mode = 'out'; render(); $('#dlg').close(); }
  else if (d.game) { $('#dlg').close(); toast(d.game + ': game opens here'); }
  else if (d.mode) { mode = d.mode; render(); }
  else if (d.open) open(d.open);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-open]:not(button)')) e.target.click(); });
document.addEventListener('input', e => {
  if (e.target.id === 'sumIn') { amt = +e.target.value; $('#sum').innerHTML = summary(); }
  if (e.target.id === 'find') document.querySelectorAll('[data-game]').forEach(b => b.hidden = !b.dataset.game.toLowerCase().includes(e.target.value.toLowerCase()));
});
document.addEventListener('change', e => {
  if (e.target.id === 'demo') { demoDay = +e.target.value || null; loadClaimed(); render(); }
});
loadClaimed(); render(); tick(); setInterval(tick, 1000);
