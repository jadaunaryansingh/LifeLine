/* ==========================================================
   LIFELINE – Admin Portal  main.js
   ==========================================================*/

/* ---- UTILS ---- */
function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
function rand(a, b) { return Math.random() * (b - a) + a; }

/* ---- RIPPLE ---- */
window.ripple = function (e) {
    const btn = e.currentTarget, r = document.createElement('span');
    r.className = 'ripple-effect';
    const rect = btn.getBoundingClientRect();
    r.style.left = (e.clientX - rect.left - 40) + 'px'; r.style.top = (e.clientY - rect.top - 40) + 'px';
    btn.appendChild(r); setTimeout(() => r.remove(), 700);
};

/* ---- SIDEBAR ---- */
window.toggleSidebar = function () {
    const sb = document.getElementById('sidebar'), mw = document.getElementById('mainWrap');
    sb.classList.toggle('open'); sb.classList.toggle('collapsed');
    mw.classList.toggle('expanded');
};

/* ---- SECTION NAV ---- */
const TITLES = { overview: 'System Overview', analytics: 'Analytics', hospitals: 'All Hospitals', users: 'User Management', requests: 'Emergency Requests', ambulances: 'Ambulance Network', donors: 'Blood Donor Network', volunteers: 'Volunteer & Influencer Network', gov: 'Government Dashboard', zones: 'Zone Coverage Map', logs: 'System Logs', settings: 'Settings' };
window.show = function (id, link) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const s = document.getElementById('sec-' + id); if (s) s.classList.add('active');
    if (link) link.classList.add('active');
    const t = document.getElementById('topTitle'); if (t) t.textContent = TITLES[id] || id;
    return false;
};

/* ---- CLOCK ---- */
(function () {
    const el = document.getElementById('clock'); if (!el) return;
    function tick() { el.textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
    tick(); setInterval(tick, 1000);
})();

/* ---- ANIMATED COUNTERS ---- */
function animCounter(el) {
    if (el.dataset.done) return; el.dataset.done = '1';
    const raw = el.dataset.count;
    if (!raw) { return; }
    const target = +raw, dur = 1800, start = performance.now();
    function step(now) {
        const t = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - t, 4);
        const val = Math.floor(eased * target);
        el.textContent = val >= 1000 ? val.toLocaleString() : val;
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
}
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.querySelectorAll('.kpi-val[data-count]').forEach(animCounter);
    });
}, { threshold: .1 });
document.querySelectorAll('.kpi-card').forEach(c => io.observe(c));

/* ---- OVERVIEW CHARTS ---- */
(function drawReqChart() {
    const c = document.getElementById('reqChart'); if (!c) return;
    c.width = c.parentElement.offsetWidth || 600; c.height = 170;
    const ctx = c.getContext('2d'), W = c.width, H = c.height, pad = 36;
    const data = [38, 52, 41, 67, 75, 58, 62, 70, 85, 78, 63, 90, 88, 72];
    const maxV = Math.max(...data) + 10, step = (W - pad * 2) / data.length;
    // grid
    for (let i = 0; i <= 4; i++) {
        const y = pad + (H - pad * 2) * (1 - i / 4);
        ctx.beginPath(); ctx.strokeStyle = 'rgba(0,194,255,.07)'; ctx.lineWidth = 1;
        ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
        ctx.fillStyle = 'rgba(232,244,253,.4)'; ctx.font = '9px Inter';
        ctx.fillText(Math.round((maxV) * (i / 4)), 0, y + 3);
    }
    // area fill
    const ag = ctx.createLinearGradient(0, pad, 0, H - pad);
    ag.addColorStop(0, 'rgba(0,194,255,.18)'); ag.addColorStop(1, 'rgba(0,194,255,0)');
    ctx.beginPath();
    data.forEach((v, i) => { const x = pad + step * i + step / 2, y = pad + (H - pad * 2) * (1 - v / maxV); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.lineTo(pad + step * (data.length - 1) + step / 2, H - pad); ctx.lineTo(pad + step / 2, H - pad); ctx.closePath();
    ctx.fillStyle = ag; ctx.fill();
    // line
    const lg = ctx.createLinearGradient(pad, 0, W - pad, 0);
    lg.addColorStop(0, '#00c2ff'); lg.addColorStop(1, '#00e5a0');
    ctx.beginPath(); ctx.strokeStyle = lg; ctx.lineWidth = 2.5; ctx.shadowBlur = 8; ctx.shadowColor = '#00c2ff';
    data.forEach((v, i) => { const x = pad + step * i + step / 2, y = pad + (H - pad * 2) * (1 - v / maxV); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.stroke(); ctx.shadowBlur = 0;
    // dots
    data.forEach((v, i) => {
        const x = pad + step * i + step / 2, y = pad + (H - pad * 2) * (1 - v / maxV);
        ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#00c2ff'; ctx.shadowBlur = 6; ctx.shadowColor = '#00c2ff'; ctx.fill(); ctx.shadowBlur = 0;
    });
})();

(function drawUsagePie() {
    const c = document.getElementById('usageChart'); if (!c) return;
    c.width = 180; c.height = 180;
    const ctx = c.getContext('2d');
    const slices = [
        { label: 'User Portal', val: 62, color: '#00c2ff' },
        { label: 'Hospital Portal', val: 24, color: '#00e5a0' },
        { label: 'Admin', val: 8, color: '#a855f7' },
        { label: 'Gov Dash', val: 6, color: '#ffd32a' },
    ];
    const total = slices.reduce((a, s) => a + s.val, 0);
    let start = -Math.PI / 2;
    slices.forEach(s => {
        const ang = (s.val / total) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(90, 90); ctx.arc(90, 90, 80, start, start + ang); ctx.closePath();
        ctx.fillStyle = s.color; ctx.shadowBlur = 6; ctx.shadowColor = s.color; ctx.fill(); ctx.shadowBlur = 0;
        start += ang;
    });
    ctx.beginPath(); ctx.arc(90, 90, 44, 0, Math.PI * 2); ctx.fillStyle = '#081425'; ctx.fill();
    const leg = document.getElementById('usageLegend'); if (!leg) return;
    slices.forEach(s => {
        leg.innerHTML += `<div class="pie-legend-item"><span class="pie-dot" style="background:${s.color}"></span><span style="flex:1">${s.label}</span><span style="font-weight:700;font-size:.7rem">${s.val}%</span></div>`;
    });
})();

/* ---- LIVE FEED ---- */
(function () {
    const el = document.getElementById('liveFeed'); if (!el) return;
    const items = [
        { icon: '🚨', badge: 'fb-sos', bdg: 'SOS', text: 'Emergency SOS — Rajesh Kumar, Connaught Place', time: 'Just now' },
        { icon: '💧', badge: 'fb-blood', bdg: 'BLOOD', text: 'O− unit needed — AIIMS Emergency Ward', time: '1m ago' },
        { icon: '🚑', badge: 'fb-amb', bdg: 'AMB', text: 'ALS Unit dispatched — Dwarka Sector 7', time: '3m ago' },
        { icon: '🛏️', badge: 'fb-bed', bdg: 'BED', text: 'ICU bed requested — Max Super, Saket', time: '5m ago' },
        { icon: '🚨', badge: 'fb-sos', bdg: 'SOS', text: 'Road accident alert — NH-48 Gurugram', time: '8m ago' },
        { icon: '💧', badge: 'fb-blood', bdg: 'BLOOD', text: 'A+ donor matched — Fortis Shalimar Bagh', time: '11m ago' },
        { icon: '🛏️', badge: 'fb-bed', bdg: 'BED', text: 'Surgical bed freed — Safdarjung', time: '15m ago' },
    ];
    items.forEach(i => el.innerHTML += `
    <div class="feed-item"><span class="fi-icon">${i.icon}</span>
    <div class="fi-text"><span class="fi-badge ${i.badge}">${i.bdg}</span> ${i.text}</div>
    <span class="fi-time">${i.time}</span></div>`);
})();

/* ---- HOSPITAL SNAPSHOT TABLE ---- */
(function () {
    const tb = document.getElementById('hosSnapBody'); if (!tb) return;
    const hosps = [
        { name: 'AIIMS New Delhi', city: 'New Delhi', beds: 148, status: 'Available', cls: 'chip-green' },
        { name: 'Max Super Specialty', city: 'Saket', beds: 95, status: 'Available', cls: 'chip-green' },
        { name: 'Safdarjung Hospital', city: 'New Delhi', beds: 34, status: 'Limited', cls: 'chip-yellow' },
        { name: 'Fortis Hospital', city: 'Shalimar Bagh', beds: 0, status: 'Full', cls: 'chip-red' },
        { name: 'Apollo Hospitals', city: 'Jasola', beds: 72, status: 'Available', cls: 'chip-green' },
        { name: 'Medanta', city: 'Gurugram', beds: 21, status: 'Limited', cls: 'chip-yellow' },
    ];
    hosps.forEach(h => { tb.innerHTML += `<tr><td>${h.name}</td><td>${h.city}</td><td><strong style="font-family:var(--mono)">${h.beds}</strong></td><td><span class="status-chip ${h.cls}">${h.status}</span></td></tr>`; });
})();

/* ---- ALL HOSPITALS TABLE ---- */
(function () {
    const tb = document.getElementById('allHospBody'); if (!tb) return;
    const hosps = [
        { name: 'AIIMS New Delhi', city: 'New Delhi', beds: 148, icu: 22, oxy: 80, vent: 12, status: 'available' },
        { name: 'Safdarjung Hospital', city: 'New Delhi', beds: 34, icu: 6, oxy: 30, vent: 3, status: 'limited' },
        { name: 'Max Super Specialty', city: 'Saket, Delhi', beds: 95, icu: 18, oxy: 60, vent: 9, status: 'available' },
        { name: 'Apollo Hospitals', city: 'Jasola, Delhi', beds: 72, icu: 14, oxy: 45, vent: 7, status: 'available' },
        { name: 'Fortis Hospital', city: 'Shalimar Bagh', beds: 0, icu: 0, oxy: 5, vent: 0, status: 'full' },
        { name: 'Medanta', city: 'Gurugram', beds: 21, icu: 4, oxy: 20, vent: 2, status: 'limited' },
        { name: 'Sir Ganga Ram', city: 'Rajinder Nagar', beds: 56, icu: 11, oxy: 40, vent: 6, status: 'available' },
        { name: 'BL Kapoor Hospital', city: 'Pusa Road', beds: 43, icu: 8, oxy: 28, vent: 4, status: 'available' },
        { name: 'GTB Hospital', city: 'Shahdara', beds: 0, icu: 1, oxy: 3, vent: 0, status: 'full' },
        { name: 'Yashoda Super Spec.', city: 'Ghaziabad', beds: 15, icu: 3, oxy: 12, vent: 1, status: 'limited' },
        { name: 'Manipal Hospital', city: 'Dwarka', beds: 61, icu: 13, oxy: 38, vent: 8, status: 'available' },
        { name: 'Primus Super', city: 'Chanakyapuri', beds: 38, icu: 7, oxy: 22, vent: 5, status: 'available' },
    ];
    window._hospData = hosps;
    const statusMap = { available: 'chip-green', limited: 'chip-yellow', full: 'chip-red' };
    function render(data) {
        tb.innerHTML = '';
        data.forEach(h => {
            tb.innerHTML += `<tr data-status="${h.status}"><td>${h.name}</td><td>${h.city}</td>
        <td><strong style="font-family:var(--mono);color:${h.status === 'full' ? 'var(--red)' : h.status === 'limited' ? 'var(--yellow)' : 'var(--green)'}">${h.beds}</strong></td>
        <td>${h.icu}</td><td>${h.oxy}</td><td>${h.vent}</td>
        <td><span class="status-chip ${statusMap[h.status]}">${h.status.charAt(0).toUpperCase() + h.status.slice(1)}</span></td>
        <td><button class="tbl-btn">Edit</button><button class="tbl-btn danger">Remove</button></td></tr>`;
        });
    }
    render(hosps);
    window.filterHospitals = function (q) { render(hosps.filter(h => (h.name + h.city).toLowerCase().includes(q.toLowerCase()))); };
    window.filterHospStatus = function (btn, val) {
        document.querySelectorAll('#sec-hospitals .pill').forEach(p => p.classList.remove('active')); btn.classList.add('active');
        render(val === 'all' ? hosps : hosps.filter(h => h.status === val));
    };
})();

/* ---- USERS ---- */
(function () {
    const tb = document.getElementById('userBody'); if (!tb) return;
    const users = [
        { name: 'Aryan Jadaun', email: 'aryan@email.com', city: 'Delhi', blood: 'O+', sos: 3, joined: 'Jan 2025', active: true },
        { name: 'Priya Mehta', email: 'priya@email.com', city: 'Mumbai', blood: 'A+', sos: 1, joined: 'Feb 2025', active: true },
        { name: 'Rohit Singh', email: 'rohit@email.com', city: 'Bengaluru', blood: 'B−', sos: 0, joined: 'Mar 2025', active: false },
        { name: 'Anita Sharma', email: 'anita@email.com', city: 'Chennai', blood: 'AB+', sos: 5, joined: 'Nov 2024', active: true },
        { name: 'Vikram Patel', email: 'vikram@email.com', city: 'Ahmedabad', blood: 'O−', sos: 2, joined: 'Dec 2024', active: true },
        { name: 'Kavya Nair', email: 'kavya@email.com', city: 'Hyderabad', blood: 'A−', sos: 0, joined: 'Jan 2025', active: false },
        { name: 'Suresh Kumar', email: 'suresh@email.com', city: 'Kolkata', blood: 'B+', sos: 4, joined: 'Oct 2024', active: true },
        { name: 'Deepika Rao', email: 'deepika@email.com', city: 'Pune', blood: 'AB−', sos: 1, joined: 'Feb 2025', active: true },
    ];
    users.forEach(u => {
        tb.innerHTML += `<tr><td>${u.name}</td><td style="color:var(--muted)">${u.email}</td><td>${u.city}</td>
      <td><span style="font-family:var(--mono);color:#ff8fa3;font-weight:700">${u.blood}</span></td>
      <td>${u.sos}</td><td style="color:var(--muted)">${u.joined}</td>
      <td><span class="status-chip ${u.active ? 'chip-green' : 'chip-red'}">${u.active ? 'Active' : 'Inactive'}</span></td>
      <td><button class="tbl-btn">View</button><button class="tbl-btn danger">Ban</button></td></tr>`;
    });
})();

/* ---- EMERGENCY REQUESTS ---- */
(function () {
    const list = document.getElementById('adminReqList'); if (!list) return;
    const reqs = [
        { type: 'sos', label: 'SOS', cls: 'chip-red', title: 'Emergency SOS – Heart Attack', patient: 'Rajesh Gupta, 62M', loc: 'Connaught Place, Delhi', time: 'Just now', urgency: 'high' },
        { type: 'blood', label: 'BLOOD', cls: 'chip-red', title: 'O− Required – Surgery in 30 min', patient: 'Unknown', loc: 'AIIMS, New Delhi', time: '2m ago', urgency: 'high' },
        { type: 'ambulance', label: 'AMB', cls: 'chip-green', title: 'Ambulance Dispatch – Road Accident', patient: '3 injured', loc: 'NH-48, Gurugram', time: '4m ago', urgency: 'high' },
        { type: 'bed', label: 'BED', cls: 'chip-blue', title: 'ICU Bed – Cardiac Care', patient: 'Mohan Singh, 65M', loc: 'Rajouri Garden', time: '6m ago', urgency: 'high' },
        { type: 'sos', label: 'SOS', cls: 'chip-red', title: 'SOS – Stroke Emergency', patient: 'K. Reddy, 70M', loc: 'Vasant Kunj', time: '9m ago', urgency: 'med' },
        { type: 'blood', label: 'BLOOD', cls: 'chip-red', title: 'Platelet Donor Match Needed', patient: 'Priya Sharma, 28F', loc: 'Fortis, Shalimar Bagh', time: '13m ago', urgency: 'med' },
        { type: 'bed', label: 'BED', cls: 'chip-blue', title: 'General Bed Request', patient: 'Sunita Devi, 42F', loc: 'Karol Bagh, Delhi', time: '18m ago', urgency: 'low' },
        { type: 'ambulance', label: 'AMB', cls: 'chip-green', title: 'Neonatal Transport', patient: 'Newborn, NICU', loc: 'Dwarka, Delhi', time: '22m ago', urgency: 'high' },
        { type: 'blood', label: 'BLOOD', cls: 'chip-red', title: 'Blood Camp Registration', patient: '50 donors arriving', loc: 'Nehru Stadium', time: '35m ago', urgency: 'low' },
        { type: 'sos', label: 'SOS', cls: 'chip-red', title: 'Severe Burn – Home Accident', patient: 'Meena Bai, 40F', loc: 'Lajpat Nagar', time: '40m ago', urgency: 'med' },
        { type: 'bed', label: 'BED', cls: 'chip-blue', title: 'Post-Op Recovery Bed', patient: 'Amit Jain, 35M', loc: 'Saket, Delhi', time: '55m ago', urgency: 'low' },
        { type: 'ambulance', label: 'AMB', cls: 'chip-green', title: 'Oxygen Cylinder Delivery', patient: 'Senior Citizen', loc: 'Pitampura, Delhi', time: '1h ago', urgency: 'med' },
    ];
    window._reqData = reqs;
    function renderReqs(data) {
        list.innerHTML = '';
        data.forEach(r => {
            list.innerHTML += `
        <div class="req-card-admin" data-type="${r.type}">
          <span class="urgency-dot ${r.urgency}"></span>
          <span class="req-badge-type status-chip ${r.cls}">${r.label}</span>
          <div class="req-body">
            <h4>${r.title}</h4>
            <p>👤 ${r.patient}</p>
            <div class="req-meta-sm">📍 ${r.loc} &nbsp;·&nbsp; 🕐 ${r.time}</div>
          </div>
          <div style="display:flex;gap:6px;flex-shrink:0">
            <button class="tbl-btn">Assign</button>
            <button class="tbl-btn danger">Dismiss</button>
          </div>
        </div>`;
        });
    }
    renderReqs(reqs);
    window.filterReqAdmin = function (btn, type) {
        document.querySelectorAll('#sec-requests .pill').forEach(p => p.classList.remove('active')); btn.classList.add('active');
        renderReqs(type === 'all' ? reqs : reqs.filter(r => r.type === type));
    };
})();

/* ---- ANALYTICS CHARTS ---- */
function drawBarChart(canvasId, labels, data, color) {
    const c = document.getElementById(canvasId); if (!c) return;
    c.width = c.parentElement.offsetWidth || 500; c.height = 220;
    const ctx = c.getContext('2d'), W = c.width, H = c.height, pad = 40;
    const maxV = Math.max(...data) * 1.15, barW = (W - pad * 2) / data.length * 0.6, gap = (W - pad * 2) / data.length;
    data.forEach((v, i) => {
        const x = pad + gap * i + (gap - barW) / 2, bh = (v / maxV) * (H - pad * 2), y = H - pad - bh;
        const grd = ctx.createLinearGradient(x, y, x, H - pad);
        grd.addColorStop(0, color); grd.addColorStop(1, color + '40');
        ctx.fillStyle = grd; ctx.shadowBlur = 6; ctx.shadowColor = color;
        ctx.beginPath(); ctx.roundRect(x, y, barW, bh, 4); ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(232,244,253,.45)'; ctx.font = '9px Inter'; ctx.textAlign = 'center';
        ctx.fillText(labels[i], x + barW / 2, H - pad + 12); ctx.textAlign = 'start';
    });
}
drawBarChart('stateChart', ['UP', 'MH', 'DL', 'RJ', 'GJ', 'KA', 'TN', 'WB', 'BR', 'PB'],
    [320, 280, 260, 180, 175, 210, 195, 155, 140, 130], '#00c2ff');

(function drawTypePie() {
    const c = document.getElementById('typeChart'); if (!c) return;
    c.width = 180; c.height = 180;
    const ctx = c.getContext('2d');
    const slices = [{ l: 'SOS', v: 38, col: '#ff4757' }, { l: 'Blood', v: 29, col: '#ff8fa3' }, { l: 'Ambulance', v: 20, col: '#00e5a0' }, { l: 'Bed', v: 13, col: '#00c2ff' }];
    const total = 100; let start = -Math.PI / 2;
    slices.forEach(s => { const ang = (s.v / total) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(90, 90); ctx.arc(90, 90, 78, start, start + ang); ctx.closePath(); ctx.fillStyle = s.col; ctx.shadowBlur = 5; ctx.shadowColor = s.col; ctx.fill(); ctx.shadowBlur = 0; start += ang; });
    ctx.beginPath(); ctx.arc(90, 90, 42, 0, Math.PI * 2); ctx.fillStyle = '#081425'; ctx.fill();
})();

(function drawDAU() {
    const c = document.getElementById('dauChart'); if (!c) return;
    c.width = c.parentElement.offsetWidth || 700; c.height = 140;
    const ctx = c.getContext('2d'), W = c.width, H = c.height, pad = 30;
    const data = Array.from({ length: 30 }, (_, i) => Math.floor(60000 + rand(-8000, 12000)));
    const maxV = Math.max(...data) + 5000, step = (W - pad * 2) / data.length;
    const ag = ctx.createLinearGradient(0, pad, 0, H); ag.addColorStop(0, 'rgba(168,85,247,.2)'); ag.addColorStop(1, 'rgba(168,85,247,0)');
    ctx.beginPath();
    data.forEach((v, i) => { const x = pad + step * i, y = pad + (H - pad * 2) * (1 - v / maxV); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.lineTo(pad + step * (data.length - 1), H); ctx.lineTo(pad, H); ctx.closePath(); ctx.fillStyle = ag; ctx.fill();
    ctx.beginPath(); ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2; ctx.shadowBlur = 8; ctx.shadowColor = '#a855f7';
    data.forEach((v, i) => { const x = pad + step * i, y = pad + (H - pad * 2) * (1 - v / maxV); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.stroke(); ctx.shadowBlur = 0;
})();

/* ---- AMBULANCE NETWORK ---- */
(function () {
    const g = document.getElementById('ambNetGrid'); if (!g) return;
    const units = [
        { name: 'ALS Unit – Alpha', type: 'Advanced Life Support', state: 'Active', loc: 'En Route – Dwarka' },
        { name: 'BLS Unit – Bravo', type: 'Basic Life Support', state: 'Available', loc: 'Base – AIIMS' },
        { name: 'Trauma Unit – Charlie', type: 'Trauma Response', state: 'Active', loc: 'NH-48, Gurugram' },
        { name: 'Neonatal – Delta', type: 'Neonatal Emergency', state: 'Available', loc: 'Base – Safdarjung' },
        { name: 'BLS Unit – Echo', type: 'Basic Life Support', state: 'En Route', loc: 'Returning – Karol Bagh' },
        { name: 'ALS Unit – Foxtrot', type: 'Advanced Life Support', state: 'Available', loc: 'Base – Apollo, Jasola' },
        { name: 'Cardiac Unit – Golf', type: 'Cardiac Care', state: 'Active', loc: 'Max Super, Saket' },
        { name: 'ICU Mobile – Hotel', type: 'Mobile ICU', state: 'Maintenance', loc: 'Depot – Sector 7' },
        { name: 'ALS Unit – India', type: 'Advanced Life Support', state: 'Available', loc: 'Base – Sir Ganga Ram' },
    ];
    const stateCls = { Active: 'fleet-stat active', Available: 'fleet-stat active', Maintenance: 'fleet-stat maintenance', 'En Route': 'fleet-stat en-route' };
    units.forEach(u => {
        g.innerHTML += `<div class="fleet-card-admin">
      <div class="fleet-head"><span class="fleet-emo">🚑</span><div><div class="fleet-title">${u.name}</div><div class="fleet-sub">${u.type}</div></div></div>
      <div class="${stateCls[u.state] || 'fleet-stat'}">${u.state}</div>
      <div style="font-size:.72rem;color:var(--muted);margin-top:4px">📍 ${u.loc}</div>
      <button class="tbl-btn" style="margin-top:10px;width:100%;text-align:center">Track</button>
    </div>`;
    });
})();

/* ---- DONORS ---- */
(function () {
    const g = document.getElementById('donorAdminGrid'); if (!g) return;
    const emojis = ['👨', '👩', '🧑', '👦', '👧', '🧓', '👴', '👵'];
    const groups = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−'];
    const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Kolkata', 'Pune', 'Jaipur', 'Hyderabad'];
    const names = ['Aryan S.', 'Priya K.', 'Rohit M.', 'Anita D.', 'Sanjay P.', 'Meena R.', 'Vikram T.', 'Kavya N.', 'Rahul J.', 'Sneha L.', 'Amit B.', 'Pooja G.', 'Harsh V.', 'Divya C.', 'Nikhil S.', 'Zara K.'];
    const cards = [];
    for (let i = 0; i < 16; i++) {
        const g2 = groups[i % groups.length];
        const div = document.createElement('div'); div.className = 'donor-admin-card'; div.dataset.group = g2;
        div.innerHTML = `<div class="da-avatar">${pick(emojis)}</div><div class="da-blood">${g2}</div><div class="da-name">${names[i]}</div><div class="da-city">📍 ${pick(cities)}</div><div class="da-avail">🟢 Available</div>`;
        g.appendChild(div); cards.push(div);
    }
    window.filterDonor = function (btn, val) {
        document.querySelectorAll('#bloodPills .pill').forEach(p => p.classList.remove('active')); btn.classList.add('active');
        cards.forEach(c => c.style.display = (val === 'all' || c.dataset.group === val) ? '' : 'none');
    };
})();

/* ---- VOLUNTEERS ---- */
(function () {
    const g = document.getElementById('volAdminGrid'); if (!g) return;
    const vols = [
        { name: 'Dr. Kavita R.', role: 'Cardiologist', emoji: '👩‍⚕️', badge: 'Medical Pro', reach: '120K', type: 'influencer' },
        { name: 'Arjun Sharma', role: 'Crisis Volunteer', emoji: '🦺', badge: 'Field Worker', reach: '5K', type: 'volunteer' },
        { name: 'Priya Mehta', role: 'Lifestyle Influencer', emoji: '👩', badge: 'Influencer', reach: '890K', type: 'influencer' },
        { name: 'Suresh Nair', role: 'Amb. Coordinator', emoji: '🚑', badge: 'Coordinator', reach: '22K', type: 'volunteer' },
        { name: 'Ankita Joshi', role: 'Counsellor', emoji: '🧠', badge: 'Mental Health', reach: '67K', type: 'influencer' },
        { name: 'Rahul Gupta', role: 'YouTuber', emoji: '🎥', badge: 'Creator', reach: '2.1M', type: 'influencer' },
        { name: 'Nisha Patel', role: 'Blood Bank Coord.', emoji: '💧', badge: 'Donor Coord.', reach: '18K', type: 'volunteer' },
        { name: 'Vikram Singh', role: 'Ex-Army', emoji: '🪖', badge: 'Expert', reach: '55K', type: 'volunteer' },
    ];
    vols.forEach(v => {
        g.innerHTML += `<div class="vol-admin-card">
      <div class="va-avatar">${v.emoji}</div>
      <div class="va-name">${v.name}</div>
      <div class="va-role">${v.role}</div>
      <div class="va-badge">${v.badge}</div>
      <div class="va-reach">${v.reach}</div>
      <div class="va-reach-label">Reach / Followers</div>
    </div>`;
    });
})();

/* ---- GOVERNMENT CHARTS ---- */
drawBarChart('govBarChart', ['Delhi', 'UP', 'MH', 'RJ', 'KA', 'GJ', 'TN', 'WB'],
    [88, 76, 72, 65, 60, 58, 55, 52], '#a855f7');

(function drawGovPie() {
    const c = document.getElementById('govPieChart'); if (!c) return;
    c.width = 180; c.height = 180;
    const ctx = c.getContext('2d');
    const sl = [{ l: 'Medical', v: 45, col: '#00c2ff' }, { l: 'Ambulance', v: 25, col: '#00e5a0' }, { l: 'Blood Bank', v: 18, col: '#ff8fa3' }, { l: 'Infra', v: 12, col: '#ffd32a' }];
    let start = -Math.PI / 2;
    sl.forEach(s => { const ang = (s.v / 100) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(90, 90); ctx.arc(90, 90, 78, start, start + ang); ctx.closePath(); ctx.fillStyle = s.col; ctx.shadowBlur = 5; ctx.shadowColor = s.col; ctx.fill(); ctx.shadowBlur = 0; start += ang; });
    ctx.beginPath(); ctx.arc(90, 90, 42, 0, Math.PI * 2); ctx.fillStyle = '#081425'; ctx.fill();
    const leg = document.getElementById('govPieLeg'); if (leg) sl.forEach(s => { leg.innerHTML += `<div class="pie-legend-item"><span class="pie-dot" style="background:${s.col}"></span><span style="flex:1">${s.l}</span><span style="font-weight:700;font-size:.7rem">${s.v}%</span></div>`; });
})();

(function buildAlertZones() {
    const el = document.getElementById('alertZones'); if (!el) return;
    const zones = [
        { name: 'Delhi NCR – Zone A', desc: '12 active SOS · 3 hospitals at capacity', level: 'high' },
        { name: 'Mumbai Metro – Zone B', desc: '7 SOS events · blood shortage: O−', level: 'med' },
        { name: 'Gurugram – Zone C', desc: 'Road accident cluster · 2 ambulances deployed', level: 'high' },
        { name: 'Bengaluru – Zone D', desc: 'Normal activity · 2 SOS resolved', level: 'low' },
        { name: 'Chennai – Zone E', desc: 'Flood preparedness active · 4 SOS pending', level: 'med' },
    ];
    zones.forEach(z => {
        el.innerHTML += `<div class="zone-alert-item"><span class="zone-dot ${z.level}"></span><span class="zone-name">${z.name}</span><span class="zone-meta">${z.desc}</span></div>`;
    });
})();

/* ---- ZONE MAP ---- */
(function () {
    const g = document.getElementById('zoneGrid'); if (!g) return;
    const states = [
        'Delhi', 'UP', 'Maharashtra', 'Rajasthan', 'Gujarat', 'Karnataka',
        'Tamil Nadu', 'West Bengal', 'Bihar', 'Punjab', 'Haryana', 'Madhya Pradesh',
        'Telangana', 'Kerala', 'Jharkhand', 'Odisha', 'Chhattisgarh', 'Uttarakhand',
        'Assam', 'Goa', 'Himachal', 'J&K', 'Manipur', 'Meghalaya', 'Nagaland', 'Tripura', 'Mizoram', 'Sikkim'
    ];
    const levels = ['green-z', 'green-z', 'yellow-z', 'red-z'];
    const scores = { green: '91+', 'yellow-z': '65–90', 'red-z': '<65' };
    states.forEach(s => {
        const cls = pick(levels), score = cls === 'green-z' ? Math.floor(rand(91, 100)) : cls === 'yellow-z' ? Math.floor(rand(65, 90)) : Math.floor(rand(40, 65));
        g.innerHTML += `<div class="zone-cell ${cls}">
      <div class="zone-state" style="color:${cls === 'red-z' ? 'var(--red)' : cls === 'yellow-z' ? 'var(--yellow)' : 'var(--green)'}">${s}</div>
      <div class="zone-score">${score}</div>
    </div>`;
    });
})();

/* ---- SYSTEM LOGS ---- */
(function () {
    const el = document.getElementById('logContainer'); if (!el) return;
    const logs = [
        { level: 'info', msg: 'User portal: 8,420 active sessions', time: '22:51:08' },
        { level: 'info', msg: 'Ambulance Alpha dispatched – Dwarka Sector 7', time: '22:50:55' },
        { level: 'warn', msg: 'Hospital GTB: bed capacity at 100%', time: '22:49:31' },
        { level: 'error', msg: 'SMS gateway timeout – 3 retries pending', time: '22:48:10' },
        { level: 'info', msg: 'New SOS event created – ID: SOS-8821', time: '22:47:42' },
        { level: 'warn', msg: 'Blood stock O− critically low – AIIMS', time: '22:46:15' },
        { level: 'info', msg: 'Volunteer Rahul Gupta amplified SOS post (890K reach)', time: '22:45:00' },
        { level: 'info', msg: 'Gov. Dashboard: Rajasthan data sync complete', time: '22:43:20' },
        { level: 'error', msg: 'Hospital API timeout – Max Super Specialty', time: '22:41:55' },
        { level: 'info', msg: 'Daily backup completed successfully', time: '22:40:00' },
        { level: 'warn', msg: 'Zone C (Gurugram) elevated to HIGH ALERT', time: '22:38:44' },
        { level: 'info', msg: '98,600 donors active on network', time: '22:35:00' },
    ];
    window._logs = logs;
    function renderLogs(data) {
        el.innerHTML = '';
        data.forEach(l => el.innerHTML += `<div class="log-item" data-level="${l.level}"><span class="log-level ${l.level}">${l.level.toUpperCase()}</span><span class="log-msg">${l.msg}</span><span class="log-time">${l.time}</span></div>`);
    }
    renderLogs(logs);
    window.filterLog = function (btn, type) {
        document.querySelectorAll('#sec-logs .pill').forEach(p => p.classList.remove('active')); btn.classList.add('active');
        renderLogs(type === 'all' ? logs : logs.filter(l => l.level === type));
    };
    window.setPeriod = function (btn, _) { document.querySelectorAll('#sec-analytics .pill').forEach(p => p.classList.remove('active')); btn.classList.add('active'); };
})();

/* ---- HEALTH BARS ---- */
(function () {
    const el = document.getElementById('healthBars'); if (!el) return;
    const services = [
        { label: 'API Gateway', pct: 99, color: '#00e5a0' },
        { label: 'Database', pct: 98, color: '#00e5a0' },
        { label: 'SMS Service', pct: 87, color: '#ffd32a' },
        { label: 'Map Service', pct: 100, color: '#00e5a0' },
    ];
    services.forEach(s => {
        el.innerHTML += `<div class="h-row"><span class="h-row-label">${s.label}</span><div class="h-bar"><div class="h-fill" style="width:${s.pct}%;background:${s.color}"></div></div><span style="font-size:.7rem;font-family:var(--mono);color:${s.color};min-width:36px;text-align:right">${s.pct}%</span></div>`;
    });
})();
