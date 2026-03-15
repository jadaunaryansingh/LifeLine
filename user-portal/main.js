/* ==========================================================
   LIFELINE – main.js  (User Portal)
   ==========================================================*/

/* ---- UTILS ---- */
function rand(a, b) { return Math.random() * (b - a) + a; }
function pick(arr) { return arr[Math.floor(rand(0, arr.length))]; }

/* ---- RIPPLE ---- */
window.ripple = function (e) {
    const btn = e.currentTarget;
    const r = document.createElement('span');
    r.className = 'ripple-effect';
    const rect = btn.getBoundingClientRect();
    r.style.left = (e.clientX - rect.left - 40) + 'px';
    r.style.top = (e.clientY - rect.top - 40) + 'px';
    btn.appendChild(r);
    setTimeout(() => r.remove(), 700);
};

/* ---- SCROLL TO SECTION ---- */
window.scrollTo = function (id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

/* ---- MOBILE MENU ---- */
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger && hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
});
window.closeMobile = function () { mobileMenu && mobileMenu.classList.remove('open'); };

/* ---- HOSPITAL FILTER ---- */
let activeFilter = 'all';
window.setFilter = function (btn, val) {
    activeFilter = val;
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.h-card').forEach(card => {
        if (val === 'all') { card.style.display = ''; return; }
        const tags = (card.dataset.tags || '').split(',');
        card.style.display = tags.includes(val) ? '' : 'none';
    });
};

/* ---- HOSPITAL SEARCH ---- */
const hospitalSearchEl = document.getElementById('hospitalSearch');
hospitalSearchEl && hospitalSearchEl.addEventListener('input', function () {
    const q = this.value.toLowerCase();
    document.querySelectorAll('.h-card').forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(q) ? '' : 'none';
    });
});

/* ---- PROFILE MODAL ---- */
const profileBtn = document.getElementById('profileBtn');
const profileModal = document.getElementById('profileModal');
profileBtn && profileBtn.addEventListener('click', () => {
    profileModal && profileModal.classList.add('open');
});
window.closeModal = function () { profileModal && profileModal.classList.remove('open'); };
profileModal && profileModal.addEventListener('click', function (e) {
    if (e.target === profileModal) closeModal();
});

/* ---- PARTICLE CANVAS ---- */
(function () {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, particles = [];
    function resize() { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; }
    resize(); window.addEventListener('resize', resize);
    const COLORS = ['rgba(0,194,255,', 'rgba(0,229,160,', 'rgba(0,128,255,'];
    class P {
        constructor() { this.reset(); }
        reset() { this.x = rand(0, W); this.y = rand(0, H); this.r = rand(.5, 2.2); this.vx = rand(-.3, .3); this.vy = rand(-.5, -.1); this.a = rand(.1, .45); this.c = pick(COLORS); }
        tick() { this.x += this.vx; this.y += this.vy; this.a -= .0007; if (this.y < -5 || this.a <= 0) this.reset(); }
        draw() { ctx.beginPath(); ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2); ctx.fillStyle = this.c + this.a + ')'; ctx.fill(); }
    }
    for (let i = 0; i < 120; i++) particles.push(new P());
    function loop() { ctx.clearRect(0, 0, W, H); particles.forEach(p => { p.tick(); p.draw(); }); requestAnimationFrame(loop); }
    loop();
})();

/* ---- NAVBAR SCROLL ---- */
window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (nav) nav.style.background = window.scrollY > 40 ? 'rgba(5,13,26,.96)' : 'rgba(5,13,26,.75)';
});

/* ---- COUNTERS ---- */
function animateCounter(el) {
    const target = +el.dataset.target, dur = 2200, start = performance.now();
    function step(now) {
        const t = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - t, 4);
        el.textContent = Math.floor(eased * target).toLocaleString();
        if (t < 1) requestAnimationFrame(step);
        else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
}

/* ---- INTERSECTION OBSERVER ---- */
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        if (el.classList.contains('reveal')) {
            const d = +(el.dataset.delay || 0);
            setTimeout(() => el.classList.add('visible'), d);
        }
        if (el.classList.contains('counter')) { animateCounter(el); io.unobserve(el); }
    });
}, { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
document.querySelectorAll('.counter').forEach(el => io.observe(el));

/* ---- HOSPITAL CARDS ---- */
(function buildHospitals() {
    const grid = document.getElementById('hospitalGrid');
    if (!grid) return;
    const hospitals = [
        { name: 'AIIMS New Delhi', area: 'Ansari Nagar, New Delhi', bedStatus: 'green', label: 'Available', beds: 148, icu: 22, oxygen: 80, vent: 12, tags: 'available,icu,oxygen,ventilator' },
        { name: 'Safdarjung Hospital', area: 'Safdarjung, New Delhi', bedStatus: 'yellow', label: 'Limited', beds: 34, icu: 6, oxygen: 30, vent: 3, tags: 'icu,oxygen' },
        { name: 'Max Super Specialty', area: 'Saket, New Delhi', bedStatus: 'green', label: 'Available', beds: 95, icu: 18, oxygen: 60, vent: 9, tags: 'available,icu,oxygen,ventilator' },
        { name: 'Apollo Hospitals', area: 'Jasola, New Delhi', bedStatus: 'green', label: 'Available', beds: 72, icu: 14, oxygen: 45, vent: 7, tags: 'available,icu,oxygen,ventilator' },
        { name: 'Fortis Hospital', area: 'Shalimar Bagh, Delhi', bedStatus: 'red', label: 'Full', beds: 0, icu: 0, oxygen: 5, vent: 0, tags: 'oxygen' },
        { name: 'Medanta The Medicity', area: 'Sector 38, Gurugram', bedStatus: 'yellow', label: 'Limited', beds: 21, icu: 4, oxygen: 20, vent: 2, tags: 'icu,oxygen' },
        { name: 'Sir Ganga Ram Hospital', area: 'Rajinder Nagar, Delhi', bedStatus: 'green', label: 'Available', beds: 56, icu: 11, oxygen: 40, vent: 6, tags: 'available,icu,oxygen,ventilator' },
        { name: 'BL Kapoor Hospital', area: 'Pusa Road, New Delhi', bedStatus: 'green', label: 'Available', beds: 43, icu: 8, oxygen: 28, vent: 4, tags: 'available,icu,oxygen,ventilator' },
        { name: 'GTB Hospital', area: 'Shahdara, Delhi', bedStatus: 'red', label: 'Full', beds: 0, icu: 1, oxygen: 3, vent: 0, tags: 'icu,oxygen' },
        { name: 'Yashoda Super Spec.', area: 'Kaushambi, Ghaziabad', bedStatus: 'yellow', label: 'Limited', beds: 15, icu: 3, oxygen: 12, vent: 1, tags: 'icu,oxygen,ventilator' },
        { name: 'Primus Super Specialty', area: 'Chanakyapuri, Delhi', bedStatus: 'green', label: 'Available', beds: 38, icu: 7, oxygen: 22, vent: 5, tags: 'available,icu,oxygen,ventilator' },
        { name: 'Manipal Hospital', area: 'Dwarka, New Delhi', bedStatus: 'green', label: 'Available', beds: 61, icu: 13, oxygen: 38, vent: 8, tags: 'available,icu,oxygen,ventilator' },
    ];
    hospitals.forEach((h, i) => {
        const card = document.createElement('div');
        card.className = 'h-card reveal';
        card.dataset.delay = i * 60;
        card.dataset.tags = h.tags;
        io.observe(card);
        card.innerHTML = `
      <div class="h-card-top">
        <h3>🏥 ${h.name}</h3>
        <span class="h-status ${h.bedStatus}">${h.label}</span>
      </div>
      <p class="h-card-address">📍 ${h.area}</p>
      <div class="h-resources">
        <div class="h-res"><span class="h-res-num" style="color:${h.bedStatus === 'red' ? 'var(--red)' : h.bedStatus === 'yellow' ? 'var(--yellow)' : 'var(--green)'}">${h.beds}</span><span class="h-res-label">Beds</span></div>
        <div class="h-res"><span class="h-res-num">${h.icu}</span><span class="h-res-label">ICU</span></div>
        <div class="h-res"><span class="h-res-num">${h.oxygen}</span><span class="h-res-label">O₂ Cyl.</span></div>
        <div class="h-res"><span class="h-res-num">${h.vent}</span><span class="h-res-label">Ventilators</span></div>
      </div>
      <div class="h-card-actions">
        <button class="h-btn primary" onclick="ripple(event)">📞 Contact</button>
        <button class="h-btn" onclick="ripple(event)">🗺️ Directions</button>
        <button class="h-btn" onclick="ripple(event)">🛏️ Book Bed</button>
      </div>
    `;
        grid.appendChild(card);
    });
})();

/* ---- HOSPITAL MAP ---- */
(function buildMap() {
    const grid = document.getElementById('mapGrid'); if (!grid) return;
    const hospitals = ['AIIMS', 'Safdarjung', 'RML', 'GTB', 'Lok Nayan', 'City Hosp', 'Max Super', 'Medanta', 'Apollo', 'Fortis', 'Sir Ganga', 'Moolchand', 'Holy Fam', 'St Stephen', 'BL Kapoor', 'Manipal', 'Batra', 'Primus', 'Indraprastha', 'Pushpawati', 'Rajiv GHC', 'Deen Dayal', 'Deep Chand', 'Guru Teg', 'Vardhman', 'National', 'Sahara', 'Metro', 'Columbia', 'Max Vaishali', 'Yashoda', 'Shanti Mukand'];
    const statuses = ['green', 'green', 'green', 'yellow', 'yellow', 'red'];
    hospitals.forEach((name, i) => {
        const status = pick(statuses);
        const div = document.createElement('div'); div.className = 'map-marker';
        div.innerHTML = `<div class="marker-dot ${status}" style="animation-delay:${i * 80}ms"></div><span class="marker-label">${name}</span>`;
        div.title = name; grid.appendChild(div);
    });
})();

/* ---- SOS BUTTON ---- */
let sosHold = null;
window.triggerSOS = function () {
    const btn = document.getElementById('sosBtn');
    if (!btn) return;
    btn.style.transform = 'scale(0.93)';
    setTimeout(() => { btn.style.transform = ''; }, 150);
    const toast = document.getElementById('sosToast');
    if (toast) { toast.classList.add('active'); setTimeout(() => toast.classList.remove('active'), 4500); }
};
const sosBtn = document.getElementById('sosBtn');
if (sosBtn) {
    sosBtn.addEventListener('mousedown', () => {
        sosHold = setTimeout(() => { window.triggerSOS(); }, 2000);
    });
    sosBtn.addEventListener('mouseup', () => { clearTimeout(sosHold); });
    sosBtn.addEventListener('mouseleave', () => { clearTimeout(sosHold); });
    sosBtn.addEventListener('touchstart', () => {
        sosHold = setTimeout(() => { window.triggerSOS(); }, 2000);
    }, { passive: true });
    sosBtn.addEventListener('touchend', () => { clearTimeout(sosHold); });
}

/* ---- AMBULANCE CARDS ---- */
(function buildAmbulances() {
    const grid = document.getElementById('ambulanceGrid'); if (!grid) return;
    const ambulances = [
        { name: 'ALS Unit – Alpha', type: 'Advanced Life Support', eta: '4 min', dist: '1.2 km', crew: 'Paramedic + EMT' },
        { name: 'BLS Unit – Bravo', type: 'Basic Life Support', eta: '6 min', dist: '2.1 km', crew: 'EMT + Driver' },
        { name: 'Trauma Unit – Charlie', type: 'Trauma Response', eta: '3 min', dist: '0.8 km', crew: '2 Paramedics' },
        { name: 'Neonatal Unit – Delta', type: 'Neonatal Emergency', eta: '9 min', dist: '3.4 km', crew: 'Neonatal Nurse' },
        { name: 'ALS Unit – Echo', type: 'Advanced Life Support', eta: '7 min', dist: '2.7 km', crew: 'Paramedic + EMT' },
        { name: 'BLS Unit – Foxtrot', type: 'Basic Life Support', eta: '5 min', dist: '1.9 km', crew: 'EMT + Driver' },
    ];
    ambulances.forEach((a, i) => {
        const card = document.createElement('div'); card.className = 'amb-card reveal'; card.dataset.delay = i * 80; io.observe(card);
        card.innerHTML = `
      <div class="amb-top"><div class="amb-icon">🚑</div><div><h3>${a.name}</h3><p>${a.type}</p></div></div>
      <div class="amb-meta">
        <div class="amb-meta-item"><span class="amb-meta-label">ETA</span><span class="amb-meta-val">${a.eta}</span></div>
        <div class="amb-meta-item"><span class="amb-meta-label">Distance</span><span class="amb-meta-val">${a.dist}</span></div>
        <div class="amb-meta-item"><span class="amb-meta-label">Crew</span><span class="amb-meta-val" style="font-size:.78rem">${a.crew}</span></div>
      </div>
      <button class="amb-btn" onclick="ripple(event)">📞 Request This Ambulance</button>
    `;
        grid.appendChild(card);
    });
})();

/* ---- BLOOD GROUP FILTER ---- */
(function buildDonors() {
    const grid = document.getElementById('donorsGrid'); if (!grid) return;
    const emojis = ['👨', '👩', '👦', '👧', '🧑', '👨‍⚕️', '👩‍⚕️', '🧓', '👴', '👵'];
    const groups = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−'];
    const cities = ['Delhi', 'Mumbai', 'Bengaluru', 'Chennai', 'Kolkata', 'Pune', 'Hyderabad', 'Jaipur', 'Lucknow', 'Ahmedabad'];
    const names = ['Aryan S.', 'Priya K.', 'Rohan M.', 'Anita D.', 'Sanjay P.', 'Meena R.', 'Vikram T.', 'Kavya N.', 'Rahul J.', 'Sneha L.', 'Amit B.', 'Pooja G.', 'Harsh V.', 'Divya C.'];
    const donors = [];
    for (let i = 0; i < 14; i++) {
        const group = groups[i % groups.length];
        const card = document.createElement('div'); card.className = 'donor-card reveal'; card.dataset.delay = i * 60; card.dataset.group = group; io.observe(card);
        card.innerHTML = `
      <div class="donor-avatar">${pick(emojis)}</div>
      <div class="blood-badge">${group}</div>
      <div class="donor-name">${names[i]}</div>
      <div class="donor-city">📍 ${pick(cities)}</div>
      <div class="donor-available"><span style="width:6px;height:6px;background:var(--green);border-radius:50%;display:inline-block;box-shadow:0 0 6px var(--green)"></span> Available Now</div>
    `;
        grid.appendChild(card); donors.push(card);
    }

    // Blood group filter buttons
    const picker = document.getElementById('bloodGroupPicker');
    if (picker) {
        picker.querySelectorAll('.bg-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                picker.querySelectorAll('.bg-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const g = this.dataset.group;
                donors.forEach(c => { c.style.display = (g === 'all' || c.dataset.group === g) ? '' : 'none'; });
            });
        });
    }
})();

/* ---- EMERGENCY FEED ---- */
(function buildFeed() {
    const container = document.getElementById('feedScroll'); if (!container) return;
    const items = [
        { icon: '🚨', badge: 'urgent', title: 'Urgent: Ambulance Needed', loc: 'Connaught Place, Delhi', time: 'Just now' },
        { icon: '💧', badge: 'blood', title: 'Blood Required: O− Type', loc: 'AIIMS Emergency Ward', time: '1m ago' },
        { icon: '🏥', badge: 'hospital', title: 'ICU Bed Freed Up', loc: 'Max Super Specialty, Saket', time: '3m ago' },
        { icon: '🚑', badge: 'ambulance', title: 'Ambulance Dispatched', loc: 'Dwarka Sector 7', time: '5m ago' },
        { icon: '💧', badge: 'blood', title: 'Platelet Donor Match Found', loc: 'Fortis, Shalimar Bagh', time: '8m ago' },
        { icon: '🚨', badge: 'urgent', title: 'Road Accident: 3 Injured', loc: 'NH-48, Gurugram Toll', time: '11m ago' },
        { icon: '🏥', badge: 'hospital', title: 'Paediatric Bed Available', loc: 'Kalawati Saran Hospital', time: '14m ago' },
        { icon: '🚑', badge: 'ambulance', title: 'ALS Unit En Route', loc: 'Rajouri Garden, Delhi', time: '17m ago' },
        { icon: '💧', badge: 'blood', title: 'Blood Camp Active Today', loc: 'Nehru Stadium, New Delhi', time: '22m ago' },
        { icon: '🚨', badge: 'urgent', title: 'Cardiac Arrest: Help Needed', loc: 'Lajpat Nagar, Delhi', time: '28m ago' },
        { icon: '🏥', badge: 'hospital', title: 'Surgery Slot Available', loc: 'Apollo Hospitals, Jasola', time: '33m ago' },
        { icon: '🚑', badge: 'ambulance', title: 'Stroke Patient Transported', loc: 'Pitampura, North Delhi', time: '40m ago' },
    ];
    items.forEach((t, i) => {
        const div = document.createElement('div'); div.className = 'feed-item';
        div.style.animationDelay = (i * 70) + 'ms';
        div.innerHTML = `
      <div class="feed-icon">${t.icon}</div>
      <div class="feed-body">
        <div class="feed-badge ${t.badge}">${t.badge.toUpperCase()}</div>
        <h4>${t.title}</h4>
        <p>📍 ${t.loc}</p>
      </div>
      <div class="feed-time">${t.time}</div>
    `;
        container.appendChild(div);
    });

    // Infinite auto-scroll
    const clone = container.cloneNode(true); container.parentNode.appendChild(clone);
    let pos = 0;
    function tick() { pos += 0.5; if (pos >= container.scrollHeight) pos = 0; container.style.transform = `translateY(-${pos}px)`; clone.style.transform = `translateY(-${pos}px)`; requestAnimationFrame(tick); }
    tick();
})();

/* ---- HEARTBEAT FOOTER CANVAS ---- */
(function () {
    const canvas = document.getElementById('heartbeatCanvas'); if (!canvas) return;
    const ctx = canvas.getContext('2d'); let W, H;
    function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
    resize(); window.addEventListener('resize', resize);
    let offset = 0;
    const ecg = [0, 0, 0, .1, 0, 0, -.05, 0, 0, .15, 0, 0, .5, 1, -1, .5, .2, .1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    function draw(yBase, color, speed, scaleY) {
        ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.shadowBlur = 6; ctx.shadowColor = color;
        const step = W / 60;
        for (let x = 0; x <= W + step; x += step) {
            const idx = Math.floor((x + offset * speed) / step) % ecg.length;
            const y = yBase - ecg[Math.abs(idx)] * scaleY * H;
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke(); ctx.shadowBlur = 0;
    }
    function loop() { ctx.clearRect(0, 0, W, H); draw(H * .35, 'rgba(0,194,255,.7)', 1.2, .25); draw(H * .65, 'rgba(0,229,160,.5)', .8, .18); offset += .5; requestAnimationFrame(loop); }
    loop();
})();

/* ---- PARALLAX ---- */
window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    const bg = document.querySelector('.hero-bg-gradient');
    if (bg) bg.style.transform = `translateY(${sy * .28}px)`;
    document.querySelectorAll('.fi').forEach((el, i) => { el.style.transform = `translateY(${sy * (0.04 + i * .01)}px)`; });
});

/* ---- ENTRANCE FADE ---- */
document.addEventListener('DOMContentLoaded', () => {
    document.body.style.opacity = '0';
    requestAnimationFrame(() => { document.body.style.transition = 'opacity .7s ease'; document.body.style.opacity = '1'; });
});
