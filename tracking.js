// Firebase Configuration & Initialization (Compat SDK)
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

let db = null;

try {
    if (!firebase.apps.length) {
        firebase.initializeApp(cfg);
    }
    db = firebase.database();
} catch (err) {
    console.error("Firebase init error:", err);
}

function loadTrackingResult(waybillId) {
    const rb = document.getElementById("resultBox");
    const id = (waybillId || "").trim().toUpperCase();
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

    db.ref("ak_express_parcels/" + id).once("value").then(function(snap) {
        if (snap.exists()) {
            const d = snap.val() || {};
            let th = "";
            if (Array.isArray(d.timeline)) {
                th = '<div class="history-section"><div class="history-title">All Shipment Updates</div><div class="timeline">';
                d.timeline.forEach(function(item) {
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
    }).catch(function(err) {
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

document.addEventListener("DOMContentLoaded", function() {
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
        searchInput.addEventListener("keypress", function(e) {
            if (e.key === "Enter") searchAgain();
        });
    }
});
