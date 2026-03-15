/* ==========================================================
   LIFELINE – Influencer & Volunteer Portal  main.js
   ========================================================== */

/* ---- UTILS ---- */
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

/* ---- SIDEBAR & SECTION ---- */
window.toggleSidebar = function () {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebar').classList.toggle('collapsed');
    document.getElementById('mainWrap').classList.toggle('expanded');
};

const TITLES = { dashboard: 'Dashboard', feed: 'Emergency Requests', tasks: 'Volunteer Tasks', amplify: 'Amplify Requests', impact: 'Impact Dashboard', profile: 'Profile & Leaderboard' };
window.show = function (id, link) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const s = document.getElementById('sec-' + id); if (s) s.classList.add('active');
    if (link) link.classList.add('active');
    const t = document.getElementById('topTitle'); if (t) t.textContent = TITLES[id] || id;
    // trigger counters on new section
    s && s.querySelectorAll('[data-count]').forEach(animCounter);
    return false;
};

/* ---- CLOCK ---- */
(function () {
    const el = document.getElementById('clock'); if (!el) return;
    function tick() { el.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
    tick(); setInterval(tick, 1000);
})();

/* ---- TICKER ---- */
(function () {
    const el = document.getElementById('ticker'); if (!el) return;
    const items = [
        '🚨 URGENT: ICU bed needed · AIIMS New Delhi',
        '💧 O− blood required · Safdarjung Hospital · Delhi',
        '🚑 Ambulance dispatched · NH-48 Gurugram',
        '🛏️ Surgery bed available · Max Super Specialty · Saket',
        '🚨 URGENT: Cardiac ICU slot · Rajouri Garden',
        '💧 Platelet donors needed · Fortis Shalimar Bagh',
        '🚑 Neonatal transport · Dwarka Sector 7',
        '🛏️ Maternity bed available · Apollo Jasola',
    ];
    // Double for seamless loop
    const doubled = [...items, ...items];
    doubled.forEach(t => { const sp = document.createElement('span'); sp.innerHTML = t; el.appendChild(sp); });
})();

/* ---- ANIMATED COUNTERS ---- */
function animCounter(el) {
    if (el.dataset.done) return; el.dataset.done = '1';
    const target = +el.dataset.count, dur = 1600, start = performance.now();
    function step(now) {
        const p = Math.min((now - start) / dur, 1), ease = 1 - Math.pow(1 - p, 4);
        const val = Math.floor(ease * target);
        el.textContent = val >= 1000 ? val.toLocaleString() : val;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
}
// Auto-trigger counters on visible cards
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.querySelectorAll('[data-count]').forEach(animCounter);
    });
}, { threshold: .1 });
document.querySelectorAll('.qs-card,.impact-kpi-card,.an-card').forEach(c => io.observe(c));
// Dashboard counters
setTimeout(() => document.querySelectorAll('#sec-dashboard [data-count]').forEach(animCounter), 200);

/* ---- IMPACT RING CHART ---- */
(function () {
    const c = document.getElementById('ringCanvas'); if (!c) return;
    const ctx = c.getContext('2d');
    const score = 94, total = 100;
    const ang = (score / total) * Math.PI * 2;
    // Background ring
    ctx.beginPath(); ctx.arc(70, 70, 56, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,194,255,0.1)'; ctx.lineWidth = 12; ctx.stroke();
    // Score ring
    const grd = ctx.createLinearGradient(0, 0, 140, 140);
    grd.addColorStop(0, '#00c2ff'); grd.addColorStop(1, '#00e5a0');
    ctx.beginPath(); ctx.arc(70, 70, 56, -Math.PI / 2, -Math.PI / 2 + ang);
    ctx.strokeStyle = grd; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.shadowBlur = 12; ctx.shadowColor = '#00c2ff';
    ctx.stroke(); ctx.shadowBlur = 0;
})();

/* ---- ACTIVITY CHART ---- */
(function () {
    const c = document.getElementById('activityChart'); if (!c) return;
    c.width = c.parentElement.offsetWidth || 600; c.height = 120;
    const ctx = c.getContext('2d'), W = c.width, H = c.height, pad = 20;
    const data = Array.from({ length: 30 }, () => Math.floor(3 + Math.random() * 14));
    const maxV = Math.max(...data) + 2, step = (W - pad * 2) / data.length;
    // Area fill
    const ag = ctx.createLinearGradient(0, pad, 0, H);
    ag.addColorStop(0, 'rgba(0,194,255,0.18)'); ag.addColorStop(1, 'rgba(0,194,255,0)');
    ctx.beginPath();
    data.forEach((v, i) => { const x = pad + step * i, y = pad + (H - pad * 2) * (1 - v / maxV); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.lineTo(pad + step * (data.length - 1), H); ctx.lineTo(pad, H); ctx.closePath();
    ctx.fillStyle = ag; ctx.fill();
    // Line
    ctx.beginPath(); ctx.strokeStyle = '#00c2ff'; ctx.lineWidth = 2;
    ctx.shadowBlur = 8; ctx.shadowColor = '#00c2ff';
    data.forEach((v, i) => { const x = pad + step * i, y = pad + (H - pad * 2) * (1 - v / maxV); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.stroke(); ctx.shadowBlur = 0;
})();

/* ---- DASHBOARD MINI REQUESTS ---- */
const REQ_DATA = [
    { icon: '🫀', type: 'icu', typeLabel: 'ICU', cls: 'rtc-icu', title: 'Cardiac ICU Needed', hospital: 'AIIMS New Delhi', loc: 'Connaught Place', urgency: 'high', ucCls: 'uc-high', ucLabel: '🔴 High', time: '2m ago' },
    { icon: '💧', type: 'blood', typeLabel: 'BLOOD', cls: 'rtc-blood', title: 'O− Blood Required', hospital: 'Safdarjung', loc: 'New Delhi', urgency: 'high', ucCls: 'uc-high', ucLabel: '🔴 High', time: '5m ago' },
    { icon: '🚑', type: 'ambulance', typeLabel: 'AMB', cls: 'rtc-ambulance', title: 'Ambulance Needed', hospital: 'Max Super', loc: 'NH-48, Gurugram', urgency: 'high', ucCls: 'uc-high', ucLabel: '🔴 High', time: '8m ago' },
    { icon: '🛏️', type: 'bed', typeLabel: 'BED', cls: 'rtc-bed', title: 'Surgical Bed Request', hospital: 'Apollo Hospitals', loc: 'Jasola, Delhi', urgency: 'med', ucCls: 'uc-med', ucLabel: '🟡 Medium', time: '12m ago' },
    { icon: '🫀', type: 'icu', typeLabel: 'ICU', cls: 'rtc-icu', title: 'Neonatal ICU Slot', hospital: 'Fortis', loc: 'Shalimar Bagh', urgency: 'high', ucCls: 'uc-high', ucLabel: '🔴 High', time: '15m ago' },
    { icon: '💧', type: 'blood', typeLabel: 'BLOOD', cls: 'rtc-blood', title: 'Platelet Donors Needed', hospital: 'Medanta', loc: 'Gurugram', urgency: 'med', ucCls: 'uc-med', ucLabel: '🟡 Medium', time: '20m ago' },
    { icon: '🚑', type: 'ambulance', typeLabel: 'AMB', cls: 'rtc-ambulance', title: 'Stroke Patient Transport', hospital: 'Sir Ganga Ram', loc: 'Rajinder Nagar', urgency: 'high', ucCls: 'uc-high', ucLabel: '🔴 High', time: '22m ago' },
    { icon: '🛏️', type: 'bed', typeLabel: 'BED', cls: 'rtc-bed', title: 'Maternity Ward Bed', hospital: 'Apollo Hospitals', loc: 'Jasola', urgency: 'low', ucCls: 'uc-low', ucLabel: '🟢 Normal', time: '30m ago' },
];

(function buildDashMiniReqs() {
    const el = document.getElementById('dashMiniReqs'); if (!el) return;
    REQ_DATA.slice(0, 4).forEach(r => {
        el.innerHTML += `<div class="mini-req">
      <span class="mr-icon">${r.icon}</span>
      <div class="mr-body"><div class="mr-title">${r.title}</div><div class="mr-sub">📍 ${r.loc} · 🏥 ${r.hospital}</div></div>
      <span class="urgency-chip ${r.ucCls}">${r.ucLabel}</span>
    </div>`;
    });
})();

/* ---- EMERGENCY FEED ---- */
(function buildReqFeed() {
    const el = document.getElementById('reqFeedGrid'); if (!el) return;
    el.className = 'req-feed-grid';
    REQ_DATA.forEach((r, idx) => {
        const urgPct = r.urgency === 'high' ? 90 : r.urgency === 'med' ? 60 : 30;
        const card = document.createElement('div');
        card.className = `req-card${r.urgency === 'high' ? ' urgent-card' : ''}`;
        card.dataset.type = r.type;
        card.style.animationDelay = (idx * 0.07) + 's';
        card.innerHTML = `
      <div class="req-card-header">
        <span class="req-type-chip ${r.cls}">${r.typeLabel}</span>
        <span class="req-time">🕐 ${r.time}</span>
      </div>
      <div class="req-card-title">${r.icon} ${r.title}</div>
      <div class="req-card-meta">
        <div class="rcm-row">🏥 Hospital: <strong>${r.hospital}</strong></div>
        <div class="rcm-row">📍 Location: <strong>${r.loc}</strong></div>
        <div class="rcm-row">⚡ Urgency: <strong style="color:${r.urgency === 'high' ? 'var(--red)' : r.urgency === 'med' ? 'var(--yellow)' : 'var(--green)'}">${r.ucLabel}</strong></div>
      </div>
      <div class="req-urgency-bar"><div class="rub-fill rub-${r.urgency}" style="width:${urgPct}%"></div></div>
      <div class="req-card-actions">
        <button class="btn-share" onclick="openShareModal(${idx})">📢 Share</button>
        <button class="btn-contact" onclick="showToast('Calling ${r.hospital}…')">📞 Contact</button>
        <button class="btn-helping" id="help-${idx}" onclick="toggleHelping(${idx})">🙋 Helping</button>
      </div>`;
        el.appendChild(card);
    });
})();

window.filterFeed = function (btn, type) {
    document.querySelectorAll('#sec-feed .pill').forEach(p => p.classList.remove('active')); btn.classList.add('active');
    document.querySelectorAll('.req-card').forEach(c => { c.style.display = (type === 'all' || c.dataset.type === type) ? '' : 'none'; });
};

window.toggleHelping = function (idx) {
    const btn = document.getElementById('help-' + idx);
    if (btn) { btn.classList.toggle('active-help'); btn.textContent = btn.classList.contains('active-help') ? '✅ Helping!' : '🙋 Helping'; }
};

/* ---- TASK BOARD ---- */
const TASKS = [
    { cat: 'ambulance', catCls: 'tcc-ambulance', catLabel: 'AMBULANCE', title: 'Arrange Ambulance', desc: 'Patient at Connaught Place needs immediate ALS unit coordination to AIIMS.', meta: '📍 Connaught Place · ⏱ Urgent', status: 'open' },
    { cat: 'blood', catCls: 'tcc-blood', catLabel: 'BLOOD DONOR', title: 'Find O− Blood Donor', desc: 'Emergency surgery scheduled in 2 hours at Safdarjung – O− type needed urgently.', meta: '📍 New Delhi · ⏱ 2h deadline', status: 'open' },
    { cat: 'hospital', catCls: 'tcc-hospital', catLabel: 'HOSPITAL', title: 'Verify ICU Availability', desc: 'Check Fortis Shalimar Bagh ICU slot availability for cardiac patient transfer.', meta: '📍 Shalimar Bagh · ⏱ 30 min', status: 'accepted' },
    { cat: 'donor', catCls: 'tcc-donor', catLabel: 'DONOR MATCH', title: 'Connect Platelet Donors', desc: 'Medanta Gurugram needs 4 platelet donors. Match with nearby registered donors.', meta: '📍 Gurugram · ⏱ Today', status: 'open' },
    { cat: 'ambulance', catCls: 'tcc-ambulance', catLabel: 'AMBULANCE', title: 'Coordinate Patient Transfer', desc: 'Elderly stroke patient needs MICU ambulance from GTB hospital to Sir Ganga Ram.', meta: '📍 Shahdara → Rajinder Nagar · ⏱ ASAP', status: 'accepted' },
    { cat: 'hospital', catCls: 'tcc-hospital', catLabel: 'HOSPITAL', title: 'Contact Paediatric Ward', desc: 'Child with fever needs paediatric ICU bed. Check Apollo Jasola or Primus Chanakyapuri.', meta: '📍 South Delhi · ⏱ 1h', status: 'done' },
    { cat: 'blood', catCls: 'tcc-blood', catLabel: 'BLOOD DONOR', title: 'Organise Blood Camp', desc: 'Post on platforms to recruit 50+ donors for the camp at Nehru Stadium on Saturday.', meta: '📍 Nehru Stadium · ⏱ 3 days', status: 'done' },
    { cat: 'donor', catCls: 'tcc-donor', catLabel: 'DONOR MATCH', title: 'Match AB+ Donors', desc: 'Rare AB+ blood needed for thalassemia patient at AIIMS. Coordinate 3 donors.', meta: '📍 AIIMS New Delhi · ⏱ Tomorrow', status: 'open' },
];

(function buildTaskBoard() {
    const el = document.getElementById('taskBoard'); if (!el) return;
    TASKS.forEach((t, idx) => {
        const card = document.createElement('div');
        card.className = 'task-card'; card.dataset.status = t.status;
        card.style.animationDelay = (idx * 0.06) + 's';
        const statusCls = { open: 'tsp-open', accepted: 'tsp-accepted', done: 'tsp-done' }[t.status];
        const statusLbl = { open: '🟢 Open', accepted: '🟡 Accepted', done: '✅ Done' }[t.status];
        card.innerHTML = `
      <div class="task-card-header">
        <span class="task-cat-chip ${t.catCls}">${t.catLabel}</span>
        <span class="task-status-pill ${statusCls}">${statusLbl}</span>
      </div>
      <div class="task-title">${t.title}</div>
      <div class="task-desc">${t.desc}</div>
      <div class="task-meta">${t.meta}</div>
      <div class="task-actions">
        ${t.status === 'done' ? '<button class="btn-done-task" style="opacity:.5;cursor:default">✅ Completed</button>' :
                t.status === 'accepted' ? `<button class="btn-done-task" onclick="markTaskDone(this,${idx})">✅ Mark Completed</button>` :
                    `<button class="btn-accept-task" onclick="acceptTask(this,${idx})">✅ Accept Task</button>
           <button class="btn-done-task" onclick="markTaskDone(this,${idx})">Mark Done</button>`}
      </div>`;
        el.appendChild(card);
    });
})();

window.filterTask = function (btn, val) {
    document.querySelectorAll('#sec-tasks .pill').forEach(p => p.classList.remove('active')); btn.classList.add('active');
    document.querySelectorAll('.task-card').forEach(c => { c.style.display = (val === 'all' || c.dataset.status === val) ? '' : 'none'; });
};
window.acceptTask = function (btn, idx) {
    const card = btn.closest('.task-card'); if (!card) return;
    card.dataset.status = 'accepted';
    card.querySelector('.task-status-pill').className = 'task-status-pill tsp-accepted';
    card.querySelector('.task-status-pill').textContent = '🟡 Accepted';
    card.querySelector('.task-actions').innerHTML = `<button class="btn-done-task" onclick="markTaskDone(this,${idx})">✅ Mark Completed</button>`;
    showToast('Task accepted! Go make a difference 💪');
};
window.markTaskDone = function (btn, idx) {
    const card = btn.closest('.task-card'); if (!card) return;
    card.dataset.status = 'done';
    card.querySelector('.task-status-pill').className = 'task-status-pill tsp-done';
    card.querySelector('.task-status-pill').textContent = '✅ Done';
    card.querySelector('.task-actions').innerHTML = '<button class="btn-done-task" style="opacity:.5;cursor:default">✅ Completed</button>';
    showToast('🎉 Task completed! +50 contribution points added.');
};

/* ---- DASHBOARD MINI TASKS ---- */
(function buildDashMiniTasks() {
    const el = document.getElementById('dashMiniTasks'); if (!el) return;
    TASKS.slice(0, 4).forEach(t => {
        el.innerHTML += `<div class="mini-task">
      <span class="mt-dot ${t.status}"></span>
      <div class="mt-body"><div class="mt-title">${t.title}</div><div class="mt-meta">${t.meta}</div></div>
    </div>`;
    });
})();

/* ---- AMPLIFY SECTION ---- */
(function buildAmplify() {
    const el = document.getElementById('amplifyGrid'); if (!el) return;
    const shareCounts = [1240, 480, 320, 870, 215, 640, 180, 910];
    REQ_DATA.forEach((r, idx) => {
        const card = document.createElement('div'); card.className = 'amplify-card';
        card.innerHTML = `
      <div class="ac-top">
        <span style="font-size:1.5rem">${r.icon}</span>
        <div class="ac-body">
          <div class="ac-title">${r.title}</div>
          <div class="ac-meta">📍 ${r.loc} · 🏥 ${r.hospital} · 🕐 ${r.time}</div>
        </div>
        <div class="ac-impact">
          <div class="ac-reach-num" id="sr-${idx}">${shareCounts[idx].toLocaleString()}</div>
          <div class="ac-reach-lbl">people reached</div>
        </div>
      </div>
      <div class="share-platforms-row">
        <button class="share-btn-sm sb-twitter"  onclick="doShare('Twitter',${idx})"><span>𝕏</span> Twitter</button>
        <button class="share-btn-sm sb-instagram" onclick="doShare('Instagram',${idx})"><span>📸</span> Instagram</button>
        <button class="share-btn-sm sb-whatsapp"  onclick="doShare('WhatsApp',${idx})"><span>💬</span> WhatsApp</button>
        <button class="share-btn-sm sb-link"      onclick="doShare('Link',${idx})"><span>🔗</span> Copy Link</button>
      </div>
      <div class="amplify-count">Shared by <strong id="sc-${idx}">${Math.floor(shareCounts[idx] / 180)}</strong> volunteers on this platform</div>`;
        el.appendChild(card);
    });
})();

window.doShare = function (platform, idx) {
    const scEl = document.getElementById('sc-' + idx), srEl = document.getElementById('sr-' + idx);
    if (scEl) { scEl.textContent = +scEl.textContent + 1; }
    if (srEl) { const prev = +srEl.textContent.replace(/,/g, ''); srEl.textContent = (prev + Math.floor(Math.random() * 500 + 200)).toLocaleString(); }
    showToast(platform === 'Link' ? '🔗 Link copied to clipboard!' : `📢 Opening ${platform}…`);
};

/* ---- IMPACT CHARTS ---- */
function drawBarH(id, labels, data, color) {
    const c = document.getElementById(id); if (!c) return;
    c.width = c.parentElement.offsetWidth || 400; c.height = 200;
    const ctx = c.getContext('2d'), W = c.width, H = c.height, pad = 90;
    const maxV = Math.max(...data), barH = (H - 20) / data.length * 0.55, gap = (H - 20) / data.length;
    data.forEach((v, i) => {
        const y = 10 + gap * i + (gap - barH) / 2, bw = (v / maxV) * (W - pad - 20);
        const grd = ctx.createLinearGradient(pad, 0, pad + bw, 0);
        grd.addColorStop(0, color); grd.addColorStop(1, color + '80');
        ctx.fillStyle = grd; ctx.shadowBlur = 6; ctx.shadowColor = color;
        ctx.beginPath(); ctx.roundRect(pad, y, bw, barH, 4); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(232,244,253,.55)'; ctx.font = '10px Inter'; ctx.textAlign = 'right';
        ctx.fillText(labels[i], pad - 8, y + barH / 2 + 4); ctx.textAlign = 'left';
        ctx.fillStyle = color; ctx.font = 'bold 10px Inter';
        ctx.fillText(v, pad + bw + 6, y + barH / 2 + 4); ctx.textAlign = 'start';
    });
}
drawBarH('impactBarChart', ['ICU Beds', 'Blood Donors', 'Ambulances', 'Hospital Beds'], [47, 156, 44, 83], '#00c2ff');

(function drawGrowth() {
    const c = document.getElementById('growthChart'); if (!c) return;
    c.width = c.parentElement.offsetWidth || 400; c.height = 200;
    const ctx = c.getContext('2d'), W = c.width, H = c.height, pad = 30;
    const data = [12, 18, 14, 25, 22, 31, 28, 42, 38, 48, 44, 56];
    const labels = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
    const maxV = 65, step = (W - pad * 2) / data.length;
    const ag = ctx.createLinearGradient(0, pad, 0, H);
    ag.addColorStop(0, 'rgba(168,85,247,.22)'); ag.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.beginPath();
    data.forEach((v, i) => { const x = pad + step * i + step / 2, y = pad + (H - pad * 2) * (1 - v / maxV); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.lineTo(pad + step * (data.length - 1) + step / 2, H); ctx.lineTo(pad + step / 2, H); ctx.closePath();
    ctx.fillStyle = ag; ctx.fill();
    ctx.beginPath(); ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2.5;
    ctx.shadowBlur = 8; ctx.shadowColor = '#a855f7';
    data.forEach((v, i) => { const x = pad + step * i + step / 2, y = pad + (H - pad * 2) * (1 - v / maxV); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.stroke(); ctx.shadowBlur = 0;
    data.forEach((v, i) => {
        const x = pad + step * i + step / 2, y = pad + (H - pad * 2) * (1 - v / maxV);
        ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fillStyle = '#a855f7'; ctx.fill();
        ctx.fillStyle = 'rgba(232,244,253,.4)'; ctx.font = '9px Inter'; ctx.textAlign = 'center';
        ctx.fillText(labels[i], x, H - 4); ctx.textAlign = 'start';
    });
})();

/* ---- BADGES ---- */
(function buildBadges() {
    const el = document.getElementById('badgeGrid'); if (!el) return;
    const badges = [
        { emoji: '🚀', name: 'First Amplify', desc: 'Shared first request', locked: false },
        { emoji: '💪', name: '10 Helps', desc: 'Helped 10 patients', locked: false },
        { emoji: '🩸', name: 'Blood Hero', desc: 'Connected 50+ donors', locked: false },
        { emoji: '🌟', name: 'Top Influencer', desc: 'Reached 1M+ people', locked: false },
        { emoji: '🏥', name: 'Hospital Link', desc: '40+ hospitals contacted', locked: false },
        { emoji: '⚡', name: 'Speed Responder', desc: '< 2 min response time', locked: false },
        { emoji: '🏆', name: 'Top 10', desc: 'National leaderboard', locked: false },
        { emoji: '💎', name: 'Diamond Tier', desc: '5000+ contribution pts', locked: true },
        { emoji: '🌍', name: 'City Network', desc: '100 volunteers connected', locked: true },
        { emoji: '🎖️', name: 'Legend', desc: 'Saved 200+ lives', locked: true },
    ];
    badges.forEach(b => {
        el.innerHTML += `<div class="badge-item${b.locked ? ' locked' : ''}">
      <div class="badge-emoji">${b.emoji}</div>
      <div class="badge-name">${b.name}</div>
      <div class="badge-desc">${b.desc}${b.locked ? ' 🔒' : ''}</div>
    </div>`;
    });
})();

/* ---- PROFILE ---- */
(function () {
    const fill = document.getElementById('csFill'); if (fill) fill.style.width = '56.9%';
})();

/* ---- LEADERBOARD ---- */
(function buildLeaderboard() {
    const el = document.getElementById('leaderboard'); if (!el) return;
    const entries = [
        { rank: '#1', emoji: '👩', name: 'Priya Mehta', desc: '2.1M reach · Delhi', score: '4,920', rankCls: 'gold', you: false },
        { rank: '#2', emoji: '🧑', name: 'Rohit Malhotra', desc: '1.8M reach · Mumbai', score: '4,680', rankCls: 'silver', you: false },
        { rank: '#3', emoji: '👨', name: 'Dr. Kavita R.', desc: '980K reach · Bengaluru', score: '4,290', rankCls: 'bronze', you: false },
        { rank: '#4', emoji: '👩', name: 'Sneha Kapoor', desc: '760K reach · Chennai', score: '3,820', rankCls: '', you: false },
        { rank: '#5', emoji: '👨', name: 'Vijay Kumar', desc: '540K reach · Hyderabad', score: '3,440', rankCls: '', you: false },
        { rank: '#6', emoji: '🧑', name: 'Aisha Siddiqui', desc: '390K reach · Kolkata', score: '3,110', rankCls: '', you: false },
        { rank: '#7', emoji: '🌟', name: 'Aryan Jadaun', desc: '2.8M reach · Delhi', score: '2,847', rankCls: '', you: true },
        { rank: '#8', emoji: '👨', name: 'Rahul Bhatt', desc: '310K reach · Pune', score: '2,640', rankCls: '', you: false },
    ];
    entries.forEach(e => {
        el.innerHTML += `<div class="lb-item${e.you ? ' lb-you' : ''}">
      <span class="lb-rank ${e.rankCls}">${e.rank}</span>
      <div class="lb-avatar">${e.emoji}</div>
      <div class="lb-info"><div class="lb-name">${e.name}${e.you ? ' <span style="font-size:.62rem;color:var(--purple)">(You)</span>' : ''}</div><div class="lb-desc">${e.desc}</div></div>
      <span class="lb-score">${e.score}</span>
    </div>`;
    });
})();

/* ---- RECENT ACTIVITY ---- */
(function () {
    const el = document.getElementById('recentActivity'); if (!el) return;
    const acts = [
        { dot: '#00c2ff', text: 'Shared ICU request to Twitter · 12,400 reached', time: '10m ago' },
        { dot: '#a855f7', text: 'Accepted task: Find O− Blood Donor', time: '25m ago' },
        { dot: '#00e5a0', text: 'Marked task complete: Verify ICU Availability', time: '1h ago' },
        { dot: '#ff8fa3', text: 'Amplified blood request on WhatsApp · 890 reached', time: '2h ago' },
        { dot: '#ffd32a', text: 'Earned badge: ⚡ Speed Responder', time: '3h ago' },
        { dot: '#00c2ff', text: 'Contacted AIIMS Emergency Ward · Bed confirmed', time: '4h ago' },
        { dot: '#a855f7', text: 'Shared SOS alert on Instagram · 24,200 reached', time: '5h ago' },
    ];
    acts.forEach(a => {
        el.innerHTML += `<div class="ra-item">
      <span class="ra-dot" style="background:${a.dot};box-shadow:0 0 6px ${a.dot}"></span>
      <span class="ra-text">${a.text}</span>
      <span class="ra-time">${a.time}</span>
    </div>`;
    });
})();

/* ---- ALERT PANEL ---- */
(function buildAlertPanel() {
    const el = document.getElementById('alertPanelBody'); if (!el) return;
    const alerts = [
        { title: 'URGENT: ICU Bed Needed', body: 'Child, 6 months, cardiac emergency. AIIMS New Delhi – only 1 ICU slot left.', meta: '📍 Ansari Nagar, Delhi · Posted 5m ago' },
        { title: 'CRITICAL: O− Blood – Surgery in 1 Hour', body: 'Safdarjung Hospital needs immediate O− blood. Patient on life support.', meta: '📍 Safdarjung, Delhi · Posted 12m ago' },
        { title: 'URGENT: ALS Ambulance Required', body: 'Multiple injured in road accident. NH-48 Gurugram. No ambulance dispatched yet.', meta: '📍 NH-48, Gurugram · Posted 18m ago' },
    ];
    alerts.forEach((a, i) => {
        el.innerHTML += `<div class="alert-item">
      <span class="ai-pulse"></span>
      <div class="ai-body">
        <h4>🔴 ${a.title}</h4>
        <p>${a.body}</p>
        <div class="ai-meta">${a.meta}</div>
      </div>
      <span class="ai-close" onclick="dismissAlert(${i})">✕</span>
    </div>`;
    });
})();
window.openAlerts = () => document.getElementById('alertOverlay').classList.add('open');
window.closeAlerts = () => document.getElementById('alertOverlay').classList.remove('open');
window.dismissAlert = function (i) { const items = document.querySelectorAll('.alert-item'); if (items[i]) items[i].remove(); };

/* ---- SHARE MODAL ---- */
let _shareReqIdx = 0;
window.openShareModal = function (idx) {
    _shareReqIdx = idx;
    const r = REQ_DATA[idx];
    const prev = document.getElementById('sharePreview');
    if (prev) prev.innerHTML = `<div class="mrp-title">${r.icon} ${r.title}</div><div class="mrp-meta">📍 ${r.loc} · 🏥 ${r.hospital} · ${r.ucLabel}</div>`;
    document.getElementById('shareModal').classList.add('open');
};
window.closeModal = (id) => document.getElementById(id).classList.remove('open');
window.simulateShare = function (platform) {
    doShare(platform, _shareReqIdx);
    const toast = document.getElementById('shareToast');
    const msg = platform === 'Twitter' ? 'Opening Twitter…' : platform === 'Instagram' ? 'Opening Instagram…' : 'Opening WhatsApp…';
    toast.textContent = '✅ ' + msg; toast.classList.add('visible');
    setTimeout(() => toast.classList.remove('visible'), 3000);
};
window.copyLink = function () {
    const toast = document.getElementById('shareToast');
    toast.textContent = '🔗 Link copied to clipboard!'; toast.classList.add('visible');
    setTimeout(() => toast.classList.remove('visible'), 3000);
};
document.getElementById('shareModal').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('open'); });
document.getElementById('alertOverlay').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('open'); });

/* ---- GENERIC TOAST ---- */
function showToast(msg) {
    let t = document.getElementById('globalToast');
    if (!t) { t = document.createElement('div'); t.id = 'globalToast'; Object.assign(t.style, { position: 'fixed', bottom: '24px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,194,255,.15)', border: '1.5px solid var(--blue)', color: '#e8f4fd', padding: '12px 24px', borderRadius: '50px', fontSize: '.82rem', fontWeight: '700', zIndex: '9999', backdropFilter: 'blur(12px)', transition: 'opacity .3s', opacity: '0', fontFamily: 'Inter,sans-serif' }); document.body.appendChild(t); }
    t.textContent = msg; t.style.opacity = '1';
    clearTimeout(t._tid); t._tid = setTimeout(() => { t.style.opacity = '0'; }, 2800);
}
