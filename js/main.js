/* Go Kovai Cabs - Shared JavaScript Module */

function toggleMenu() {
    const drawer = document.getElementById('navDrawer');
    const overlay = document.getElementById('drawerOverlay');
    if (drawer) drawer.classList.toggle('open');
    if (overlay) overlay.classList.toggle('show');
}

window.currentMode = 'city';

function updateCarSelectOptions(mode) {
    const carSelect = document.getElementById('carSelect');
    if (!carSelect) return;

    const tripTypeEl = document.querySelector('input[name="tripType"]:checked');
    const tripType = tripTypeEl ? tripTypeEl.value : 'oneway';

    if (mode === 'city') {
        carSelect.options[0].text = "Sedan (Dzire/Etios) — 4 Seater";
        carSelect.options[1].text = "SUV (Ertiga/Rumion) — 6/7 Seater";
        carSelect.options[2].text = "Innova Crysta Premium — 7 Seater";
        carSelect.options[3].text = "Urbania Luxury — 13 Seater";
    } else if (mode === 'airport') {
        carSelect.options[0].text = "Sedan (Dzire/Etios) — 4 Seater";
        carSelect.options[1].text = "SUV (Ertiga/Rumion) — 6/7 Seater";
        carSelect.options[2].text = "Innova Crysta Premium — 7 Seater";
        carSelect.options[3].text = "Urbania Luxury — 13 Seater";
    } else if (tripType === 'round') {
        carSelect.options[0].text = "Sedan (Dzire/Etios) — ₹18/KM (Round Trip)";
        carSelect.options[1].text = "SUV (Ertiga/Rumion) — ₹22/KM (Round Trip)";
        carSelect.options[2].text = "Innova Crysta Premium — ₹24/KM (Round Trip)";
        carSelect.options[3].text = "Urbania Luxury (13 Seater) — ₹44/KM (Round Trip)";
    } else {
        carSelect.options[0].text = "Sedan (Dzire/Etios) — ₹19/KM (One Way)";
        carSelect.options[1].text = "SUV (Ertiga/Rumion) — ₹23/KM (One Way)";
        carSelect.options[2].text = "Innova Crysta Premium — ₹25/KM (One Way)";
        carSelect.options[3].text = "Urbania Luxury (13 Seater) — ₹45/KM (One Way)";
    }
}

function setCalcMode(mode) {
    window.currentMode = mode;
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
    
    updateCarSelectOptions(mode);

    const fareResult = document.getElementById('fareResult');
    const confirmBtn = document.getElementById('confirmBookingBtn');
    const matrixContainer = document.getElementById('fareMatrixContainer');
    if (fareResult) fareResult.style.display = 'none';
    if (confirmBtn) confirmBtn.style.display = 'none';
    if (matrixContainer) matrixContainer.style.display = 'none';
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
        
        resultHTML += `<span style="color:var(--primary-gold); font-size:1.1rem;">Estimated Fare: ₹${Math.round(lowerBound)} ~ ₹${Math.round(exactFare)}</span><br><small style="font-weight:600; color:var(--text-grey); font-size:11px; display:block; margin-top:3px;">Approximate local city ride calculation window.</small>`;
    } else if (mode === 'airport') {
        let exactFare = 120 + (oneWayDist * 24);
        resultHTML += `<span style="color:var(--primary-gold); font-size:1.1rem;">Estimated Fare: ₹${Math.round(exactFare)}</span><br><small style="font-weight:600; color:var(--text-grey); font-size:11px; display:block; margin-top:3px;">Standard airport terminal drop/pickup fixed baseline.</small>`;
    } else if (mode === 'oneway') {
        let ratePerKm = carType === 'suv' ? 23 : carType === 'innova' ? 25 : carType === 'urbania' ? 45 : 19;
        const tripTypeEl = document.querySelector('input[name="tripType"]:checked');
        const tripType = tripTypeEl ? tripTypeEl.value : 'oneway';
        
        if (tripType === 'oneway') {
            let billingDist = oneWayDist < 130 ? 130 : oneWayDist;
            let estimatedPrice = (billingDist * ratePerKm) + 400;
            resultHTML += `<span style="color:var(--primary-gold); font-size:1.1rem;">Estimated Fare: ₹${Math.round(estimatedPrice)}</span><br><small style="font-weight:600; color:var(--text-grey); font-size:11px; display:block; margin-top:3px;">One-Way Drop: ${billingDist} KM min coverage × ₹${ratePerKm}/KM + ₹400 driver allowance.</small>`;
        } else {
            let computedRoundDist = oneWayDist * 2;
            let billingDist = computedRoundDist < 250 ? 250 : computedRoundDist;
            let roundRate = ratePerKm - 1;
            let estimatedPrice = (billingDist * roundRate) + 400;
            resultHTML += `<span style="color:var(--primary-gold); font-size:1.1rem;">Estimated Fare: ₹${Math.round(estimatedPrice)}</span><br><small style="font-weight:600; color:var(--text-grey); font-size:11px; display:block; margin-top:3px;">Round Trip: ${billingDist} KM min coverage × ₹${roundRate}/KM (₹1/KM off one-way) + ₹400 driver allowance.</small>`;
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
    const tripLabel = mode === 'oneway' ? (document.querySelector('input[name="tripType"]:checked')?.value === 'round' ? 'Round Trip' : 'One Way Drop') : mode;
    const waMsg = `*New Booking Request - Go Kovai Cabs*%0AMode: ${tripLabel}%0AName: ${custName}%0AFrom: ${from}%0ATo: ${to}%0ADistance: ${oneWayDist} KM%0AVehicle: ${selText}`;
    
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
        { key: 'sedan', name: 'Maruti Dzire / Etios', spec: '4 Seater • AC Sedan', rate: 19, badge: 'Popular Sedan' },
        { key: 'suv', name: 'Ertiga / Rumion SUV', spec: '6/7 Seater • Family SUV', rate: 23, badge: 'Best Value SUV', featured: true },
        { key: 'innova', name: 'Innova Crysta Luxury', spec: '7 Seater • Executive MUV', rate: 25, badge: 'Luxury Choice' },
        { key: 'urbania', name: 'Force Urbania Luxury', spec: '13 Seater • Recliner Tourer', rate: 45, badge: 'Group Tourer' }
    ];

    const tripTypeEl = document.querySelector('input[name="tripType"]:checked');
    const tripType = tripTypeEl ? tripTypeEl.value : 'oneway';

    let gridHTML = `<div class="fare-matrix-title"><i class="fas fa-car-side text-gold"></i> Live Fare Matrix for ${dist} KM (${from} ➔ ${to})</div><div class="fare-matrix-grid">`;

    vehicles.forEach(v => {
        let estPrice = 0;
        let rateNote = '';
        if (mode === 'city') {
            let base = v.key === 'urbania' ? 250 : v.key === 'innova' ? 150 : v.key === 'suv' ? 100 : 80;
            let r = v.key === 'urbania' ? 60 : v.key === 'innova' ? 48 : v.key === 'suv' ? 40 : 28;
            estPrice = base + (dist * r);
        } else if (mode === 'airport') {
            let mult = v.key === 'urbania' ? 45 : v.key === 'innova' ? 32 : v.key === 'suv' ? 28 : 24;
            estPrice = 120 + (dist * mult);
        } else if (tripType === 'round') {
            let roundDist = dist * 2;
            let bDist = roundDist < 250 ? 250 : roundDist;
            let activeRate = v.rate - 1;
            estPrice = (bDist * activeRate) + 400;
            rateNote = ` • ₹${activeRate}/KM (Min 250 KM)`;
        } else {
            let bDist = dist < 130 ? 130 : dist;
            estPrice = (bDist * v.rate) + 400;
            rateNote = ` • ₹${v.rate}/KM (Min 130 KM)`;
        }
        
        const roundedPrice = Math.round(estPrice);
        const msg = `*Booking Request - Go Kovai Cabs*%0AVehicle: ${v.name}%0AFrom: ${from}%0ATo: ${to}%0ADistance: ${dist} KM%0AEst Fare: ₹${roundedPrice}`;
        const waUrl = `https://wa.me/919791918800?text=${msg}`;

        gridHTML += `
            <div class="matrix-card ${v.featured ? 'featured' : ''}">
                <span class="matrix-badge">${v.badge}</span>
                <div class="matrix-car-name">${v.name}</div>
                <div class="matrix-car-spec">${v.spec}${rateNote}</div>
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

/* Fixed Taxi Yellow Theme */
(function() {
    document.documentElement.setAttribute('data-theme', 'taxi-yellow');
    try {
        localStorage.removeItem('gokovai_theme');
    } catch(e) {}
})();

document.addEventListener('DOMContentLoaded', function() {
    document.documentElement.setAttribute('data-theme', 'taxi-yellow');
    // Initialize social proof live booking notifications
    initBookingToastTicker();

    document.querySelectorAll('input[name="tripType"]').forEach(radio => {
        radio.addEventListener('change', function() {
            updateCarSelectOptions(window.currentMode || 'oneway');
            const resDiv = document.getElementById('fareResult');
            const kmInput = document.getElementById('manualKm')?.value;
            if (resDiv && resDiv.style.display === 'block' && kmInput) {
                calculateFare();
            }
        });
    });
});
