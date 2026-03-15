/* ==========================================================
   LIFELINE – Hospital Portal  main.js
   ==========================================================*/

/* ---- UTILS ---- */
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rand(a, b) { return Math.random() * (b - a) + a; }

/* ---- RIPPLE ---- */
window.ripple = function (e) {
    const btn = e.currentTarget;
    const r = document.createElement('span'); r.className = 'ripple-effect';
    const rect = btn.getBoundingClientRect();
    r.style.left = (e.clientX - rect.left - 40) + 'px'; r.style.top = (e.clientY - rect.top - 40) + 'px';
    btn.appendChild(r); setTimeout(() => r.remove(), 700);
};

/* ---- SIDEBAR & SECTION SWITCHING ---- */
window.toggleSidebar = function () {
    const sb = document.getElementById('sidebar');
    const mw = document.querySelector('.main-wrap');
    sb.classList.toggle('open'); sb.classList.toggle('collapsed');
    mw && mw.classList.toggle('full');
};

window.showSection = function (id, link) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const sec = document.getElementById('section-' + id); if (sec) sec.classList.add('active');
    if (link) link.classList.add('active');
    const titles = { dashboard: 'Dashboard', beds: 'Bed Management', requests: 'Incoming Requests', patients: 'Patient Queue', resources: 'Resource Inventory', ambulances: 'Ambulance Fleet', staff: 'Staff On Duty', blood: 'Blood Bank' };
    const tt = document.getElementById('topbarTitle'); if (tt) tt.textContent = titles[id] || id;
    return false;
};

/* ---- LIVE CLOCK ---- */
(function clock() {
    const el = document.getElementById('topbarTime'); if (!el) return;
    function tick() {
        const now = new Date();
        el.textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    tick(); setInterval(tick, 1000);
})();

/* ---- CHARTS (Canvas-drawn, no library) ---- */
(function drawOccupancyChart() {
    const canvas = document.getElementById('occupancyChart'); if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.offsetWidth || 700; canvas.height = 180;
    const data = [72, 78, 65, 82, 88, 74, 80]; // % occupancy per day
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const W = canvas.width, H = canvas.height, pad = 36;
    const maxVal = 100;
    const barW = (W - pad * 2) / data.length;

    ctx.clearRect(0, 0, W, H);

    // Grid lines
    for (let i = 0; i <= 4; i++) {
        const y = pad + (H - pad * 2) * (1 - i / 4);
        ctx.beginPath(); ctx.strokeStyle = 'rgba(0,194,255,0.08)'; ctx.lineWidth = 1;
        ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
        ctx.fillStyle = 'rgba(232,244,253,0.4)'; ctx.font = '10px Inter';
        ctx.fillText((i * 25) + '%', 0, y + 4);
    }

    // Gradient line
    const grd = ctx.createLinearGradient(pad, 0, W - pad, 0);
    grd.addColorStop(0, '#00c2ff'); grd.addColorStop(1, '#00e5a0');
    ctx.beginPath(); ctx.strokeStyle = grd; ctx.lineWidth = 2.5;
    ctx.shadowBlur = 10; ctx.shadowColor = '#00c2ff';
    data.forEach((v, i) => {
        const x = pad + barW * i + barW / 2;
        const y = pad + (H - pad * 2) * (1 - v / maxVal);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke(); ctx.shadowBlur = 0;

    // Fill under line
    const areaGrd = ctx.createLinearGradient(0, pad, 0, H - pad);
    areaGrd.addColorStop(0, 'rgba(0,194,255,0.14)'); areaGrd.addColorStop(1, 'rgba(0,194,255,0)');
    ctx.beginPath();
    data.forEach((v, i) => {
        const x = pad + barW * i + barW / 2, y = pad + (H - pad * 2) * (1 - v / maxVal);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.lineTo(pad + barW * (data.length - 1) + barW / 2, H - pad);
    ctx.lineTo(pad + barW / 2, H - pad); ctx.closePath();
    ctx.fillStyle = areaGrd; ctx.fill();

    // Dots
    data.forEach((v, i) => {
        const x = pad + barW * i + barW / 2, y = pad + (H - pad * 2) * (1 - v / maxVal);
        ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#00c2ff'; ctx.shadowBlur = 8; ctx.shadowColor = '#00c2ff';
        ctx.fill(); ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(232,244,253,0.5)'; ctx.font = '10px Inter';
        ctx.fillText(labels[i], x - 8, H - 6);
    });
})();

(function drawPieChart() {
    const canvas = document.getElementById('pieChart'); if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = 160; canvas.height = 160;
    const slices = [
        { label: 'Available', val: 148, color: '#00e5a0' },
        { label: 'Occupied', val: 182, color: '#ff4757' },
        { label: 'Reserved', val: 40, color: '#ffd32a' },
        { label: 'ICU', val: 22, color: '#a855f7' }
    ];
    const total = slices.reduce((a, s) => a + s.val, 0);
    let start = -Math.PI / 2;
    slices.forEach(s => {
        const angle = (s.val / total) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(80, 80); ctx.arc(80, 80, 72, start, start + angle);
        ctx.closePath(); ctx.fillStyle = s.color;
        ctx.shadowBlur = 8; ctx.shadowColor = s.color;
        ctx.fill(); ctx.shadowBlur = 0;
        start += angle;
    });
    // Center hole
    ctx.beginPath(); ctx.arc(80, 80, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#081425'; ctx.fill();
    ctx.fillStyle = '#e8f4fd'; ctx.font = 'bold 13px Orbitron,Inter';
    ctx.textAlign = 'center'; ctx.fillText(total, 80, 84); ctx.textAlign = 'start';

    // Legend
    const legend = document.getElementById('pieLegend'); if (!legend) return;
    legend.innerHTML = '';
    slices.forEach(s => {
        const pct = Math.round(s.val / total * 100);
        legend.innerHTML += `<div class="pie-legend-item"><span class="pie-dot" style="background:${s.color}"></span><span style="flex:1">${s.label}</span><span style="font-weight:700;font-size:.72rem">${pct}%</span></div>`;
    });
})();

/* ---- ACTIVITY FEED ---- */
(function buildActivity() {
    const el = document.getElementById('activityFeed'); if (!el) return;
    const items = [
        { icon: '🚨', text: 'Emergency request: ICU bed from Connaught Place', badge: 'urgent', time: 'Just now' },
        { icon: '🛏️', text: 'Bed B-24 assigned to patient Ravi Kumar', badge: 'ok', time: '2m ago' },
        { icon: '🚑', text: 'Ambulance Alpha dispatched to Dwarka Sector 7', badge: 'info', time: '5m ago' },
        { icon: '💧', text: 'Blood unit O− transfused – Ward 3', badge: 'ok', time: '9m ago' },
        { icon: '🚨', text: 'High priority: ventilator request incoming', badge: 'urgent', time: '12m ago' },
        { icon: '👨‍⚕️', text: 'Dr. Meena checked in – Night Shift', badge: 'info', time: '18m ago' },
        { icon: '🛏️', text: 'Patient discharged from ICU – Bed freed', badge: 'ok', time: '24m ago' },
    ];
    items.forEach(i => {
        el.innerHTML += `
      <div class="activity-item">
        <span class="act-icon">${i.icon}</span>
        <span class="act-text">${i.text}</span>
        <span class="act-badge ${i.badge}">${i.badge.toUpperCase()}</span>
        <span class="act-time">${i.time}</span>
      </div>`;
    });
})();

/* ---- BED GRID ---- */
(function buildBeds() {
    const wardSummary = document.getElementById('wardSummary');
    const bedGrid = document.getElementById('bedGrid');
    if (!wardSummary || !bedGrid) return;

    const wards = [
        { name: 'General', total: 80, available: 32, occupied: 40, reserved: 8 },
        { name: 'ICU', total: 22, available: 10, occupied: 10, reserved: 2 },
        { name: 'Surgical', total: 40, available: 18, occupied: 19, reserved: 3 },
        { name: 'Paediatric', total: 30, available: 20, occupied: 8, reserved: 2 },
        { name: 'Maternity', total: 25, available: 16, occupied: 8, reserved: 1 },
        { name: 'Emergency', total: 15, available: 5, occupied: 10, reserved: 0 },
    ];

    wards.forEach(w => {
        wardSummary.innerHTML += `
      <div class="ward-chip">
        <h4>${w.name}</h4>
        <div class="ward-num" style="color:${w.available > 0 ? 'var(--green)' : 'var(--red)'}">${w.available}</div>
        <div class="ward-sub">of ${w.total} available</div>
      </div>`;
    });

    const types = ['available', 'occupied', 'reserved', 'icu'];
    const icons = { available: '🟢', occupied: '🔴', reserved: '🟡', icu: '🟣' };
    for (let i = 1; i <= 120; i++) {
        const t = pick(types);
        const cell = document.createElement('div'); cell.className = `bed-cell ${t}`;
        cell.innerHTML = `<span class="bed-icon">${icons[t]}</span><span>B-${String(i).padStart(3, '0')}</span>`;
        cell.title = `Bed B-${String(i).padStart(3, '0')} – ${t}`;
        bedGrid.appendChild(cell);
    }
})();

/* ---- INCOMING REQUESTS ---- */
(function buildRequests() {
    const list = document.getElementById('requestsList'); if (!list) return;
    const reqs = [
        { type: 'icu', title: 'ICU Bed Urgently Needed', patient: 'Rajesh Gupta, 58M', loc: 'Connaught Place, Delhi', eta: '3 min', urgency: 'high', urgencyLabel: '🔴 High Priority' },
        { type: 'bed', title: 'General Bed Request', patient: 'Sunita Devi, 42F', loc: 'Karol Bagh, Delhi', eta: '8 min', urgency: 'med', urgencyLabel: '🟡 Medium' },
        { type: 'ambulance', title: 'Ambulance Dispatch Requested', patient: 'Unknown, Road Accident', loc: 'NH-48 Gurugram', eta: '5 min', urgency: 'high', urgencyLabel: '🔴 High Priority' },
        { type: 'icu', title: 'Cardiac ICU Slot Required', patient: 'Mohan Singh, 65M', loc: 'Rajouri Garden, Delhi', eta: '6 min', urgency: 'high', urgencyLabel: '🔴 High Priority' },
        { type: 'bed', title: 'Maternity Ward Bed', patient: 'Priya Sharma, 28F', loc: 'Dwarka, Delhi', eta: '12 min', urgency: 'low', urgencyLabel: '🟢 Normal' },
        { type: 'ambulance', title: 'Stroke Patient Transfer', patient: 'K. Reddy, 70M', loc: 'Vasant Kunj, Delhi', eta: '4 min', urgency: 'high', urgencyLabel: '🔴 High Priority' },
        { type: 'bed', title: 'Post-Surgery Recovery Bed', patient: 'Amit Kumar, 35M', loc: 'Saket, Delhi', eta: '15 min', urgency: 'med', urgencyLabel: '🟡 Medium' },
    ];
    reqs.forEach(r => {
        const card = document.createElement('div');
        card.className = `req-card${r.urgency === 'high' ? ' urgent-border' : ''}`;
        card.dataset.type = r.type;
        card.innerHTML = `
      <div class="req-left">
        <span class="req-type-badge ${r.type}">${r.type.toUpperCase()}</span>
        <h4>${r.title}</h4>
        <p>👤 ${r.patient}</p>
        <div class="req-meta">
          <span>📍 ${r.loc}</span>
          <span>⏱ ETA: ${r.eta}</span>
        </div>
      </div>
      <div class="req-actions">
        <div class="req-urgency ${r.urgency}">${r.urgencyLabel}</div>
        <button class="btn-accept" onclick="ripple(event)">✅ Accept</button>
        <button class="btn-reject" onclick="ripple(event)">❌ Decline</button>
      </div>
    `;
        list.appendChild(card);
    });
})();

window.filterReq = function (btn, type) {
    document.querySelectorAll('.req-filter .pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.req-card').forEach(c => {
        c.style.display = (type === 'all' || c.dataset.type === type) ? '' : 'none';
    });
};

/* ---- PATIENT TABLE ---- */
(function buildPatients() {
    const tbody = document.getElementById('patientBody'); if (!tbody) return;
    const patients = [
        { token: 'T-001', name: 'Ravi Kumar', age: 45, cond: 'Chest Pain', ward: 'ICU', status: 'critical', wait: '8 min' },
        { token: 'T-002', name: 'Savita Devi', age: 62, cond: 'Diabetes', ward: 'General', status: 'waiting', wait: '24 min' },
        { token: 'T-003', name: 'Rohit Jain', age: 28, cond: 'Fracture', ward: 'Surgical', status: 'admitted', wait: '—' },
        { token: 'T-004', name: 'Priya Rao', age: 35, cond: 'Maternity', ward: 'Maternity', status: 'admitted', wait: '—' },
        { token: 'T-005', name: 'Arjun Singh', age: 71, cond: 'Stroke', ward: 'ICU', status: 'critical', wait: '—' },
        { token: 'T-006', name: 'Meena Sharma', age: 50, cond: 'Hypertension', ward: 'General', status: 'waiting', wait: '35 min' },
        { token: 'T-007', name: 'Deepak Gupta', age: 40, cond: 'Appendicitis', ward: 'Surgical', status: 'waiting', wait: '18 min' },
        { token: 'T-008', name: 'Kiran Patel', age: 22, cond: 'Fever', ward: 'General', status: 'discharged', wait: '—' },
    ];
    patients.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
      <td><strong style="font-family:var(--mono);font-size:.78rem">${p.token}</strong></td>
      <td>${p.name}</td><td>${p.age}</td><td>${p.cond}</td><td>${p.ward}</td>
      <td><span class="status-chip ${p.status}">${p.status.charAt(0).toUpperCase() + p.status.slice(1)}</span></td>
      <td>${p.wait}</td>
      <td><button class="tbl-btn" onclick="ripple(event)">View</button></td>
    `;
        tbody.appendChild(tr);
    });
})();

/* ---- RESOURCES ---- */
(function buildResources() {
    const grid = document.getElementById('resourceGrid'); if (!grid) return;
    const resources = [
        { icon: '🫧', name: 'Oxygen Cylinders', count: 80, unit: 'cylinders', pct: 80, level: 'green' },
        { icon: '💨', name: 'Ventilators', count: 12, unit: 'units', pct: 60, level: 'green' },
        { icon: '💉', name: 'IV Drips', count: 340, unit: 'units', pct: 85, level: 'green' },
        { icon: '🩹', name: 'Surgical Kits', count: 95, unit: 'kits', pct: 70, level: 'green' },
        { icon: '💊', name: 'Medicines', count: 42, unit: 'types in stock', pct: 90, level: 'green' },
        { icon: '🧪', name: 'Test Kits', count: 200, unit: 'kits', pct: 50, level: 'yellow' },
        { icon: '🏥', name: 'Wheelchairs', count: 18, unit: 'units', pct: 40, level: 'yellow' },
        { icon: '🛏️', name: 'Stretchers', count: 8, unit: 'available', pct: 25, level: 'red' },
        { icon: '⚡', name: 'Defibrillators', count: 6, unit: 'units', pct: 75, level: 'green' },
        { icon: '🔬', name: 'Lab Reagents', count: 30, unit: 'types', pct: 35, level: 'red' },
    ];
    resources.forEach(r => {
        const card = document.createElement('div'); card.className = 'res-card';
        card.innerHTML = `
      <div class="res-icon">${r.icon}</div>
      <div class="res-name">${r.name}</div>
      <div class="res-count">${r.count} <span class="res-unit">${r.unit}</span></div>
      <div class="res-bar"><div class="res-fill ${r.level}" style="width:${r.pct}%"></div></div>
    `;
        grid.appendChild(card);
    });
})();

/* ---- AMBULANCE FLEET ---- */
(function buildFleet() {
    const grid = document.getElementById('ambulanceFleetGrid'); if (!grid) return;
    const fleet = [
        { name: 'Alpha – ALS 01', type: 'Advanced Life Support', status: 'active', statusLabel: 'Active', crew: 'Paramedic + EMT', loc: 'En Route – Dwarka Sector 7' },
        { name: 'Bravo – BLS 02', type: 'Basic Life Support', status: 'standby', statusLabel: 'Standby', crew: 'EMT + Driver', loc: 'Base – Hospital Bay' },
        { name: 'Charlie – ALS 03', type: 'Trauma Response', status: 'en-route', statusLabel: 'En Route', crew: '2 Paramedics', loc: 'NH-48 Gurugram' },
        { name: 'Delta – NEO 04', type: 'Neonatal Emergency', status: 'standby', statusLabel: 'Standby', crew: 'Neonatal Nurse', loc: 'Base – Hospital Bay' },
        { name: 'Echo – BLS 05', type: 'Basic Life Support', status: 'active', statusLabel: 'Active', crew: 'EMT + Driver', loc: 'Returning – Karol Bagh' },
        { name: 'Foxtrot – ALS 06', type: 'Advanced Life Support', status: 'standby', statusLabel: 'Standby', crew: 'Paramedic + EMT', loc: 'Base – Hospital Bay' },
    ];
    fleet.forEach(f => {
        const card = document.createElement('div'); card.className = 'fleet-card';
        card.innerHTML = `
      <div class="fleet-top"><div class="fleet-icon">🚑</div><div><h3>${f.name}</h3><p>${f.type}</p></div></div>
      <div class="fleet-status"><span class="fleet-dot ${f.status}"></span>${f.statusLabel}</div>
      <div class="fleet-meta">👥 ${f.crew}<br>📍 ${f.loc}</div>
      <button class="fleet-btn" onclick="ripple(event)">📡 Track / Dispatch</button>
    `;
        grid.appendChild(card);
    });
})();

/* ---- STAFF ---- */
(function buildStaff() {
    const grid = document.getElementById('staffGrid'); if (!grid) return;
    const staff = [
        { name: 'Dr. A. Sharma', role: 'Cardiologist', emoji: '👨‍⚕️', shift: 'Day – 08:00–20:00' },
        { name: 'Dr. S. Mehta', role: 'Neurologist', emoji: '👩‍⚕️', shift: 'Day – 08:00–20:00' },
        { name: 'Dr. R. Kumar', role: 'Surgeon', emoji: '🧑‍⚕️', shift: 'Night – 20:00–08:00' },
        { name: 'Nurse Priya', role: 'ICU Nurse', emoji: '👩', shift: 'Day – 06:00–18:00' },
        { name: 'Nurse Rahul', role: 'ER Nurse', emoji: '👨', shift: 'Night – 18:00–06:00' },
        { name: 'Dr. K. Rao', role: 'Paediatrician', emoji: '👩‍⚕️', shift: 'Day – 09:00–21:00' },
        { name: 'Dr. V. Singh', role: 'Orthopaedic', emoji: '👨‍⚕️', shift: 'Day – 08:00–20:00' },
        { name: 'Nurse Sunita', role: 'OT Nurse', emoji: '👩', shift: 'Night – 20:00–08:00' },
        { name: 'Dr. M. Joshi', role: 'Gynaecologist', emoji: '👩‍⚕️', shift: 'Day – 08:00–18:00' },
        { name: 'Dr. P. Gupta', role: 'Anaesthetist', emoji: '🧑‍⚕️', shift: 'On-Call' },
    ];
    staff.forEach(s => {
        const card = document.createElement('div'); card.className = 'staff-card';
        card.innerHTML = `
      <div class="staff-avatar">${s.emoji}</div>
      <div class="staff-name">${s.name}</div>
      <div class="staff-role">${s.role}</div>
      <div class="staff-shift">🕐 ${s.shift}</div>
    `;
        grid.appendChild(card);
    });
})();

/* ---- BLOOD BANK ---- */
(function buildBlood() {
    const grid = document.getElementById('bloodGrid'); if (!grid) return;
    const groups = [
        { group: 'A+', units: 58, pct: 75 }, { group: 'A−', units: 14, pct: 40 },
        { group: 'B+', units: 72, pct: 90 }, { group: 'B−', units: 9, pct: 25 },
        { group: 'AB+', units: 31, pct: 60 }, { group: 'AB−', units: 6, pct: 18 },
        { group: 'O+', units: 95, pct: 95 }, { group: 'O−', units: 12, pct: 35 },
    ];
    groups.forEach(g => {
        const card = document.createElement('div'); card.className = 'blood-type-card';
        card.innerHTML = `
      <div class="blood-type-symbol">${g.group}</div>
      <div class="blood-type-units">${g.units}</div>
      <div class="blood-type-label">units available</div>
      <div class="blood-mini-bar"><div class="blood-mini-fill" style="width:${g.pct}%"></div></div>
    `;
        grid.appendChild(card);
    });
})();
