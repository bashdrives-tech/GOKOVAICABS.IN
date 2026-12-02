/* Go Kovai Cabs - Shared JavaScript Module */

function toggleMenu() {
    const drawer = document.getElementById('navDrawer');
    const overlay = document.getElementById('drawerOverlay');
    if (drawer) drawer.classList.toggle('open');
    if (overlay) overlay.classList.toggle('show');
}

function setCalcMode(mode) {
    if (typeof window.currentMode !== 'undefined') {
        window.currentMode = mode;
    }
    const btns = document.querySelectorAll('.tab-btn');
    btns.forEach(btn => btn.classList.remove('active'));
    
    const targetId = mode === 'oneway' ? 'btn-oneway' : mode === 'airport' ? 'btn-air' : 'btn-city';
    const targetBtn = document.getElementById(targetId);
    if (targetBtn) targetBtn.classList.add('active');
    
    const showExtra = (mode === 'oneway') ? 'flex' : 'none';
    const showTour = (mode === 'oneway') ? 'block' : 'none';
    
    const extraOpts = document.getElementById('oneway-options');
    const tourContainer = document.getElementById('tour-dropdown-container');
    if (extraOpts) extraOpts.style.display = showExtra;
    if (tourContainer) tourContainer.style.display = showTour;
    
    const carSelect = document.getElementById('carSelect');
    if (carSelect) {
        if (mode === 'city') {
            carSelect.options[0].text = "Sedan (Dzire/Etios)";
            carSelect.options[1].text = "SUV (Ertiga/Rumion)";
            carSelect.options[2].text = "Innova Crysta Premium";
            carSelect.options[3].text = "Urbania Luxury (13 Seater)";
        } else {
            carSelect.options[0].text = "Sedan (Dzire/Etios) — ₹14/KM";
            carSelect.options[1].text = "SUV (Ertiga/Rumion) — ₹18/KM";
            carSelect.options[2].text = "Innova Crysta Premium — ₹20/KM";
            carSelect.options[3].text = "Urbania Luxury (13 Seater) — ₹40/KM";
        }
    }

    const fareResult = document.getElementById('fareResult');
    const confirmBtn = document.getElementById('confirmBookingBtn');
    if (fareResult) fareResult.style.display = 'none';
    if (confirmBtn) confirmBtn.style.display = 'none';
}

function calculateFare() {
    const from = document.getElementById('fromCity')?.value;
    const to = document.getElementById('toCity')?.value;
    const kmInput = document.getElementById('manualKm')?.value;
    
    if(!from || !to || !kmInput) {
        alert("Please enter pickup location, drop destination, and approximate KM");
        return;
    }
    
    const oneWayDist = parseFloat(kmInput);
    const carType = document.getElementById('carSelect')?.value || 'sedan';
    const mode = window.currentMode || 'city';
    let resultHTML = `<strong>Total Route Distance:</strong> ${oneWayDist} KM<br>`;
    
    if (mode === 'city') {
        let base = 80;
        let rate = 28;
        
        if (carType === 'suv') {
            base = 100;
            rate = 40;
        } else if (carType === 'innova') {
            base = 150;
            rate = 48;
        } else if (carType === 'urbania') {
            base = 250;
            rate = 60;
        }
        
        let exactFare = base + (oneWayDist * rate);
        let lowerBound = exactFare - 30;
        if (lowerBound < base) lowerBound = base;
        
        resultHTML += `<span style="color:#d4a017; font-size:1.1rem;">Estimated Fare: ₹${Math.round(lowerBound)} ~ ₹${Math.round(exactFare)}</span><br><small style="font-weight:600; color:#4b5563; font-size:11px; display:block; margin-top:3px;">Approximate local city ride calculation window.</small>`;
    } else if (mode === 'airport') {
        let exactFare = 120 + (oneWayDist * 24);
        resultHTML += `<span style="color:#d4a017; font-size:1.1rem;">Estimated Fare: ₹${Math.round(exactFare)}</span><br><small style="font-weight:600; color:#4b5563; font-size:11px; display:block; margin-top:3px;">Standard airport terminal drop/pickup fixed baseline.</small>`;
    } else if (mode === 'oneway') {
        let ratePerKm = carType === 'suv' ? 18 : carType === 'innova' ? 20 : carType === 'urbania' ? 40 : 14;
        const tripTypeEl = document.querySelector('input[name="tripType"]:checked');
        const tripType = tripTypeEl ? tripTypeEl.value : 'oneway';
        
        if (tripType === 'oneway') {
            let billingDist = oneWayDist < 130 ? 130 : oneWayDist;
            let estimatedPrice = (billingDist * ratePerKm) + 400;
            resultHTML += `<span style="color:#d4a017; font-size:1.1rem;">Estimated Fare: ₹${Math.round(estimatedPrice)}</span><br><small style="font-weight:600; color:#4b5563; font-size:11px; display:block; margin-top:3px;">One-Way drop applies 130 KM minimum base logic + driver allowance.</small>`;
        } else {
            let computedRoundDist = oneWayDist * 2;
            let billingDist = computedRoundDist < 250 ? 250 : computedRoundDist;
            let estimatedPrice = (billingDist * (ratePerKm - 1)) + 400;
            resultHTML += `<span style="color:#d4a017; font-size:1.1rem;">Estimated Fare: ₹${Math.round(estimatedPrice)}</span><br><small style="font-weight:600; color:#4b5563; font-size:11px; display:block; margin-top:3px;">Round trips process on a 250 KM daily boundary baseline standard.</small>`;
        }
    }

    const resDiv = document.getElementById("fareResult");

    if (resDiv) {
        resDiv.innerHTML = resultHTML;
        resDiv.style.display = "block";
    }
    
    renderFareMatrix(oneWayDist, mode, from, to);

    const waBtn = document.getElementById('confirmBookingBtn');
    const custName = document.getElementById('custName')?.value || 'Guest';
    const selText = document.getElementById('carSelect')?.options[document.getElementById('carSelect').selectedIndex]?.text || '';
    const waMsg = `*New Booking Request - Go Kovai Cabs*%0AMode: ${mode}%0AName: ${custName}%0AFrom: ${from}%0ATo: ${to}%0ADistance: ${oneWayDist} KM%0AVehicle: ${selText}`;
    
    if (waBtn) {
        waBtn.href = `https://wa.me/919791918800?text=${waMsg}`;
        waBtn.style.display = 'inline-flex';
    }
}

function selectPresetRoute(from, to, km, mode = 'oneway') {
    const fromEl = document.getElementById('fromCity');
    const toEl = document.getElementById('toCity');
    const kmEl = document.getElementById('manualKm');
    
    if (fromEl) fromEl.value = from;
    if (toEl) toEl.value = to;
    if (kmEl) kmEl.value = km;
    
    // Highlight preset chip
    document.querySelectorAll('.preset-chip').forEach(chip => {
        if (chip.getAttribute('data-preset-to') === to) {
            chip.classList.add('active');
        } else {
            chip.classList.remove('active');
        }
    });
    
    setCalcMode(mode);
    calculateFare();
}

function renderFareMatrix(dist, mode, from, to) {
    const matrixContainer = document.getElementById('fareMatrixContainer');
    if (!matrixContainer) return;

    const vehicles = [
        { key: 'sedan', name: 'Maruti Dzire / Etios', spec: '4 Seater • AC Sedan', rate: 14, badge: 'Popular Sedan' },
        { key: 'suv', name: 'Ertiga / Rumion SUV', spec: '6/7 Seater • Family SUV', rate: 18, badge: 'Best Value SUV', featured: true },
        { key: 'innova', name: 'Innova Crysta Luxury', spec: '7 Seater • Executive MUV', rate: 20, badge: 'Luxury Choice' },
        { key: 'urbania', name: 'Force Urbania Luxury', spec: '13 Seater • Recliner Tourer', rate: 40, badge: 'Group Tourer' }
    ];

    let gridHTML = `<div class="fare-matrix-title"><i class="fas fa-car-side text-gold"></i> Live Fare Matrix for ${dist} KM (${from} ➔ ${to})</div><div class="fare-matrix-grid">`;

    vehicles.forEach(v => {
        let estPrice = 0;
        if (mode === 'city') {
            let base = v.key === 'urbania' ? 250 : v.key === 'innova' ? 150 : v.key === 'suv' ? 100 : 80;
            let r = v.key === 'urbania' ? 60 : v.key === 'innova' ? 48 : v.key === 'suv' ? 40 : 28;
            estPrice = base + (dist * r);
        } else if (mode === 'airport') {
            let mult = v.key === 'urbania' ? 45 : v.key === 'innova' ? 32 : v.key === 'suv' ? 28 : 24;
            estPrice = 120 + (dist * mult);
        } else {
            let bDist = dist < 130 ? 130 : dist;
            estPrice = (bDist * v.rate) + 400;
        }
        
        const roundedPrice = Math.round(estPrice);
        const msg = `*Booking Request - Go Kovai Cabs*%0AVehicle: ${v.name}%0AFrom: ${from}%0ATo: ${to}%0ADistance: ${dist} KM%0AEst Fare: ₹${roundedPrice}`;
        const waUrl = `https://wa.me/919791918800?text=${msg}`;

        gridHTML += `
            <div class="matrix-card ${v.featured ? 'featured' : ''}">
                <span class="matrix-badge">${v.badge}</span>
                <div class="matrix-car-name">${v.name}</div>
                <div class="matrix-car-spec">${v.spec}</div>
                <div class="matrix-price">₹${roundedPrice}</div>
                <a href="${waUrl}" target="_blank" onclick="return gtag_report_conversion(this.href);" class="matrix-book-btn">
                    <i class="fab fa-whatsapp"></i> Book ${v.name.split(' ')[0]}
                </a>
            </div>
        `;
    });

    gridHTML += `</div>`;
    matrixContainer.innerHTML = gridHTML;
    matrixContainer.style.display = 'block';
}

function filterFleet(category) {
    document.querySelectorAll('.fleet-filter-btn').forEach(btn => {
        if (btn.getAttribute('data-filter') === category) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    document.querySelectorAll('.fleet-card').forEach(card => {
        const cat = card.getAttribute('data-category');
        if (category === 'all' || cat === category) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

/* Social Proof Live Booking Toast Ticker */
function initBookingToastTicker() {
    const sampleBookings = [
        { title: "🚕 Innova Crysta Booked!", route: "Gandhipuram ➔ Ooty (86 KM)", time: "3 mins ago" },
        { title: "✈️ Airport Taxi Confirmed!", route: "Peelamedu ➔ Coimbatore Airport (12 KM)", time: "Just now" },
        { title: "🚘 One-Way Drop Taxi Booked!", route: "Coimbatore ➔ Chennai (500 KM)", time: "7 mins ago" },
        { title: "🌲 Hill Station Tour Booked!", route: "RS Puram ➔ Munnar (3-Day Package)", time: "12 mins ago" },
        { title: "🚐 Force Urbania Group Booked!", route: "Singanallur ➔ Kodaikanal (170 KM)", time: "15 mins ago" },
        { title: "🕉️ Isha Yoga Transfer!", route: "Coimbatore Airport ➔ Isha Yoga (35 KM)", time: "4 mins ago" }
    ];

    let toastEl = document.getElementById('liveBookingToast');
    if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.id = 'liveBookingToast';
        toastEl.className = 'live-booking-toast';
        toastEl.innerHTML = `
            <div class="toast-icon"><i class="fas fa-check-circle"></i></div>
            <div class="toast-content">
                <span class="toast-title" id="toastTitle">🚕 Innova Crysta Booked!</span>
                <span class="toast-sub" id="toastSub">Gandhipuram ➔ Ooty • 3 mins ago</span>
            </div>
        `;
        document.body.appendChild(toastEl);
    }

    let currentIndex = 0;
    setInterval(() => {
        const booking = sampleBookings[currentIndex];
        const titleEl = document.getElementById('toastTitle');
        const subEl = document.getElementById('toastSub');
        
        if (titleEl && subEl) {
            titleEl.textContent = booking.title;
            subEl.textContent = `${booking.route} • ${booking.time}`;
        }
        
        toastEl.classList.add('show');
        
        setTimeout(() => {
            toastEl.classList.remove('show');
        }, 4500);
        
        currentIndex = (currentIndex + 1) % sampleBookings.length;
    }, 10000);
}

function toggleFaq(btn) {
    const item = btn.closest('.faq-item');
    if (item) {
        item.classList.toggle('active');
    }
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'block';
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = 'none';
}

window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
    }
});

/* Color Theme Management Module */
const THEMES = {
    'red-white': { name: 'Crisp Red & White', desc: 'Modern Red & White Theme', icon: 'fa-taxi' },
    'crimson-dark': { name: 'Midnight Crimson', desc: 'Obsidian & Bold Red (Dark)', icon: 'fa-moon' },
    'taxi-yellow': { name: 'Taxi Yellow', desc: 'Obsidian & Cab Yellow', icon: 'fa-taxi' },
    'emerald-gold': { name: 'Nilgiri Emerald', desc: 'Hill Station Forest Green', icon: 'fa-leaf' },
    'sapphire-blue': { name: 'Sapphire Blue', desc: 'Executive Corporate Blue', icon: 'fa-gem' }
};

function normalizeTheme(themeKey) {
    if (!themeKey || themeKey === 'clean-light' || themeKey === 'bright-gold') return 'red-white';
    if (themeKey === 'gold-navy') return 'crimson-dark';
    return THEMES[themeKey] ? themeKey : 'red-white';
}

function setTheme(themeKey) {
    const key = normalizeTheme(themeKey);
    document.documentElement.setAttribute('data-theme', key);
    try {
        localStorage.setItem('gokovai_theme', key);
    } catch(e) {}
    updateThemeUI(key);
}

function updateThemeUI(activeTheme) {
    const normalized = normalizeTheme(activeTheme);
    document.querySelectorAll('[data-set-theme]').forEach(btn => {
        const t = btn.getAttribute('data-set-theme');
        if (normalizeTheme(t) === normalized) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    const label = document.getElementById('currentThemeLabel');
    if (label && THEMES[normalized]) {
        label.textContent = THEMES[normalized].name;
    }
}

function toggleThemeBar(e) {
    if (e) e.stopPropagation();
    const panel = document.getElementById('themePanel');
    if (panel) panel.classList.toggle('show');
}

// Auto load theme immediately to avoid flash (defaults to Crisp Red & White theme)
(function() {
    let saved = 'red-white';
    try {
        const raw = localStorage.getItem('gokovai_theme');
        saved = normalizeTheme(raw);
    } catch(e) {}
    document.documentElement.setAttribute('data-theme', saved);
})();

document.addEventListener('DOMContentLoaded', function() {
    let saved = 'red-white';
    try {
        const raw = localStorage.getItem('gokovai_theme');
        saved = normalizeTheme(raw);
    } catch(e) {}
    updateThemeUI(saved);
    
    // Initialize social proof live booking notifications
    initBookingToastTicker();
    
    document.addEventListener('click', function(e) {
        const widget = document.getElementById('themeWidget');
        const panel = document.getElementById('themePanel');
        if (panel && widget && !widget.contains(e.target)) {
            panel.classList.remove('show');
        }
    });
});
