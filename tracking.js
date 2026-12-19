// Firebase Configuration (Shared with portal.js)
const cfg = {
    apiKey: "AIzaSyA9AnDXj7CK812S8BQOtr1AwgvshKHxnUY",
    authDomain: "tracking-fb8a5.firebaseapp.com",
    databaseURL: "https://tracking-fb8a5-default-rtdb.firebaseio.com",
    projectId: "tracking-fb8a5",
    storageBucket: "tracking-fb8a5.firebasestorage.app",
    messagingSenderId: "851126818725",
    appId: "1:851126818725:web:f5a7fe4a6b6d4454dffa4c",
    measurementId: "G-3MS3MME8KR"
};

const portal = window.AKStaffPortal.createPortalController({
    cfg: cfg,
    portalBodyId: "portalBody",
    modalCardId: "staffModalCard"
});

function toggleMenu() {
    const menu = document.getElementById("dropdownMenu");
    if (menu) menu.classList.toggle("active");
}

function closeMenu() {
    const menu = document.getElementById("dropdownMenu");
    if (menu) menu.classList.remove("active");
}

function openStaffPortalFromMenu() {
    closeMenu();
    portal.openPortal();
}

function openPage(pageKey) {
    closeMenu();

    const mainView = document.getElementById("trackingMainView");
    const routeCard = document.getElementById("routePageCard");
    const routeTitle = document.getElementById("routePageTitle");
    const routeContent = document.getElementById("routePageContent");

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (pageKey === "tracking") {
        if (mainView) mainView.style.display = "block";
        if (routeCard) routeCard.style.display = "none";
        document.title = "Shipment Tracking Result | AK Worldwide Express";
        return;
    }

    if (mainView) mainView.style.display = "none";
    if (routeCard) routeCard.style.display = "block";

    if (pageKey === "terms") {
        document.title = "Terms & Conditions | AK Worldwide Express";
        routeTitle.innerText = "Terms and Conditions of Carriage";
        routeContent.innerHTML = `
            <div class="legal-content">
                <p>By tendering a shipment to <strong>AK Worldwide Express</strong>, the Shipper agrees to all terms and conditions set forth below on behalf of themselves and anyone else with an interest in the shipment.</p>
                <h3>1. Waybill & Accurate Declaration</h3>
                <p>Each shipment must be accompanied by an official AK Worldwide Express Waybill. The Shipper warrants that all descriptions, weights, declared values, and consignee details are accurate and complete.</p>
                <h3>2. Unacceptable & Prohibited Shipments</h3>
                <p>A shipment is deemed unacceptable if it contains hazardous materials, dangerous goods (IATA restricted), currency, negotiable instruments, narcotics, firearms, counterfeit goods, or items prohibited by origin or destination customs laws.</p>
                <h3>3. Customs Clearance & Duties</h3>
                <p>AK Worldwide Express may perform customs clearance on behalf of the Shipper or Consignee. All destination customs duties, import taxes, storage charges, or regulatory penalties are the sole responsibility of the Consignee or Shipper.</p>
                <h3>4. Inspection & Security Screening</h3>
                <p>AK Worldwide Express reserves the right to open and inspect any shipment without prior notice for aviation security, customs compliance, or safety verification.</p>
                <h3>5. Liability & Claims</h3>
                <p>Liability for loss or physical damage during transit is governed by international air carriage conventions (Warsaw/Montreal Convention) and limited to the declared customs value or standard carrier liability limits, whichever is lower. Claims must be submitted in writing within 7 days of delivery.</p>
                <h3>6. Force Majeure</h3>
                <p>AK Worldwide Express is not liable for delays or loss caused by circumstances beyond carrier control, including customs holds, flight cancellations, severe weather, civil unrest, or natural disasters.</p>
            </div>
        `;
    } else if (pageKey === "policy") {
        document.title = "Privacy & Operational Policies | AK Worldwide Express";
        routeTitle.innerText = "Privacy, Security & Shipping Policies";
        routeContent.innerHTML = `
            <div class="legal-content">
                <h3>1. Data Collection & Customer Privacy Policy</h3>
                <p>AK Worldwide Express collects sender and consignee contact information (names, physical addresses, telephone numbers, and shipment contents) strictly for waybill generation, customs clearance, delivery execution, and real-time shipment tracking.</p>
                <h3>2. Information Sharing & Confidentiality</h3>
                <p>We do not sell, rent, or trade customer personal data to third parties. Shipment data is shared solely with authorized airline partners, destination delivery agents, and government customs authorities as required by international aviation and trade laws.</p>
                <h3>3. Free Doorstep Pickup Policy</h3>
                <ul>
                    <li>Complimentary doorstep pickup is available within designated service zones upon prior booking confirmation.</li>
                    <li>Shipments must be properly packed and sealed prior to rider arrival unless packaging assistance is requested in advance.</li>
                </ul>
                <h3>4. Volumetric vs. Actual Weight Policy</h3>
                <p>International air freight charges are calculated based on either actual gross weight or volumetric weight (Length x Width x Height in cm / 5000), whichever is greater, in accordance with IATA standards.</p>
            </div>
        `;
    }
}

function loadTrackingResult(waybillId) {
    const rb = document.getElementById("resultBox");
    const id = (waybillId || "").trim().toUpperCase();
    const db = portal.getDb();
    if (!rb) return;

    if (!id) {
        rb.innerHTML = `
            <div class="result-panel" style="padding:20px; border-left: 4px solid #dc2626;">
                <strong style="color:#dc2626; font-size:0.95rem;">No tracking number provided.</strong>
                <p style="margin:6px 0 0 0; font-size:0.85rem; color:#475569;">Please enter a valid waybill number above or return to the home page.</p>
            </div>
        `;
        return;
    }

    if (!db) {
        rb.innerHTML = '<div class="result-panel" style="padding:16px; color:#dc2626;">Database connection error.</div>';
        return;
    }

    rb.innerHTML = '<div style="padding:18px; font-size:0.9rem; color:#475569; font-weight:600;">Retrieving shipment status from global network...</div>';

    db.ref("ak_express_parcels/" + id).once("value").then(function (snap) {
        if (snap.exists()) {
            const d = snap.val() || {};
            let th = "";
            if (Array.isArray(d.timeline)) {
                th = '<div class="history-section"><div class="history-title">All Shipment Updates</div><div class="timeline">';
                d.timeline.forEach(function (item) {
                    th += '<div class="timeline-item"><div class="t-time">' + new Date(item.updatedAt).toLocaleString() + '</div><div class="t-status">' + item.status + '</div></div>';
                });
                th += "</div></div>";
            }

            const isDelivered = d.status && String(d.status).toLowerCase().includes("delivered");
            const progressHtml = isDelivered ? "" : `
                <div class="progress-track">
                    <div class="p-step"><div class="p-bar"></div>Shipment Active</div>
                </div>
            `;

            rb.innerHTML = `
                <div class="result-panel">
                    <div class="result-header">
                        <div class="waybill-badge">Tracking Code<strong>${id}</strong></div>
                        <div class="status-pill">${d.status}</div>
                    </div>
                    ${progressHtml}
                    <div class="meta-grid">
                        <div class="meta-cell"><span>Origin Service Area</span><strong>${d.origin || "Lahore, Pakistan"}</strong></div>
                        <div class="meta-cell"><span>Destination Service Area</span><strong>${d.destination || "International"}</strong></div>
                        <div class="meta-cell"><span>Consignee</span><strong>${d.receiverName}</strong></div>
                        <div class="meta-cell"><span>Service Product</span><strong>${d.serviceType || "EXPRESS WORLDWIDE"}</strong></div>
                        <div class="meta-cell"><span>Pieces / Weight</span><strong>${d.weightPieces || "1 Piece"}</strong></div>
                        <div class="meta-cell"><span>Last Updated</span><strong>${new Date(d.updatedAt).toLocaleDateString()}</strong></div>
                    </div>
                    ${th}
                </div>
            `;
        } else {
            rb.innerHTML = `
                <div class="result-panel" style="padding:20px; border-left: 4px solid #dc2626;">
                    <strong style="color:#dc2626; font-size:0.95rem;">No result found for tracking number: ${id}</strong>
                    <p style="margin:6px 0 0 0; font-size:0.85rem; color:#475569;">Please check the waybill number entered and try again.</p>
                </div>
            `;
        }
    }).catch(function (err) {
        rb.innerHTML = '<div class="result-panel" style="padding:16px; color:#dc2626;">System Error: ' + err.message + '</div>';
    });
}

function searchAgain() {
    const input = document.getElementById("searchId");
    const id = input ? input.value.trim().toUpperCase() : "";
    if (!id) {
        alert("Please enter a valid tracking number.");
        return;
    }
    window.location.href = "tracking.html?id=" + encodeURIComponent(id);
}

document.addEventListener("DOMContentLoaded", function () {
    portal.initAuth();

    document.getElementById("menuToggleBtn").addEventListener("click", function (e) {
        e.stopPropagation();
        toggleMenu();
    });

    document.addEventListener("click", function (e) {
        const menu = document.getElementById("dropdownMenu");
        const toggleBtn = document.getElementById("menuToggleBtn");
        if (menu && toggleBtn && !menu.contains(e.target) && !toggleBtn.contains(e.target)) {
            menu.classList.remove("active");
        }
    });

    document.getElementById("navTermsBtn").addEventListener("click", function () { openPage("terms"); });
    document.getElementById("navPolicyBtn").addEventListener("click", function () { openPage("policy"); });
    document.getElementById("navLoginBtn").addEventListener("click", openStaffPortalFromMenu);

    document.getElementById("closeStaffBtn").addEventListener("click", function () { portal.closePortal(); });
    document.getElementById("backTrackingBtn").addEventListener("click", function () { openPage("tracking"); });

    document.getElementById("footTermsBtn").addEventListener("click", function () { openPage("terms"); });
    document.getElementById("footPolicyBtn").addEventListener("click", function () { openPage("policy"); });

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id") || "";

    const searchInput = document.getElementById("searchId");
    if (searchInput && id) {
        searchInput.value = id.toUpperCase();
    }

    loadTrackingResult(id);

    const btn = document.getElementById("trackSubmitBtn");
    if (btn) btn.addEventListener("click", searchAgain);
    if (searchInput) {
        searchInput.addEventListener("keypress", function (e) {
            if (e.key === "Enter") searchAgain();
        });
    }
});
