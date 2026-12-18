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
let auth = null;

try {
    if (!firebase.apps.length) {
        firebase.initializeApp(cfg);
    }
    db = firebase.database();
    auth = firebase.auth();
} catch (err) {
    console.error("Firebase init error:", err);
}

let undeliveredListOpen = false;
let cachedUndeliveredParcels = [];

function isParcelDelivered(statusText) {
    return !!(statusText && String(statusText).toLowerCase().includes("delivered"));
}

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
    const m = document.getElementById("staffModalCard");
    if (!m) return;
    m.style.display = "block";
    m.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeStaffPortal() {
    const m = document.getElementById("staffModalCard");
    if (m) m.style.display = "none";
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

function renderPortalUI(user) {
    const pb = document.getElementById("portalBody");
    if (!pb) return;

    if (user) {
        undeliveredListOpen = false;
        pb.innerHTML = `
            <div style="background: #dcfce7; color: #15803d; padding: 10px 14px; border-radius: 4px; font-size: 0.84rem; margin-bottom: 14px; font-weight: 800; border-left: 4px solid #15803d; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <span>AUTHENTICATED SESSION ACTIVE</span>
                <span id="undeliveredBadge" class="undelivered-count-pill">Undelivered: ...</span>
            </div>

            <button type="button" id="toggleUndeliveredBtn" class="btn-blue" style="margin-top:0; margin-bottom:14px;">
                View Undelivered Shipments
            </button>

            <div id="undeliveredPanel" class="undelivered-panel" style="display:none;">
                <div class="undelivered-top">
                    <strong style="font-size:0.9rem; color:#172554;">Pending / Undelivered Shipments</strong>
                    <button type="button" id="refreshUndeliveredBtn" class="btn-table-action">Refresh List</button>
                </div>
                <input type="text" id="undeliveredSearchInput" class="undelivered-search" placeholder="Search undelivered by Waybill, Receiver, or Destination...">
                <div id="undeliveredTableWrap" class="undelivered-table-wrap">
                    <div style="padding:12px; font-size:0.84rem; color:#475569;">Loading undelivered shipments...</div>
                </div>
            </div>

            <div class="form-grid-2">
                <div>
                    <label>Waybill / Tracking Number *</label>
                    <input type="text" id="trackingId" placeholder="e.g., AK-9001">
                </div>
                <div>
                    <label>Consignee / Receiver Name *</label>
                    <input type="text" id="receiverName" placeholder="Full Name">
                </div>
            </div>

            <div class="form-grid-2">
                <div>
                    <label>Origin Service Area</label>
                    <input type="text" id="originCity" value="Lahore, Pakistan" placeholder="City, Country">
                </div>
                <div>
                    <label>Destination Service Area *</label>
                    <input type="text" id="destCity" placeholder="e.g., London, United Kingdom">
                </div>
            </div>

            <div class="form-grid-2">
                <div>
                    <label>Product / Service Type</label>
                    <select id="serviceType">
                        <option value="EXPRESS WORLDWIDE">EXPRESS WORLDWIDE</option>
                        <option value="AIR CARGO PRIORITY">AIR CARGO PRIORITY</option>
                        <option value="ECONOMY SELECT">ECONOMY SELECT</option>
                        <option value="DOMESTIC OVERNIGHT">DOMESTIC OVERNIGHT</option>
                    </select>
                </div>
                <div>
                    <label>Pieces & Gross Weight</label>
                    <input type="text" id="weightPieces" placeholder="e.g., 1 Piece / 2.5 KG">
                </div>
            </div>

            <label>Select Standard Milestone Status</label>
            <select id="status">
                <option value="Shipment information received">Shipment information received</option>
                <option value="Shipment picked up">Shipment picked up</option>
                <option value="Processed at Lahore Sort Facility">Processed at Lahore Sort Facility</option>
                <option value="Departed Facility in Lahore">Departed Facility in Lahore</option>
                <option value="In transit to destination hub">In transit to destination hub</option>
                <option value="Customs clearance status updated">Customs clearance status updated</option>
                <option value="Arrived at Delivery Facility">Arrived at Delivery Facility</option>
                <option value="With delivery courier">With delivery courier</option>
                <option value="Delivered - Signed for by consignee">Delivered - Signed for by consignee</option>
            </select>

            <label>OR Enter Custom Milestone Manually (Overrides Selection Above)</label>
            <input type="text" id="customStatus" placeholder="Type custom status update here...">

            <button type="button" id="saveParcelBtn" class="btn-red">Save & Update Shipment</button>

            <hr style="border:0; border-top:1px solid #cbd5e1; margin:22px 0;">

            <label style="color: #dc2626;">Delete Shipment Record</label>
            <input type="text" id="deleteId" placeholder="Enter Waybill Number to permanently delete">
            <button type="button" id="deleteParcelBtn" class="btn-blue">Delete Record</button>

            <button type="button" id="logoutStaffBtn" class="btn-secondary">Lock & Close Portal</button>
        `;

        document.getElementById("toggleUndeliveredBtn").addEventListener("click", toggleUndeliveredPanel);
        document.getElementById("refreshUndeliveredBtn").addEventListener("click", function() {
            fetchUndeliveredShipments(true);
        });
        document.getElementById("undeliveredSearchInput").addEventListener("input", filterUndeliveredTable);
        document.getElementById("trackingId").addEventListener("blur", checkExistingWaybill);
        document.getElementById("saveParcelBtn").addEventListener("click", saveParcel);
        document.getElementById("deleteParcelBtn").addEventListener("click", deleteParcel);
        document.getElementById("logoutStaffBtn").addEventListener("click", logoutStaff);

        fetchUndeliveredShipments(false);
    } else {
        undeliveredListOpen = false;
        cachedUndeliveredParcels = [];
        const savedEmail = localStorage.getItem("ak_staff_email") || "";
        const savedPass = localStorage.getItem("ak_staff_pass") || "";

        pb.innerHTML = `
            <p style="font-size: 0.85rem; color: #475569; margin-top: 0;">Enter authorized credentials to manage waybills.</p>
            <label>Email Address</label>
            <input type="email" id="staffEmail" value="${savedEmail}" placeholder="Enter email">
            <label>Password</label>
            <input type="password" id="staffPassword" value="${savedPass}" placeholder="Enter password">
            <button type="button" id="staffLoginBtn" class="btn-blue">Sign In</button>
        `;

        const passInput = document.getElementById("staffPassword");
        const loginBtn = document.getElementById("staffLoginBtn");
        loginBtn.addEventListener("click", loginStaff);
        passInput.addEventListener("keypress", function(e) {
            if (e.key === "Enter") loginStaff();
        });
    }
}

function toggleUndeliveredPanel() {
    if (!auth || !auth.currentUser) return;
    const panel = document.getElementById("undeliveredPanel");
    const btn = document.getElementById("toggleUndeliveredBtn");
    if (!panel || !btn) return;

    undeliveredListOpen = !undeliveredListOpen;
    panel.style.display = undeliveredListOpen ? "block" : "none";
    btn.innerText = undeliveredListOpen ? "Hide Undelivered Shipments" : "View Undelivered Shipments";

    if (undeliveredListOpen) {
        fetchUndeliveredShipments(true);
    }
}

function fetchUndeliveredShipments(renderTable) {
    if (!auth || !auth.currentUser || !db) return;
    db.ref("ak_express_parcels").once("value").then(function(snap) {
        const list = [];
        if (snap.exists()) {
            const allData = snap.val() || {};
            Object.keys(allData).forEach(function(waybill) {
                const item = allData[waybill] || {};
                if (!isParcelDelivered(item.status)) {
                    list.push(Object.assign({ waybill: waybill }, item));
                }
            });
            list.sort(function(a, b) {
                return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
            });
        }

        cachedUndeliveredParcels = list;
        const badge = document.getElementById("undeliveredBadge");
        if (badge) {
            badge.innerText = "Undelivered: " + list.length;
        }

        if (renderTable) {
            renderUndeliveredTable(list);
        }
    }).catch(function(err) {
        const wrap = document.getElementById("undeliveredTableWrap");
        if (wrap && renderTable) {
            wrap.innerHTML = '<div style="padding:12px; font-size:0.84rem; color:#dc2626;">Error loading shipments: ' + err.message + '</div>';
        }
    });
}

function renderUndeliveredTable(list) {
    const wrap = document.getElementById("undeliveredTableWrap");
    if (!wrap) return;

    if (!list || list.length === 0) {
        wrap.innerHTML = '<div style="padding:14px; font-size:0.84rem; color:#15803d; font-weight:700;">All shipments are delivered! No undelivered tracking found.</div>';
        return;
    }

    let rowsHtml = "";
    list.forEach(function(p) {
        const dateStr = p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : "---";
        rowsHtml += `
            <tr>
                <td><strong>${p.waybill}</strong></td>
                <td>${p.receiverName || "---"}</td>
                <td>${p.destination || "---"}</td>
                <td>${p.status || "Pending"}</td>
                <td>${dateStr}</td>
                <td><button type="button" class="btn-table-action" data-waybill="${p.waybill}">Update</button></td>
            </tr>
        `;
    });

    wrap.innerHTML = `
        <table class="undelivered-table">
            <thead>
                <tr>
                    <th>Waybill</th>
                    <th>Receiver</th>
                    <th>Destination</th>
                    <th>Current Status</th>
                    <th>Updated</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
        </table>
    `;

    wrap.querySelectorAll(".btn-table-action[data-waybill]").forEach(function(btn) {
        btn.addEventListener("click", function() {
            const wb = this.getAttribute("data-waybill");
            selectUndeliveredWaybill(wb);
        });
    });
}

function filterUndeliveredTable() {
    if (!auth || !auth.currentUser) return;
    const inputEl = document.getElementById("undeliveredSearchInput");
    const q = (inputEl ? inputEl.value : "").toLowerCase().trim();
    if (!q) {
        renderUndeliveredTable(cachedUndeliveredParcels);
        return;
    }
    const filtered = cachedUndeliveredParcels.filter(function(p) {
        return (p.waybill && String(p.waybill).toLowerCase().includes(q)) ||
               (p.receiverName && String(p.receiverName).toLowerCase().includes(q)) ||
               (p.destination && String(p.destination).toLowerCase().includes(q));
    });
    renderUndeliveredTable(filtered);
}

function selectUndeliveredWaybill(waybillId) {
    if (!auth || !auth.currentUser) return;
    const input = document.getElementById("trackingId");
    if (!input) return;
    input.value = waybillId;
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    checkExistingWaybill();
}

function checkExistingWaybill() {
    if (!db) return;
    const id = document.getElementById("trackingId").value.trim().toUpperCase();
    if (!id) return;

    db.ref("ak_express_parcels/" + id).once("value").then(function(snap) {
        if (snap.exists()) {
            const d = snap.val() || {};
            document.getElementById("receiverName").value = d.receiverName || "";
            document.getElementById("originCity").value = d.origin || "Lahore, Pakistan";
            document.getElementById("destCity").value = d.destination || "";
            if (d.serviceType) document.getElementById("serviceType").value = d.serviceType;
            document.getElementById("weightPieces").value = d.weightPieces || "";

            const nameInput = document.getElementById("receiverName");
            nameInput.style.borderColor = "#15803d";
            setTimeout(function() {
                nameInput.style.borderColor = "";
            }, 1500);
        }
    }).catch(function(err) {
        console.log(err);
    });
}

function loginStaff() {
    if (!auth) return;
    const e = document.getElementById("staffEmail").value.trim();
    const p = document.getElementById("staffPassword").value.trim();
    if (!e || !p) {
        alert("Please enter both email and password.");
        return;
    }

    localStorage.setItem("ak_staff_email", e);
    localStorage.setItem("ak_staff_pass", p);

    auth.signInWithEmailAndPassword(e, p).catch(function(err) {
        alert("Authentication Failed: " + err.message);
    });
}

function logoutStaff() {
    if (!auth) return;
    auth.signOut().then(function() {
        closeStaffPortal();
    });
}

function saveParcel() {
    if (!db) return;
    const id = document.getElementById("trackingId").value.trim().toUpperCase();
    const name = document.getElementById("receiverName").value.trim();
    const origin = document.getElementById("originCity").value.trim() || "Lahore, Pakistan";
    const dest = document.getElementById("destCity").value.trim() || "International Destination";
    const service = document.getElementById("serviceType").value;
    const weight = document.getElementById("weightPieces").value.trim() || "1 Piece";

    const manualStatus = document.getElementById("customStatus").value.trim();
    const dropdownStatus = document.getElementById("status").value;
    const finalStatus = manualStatus !== "" ? manualStatus : dropdownStatus;

    if (!id || !name || !dest) {
        alert("Waybill Number, Receiver Name, and Destination are required.");
        return;
    }

    const tm = new Date().toISOString();
    const parcelRef = db.ref("ak_express_parcels/" + id);

    parcelRef.once("value").then(function(snap) {
        const existing = snap.exists() ? (snap.val() || {}) : {};
        const tl = Array.isArray(existing.timeline) ? existing.timeline.slice() : [];
        tl.unshift({ status: finalStatus, updatedAt: tm });

        return parcelRef.set({
            receiverName: name,
            origin: origin,
            destination: dest,
            serviceType: service,
            weightPieces: weight,
            status: finalStatus,
            updatedAt: tm,
            timeline: tl
        });
    }).then(function() {
        alert("Shipment record updated successfully!");
        document.getElementById("trackingId").value = "";
        document.getElementById("receiverName").value = "";
        document.getElementById("destCity").value = "";
        document.getElementById("weightPieces").value = "";
        document.getElementById("customStatus").value = "";
        fetchUndeliveredShipments(undeliveredListOpen);
    }).catch(function(err) {
        alert("Database Error: " + err.message);
    });
}

function deleteParcel() {
    if (!db) return;
    const id = document.getElementById("deleteId").value.trim().toUpperCase();
    if (!id) {
        alert("Enter a Waybill Number to delete.");
        return;
    }
    if (confirm("Confirm permanent deletion of Waybill " + id + "?")) {
        db.ref("ak_express_parcels/" + id).remove().then(function() {
            alert("Record deleted.");
            document.getElementById("deleteId").value = "";
            fetchUndeliveredShipments(undeliveredListOpen);
        }).catch(function(err) {
            alert("Error: " + err.message);
        });
    }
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
    renderPortalUI(null);

    document.getElementById("menuToggleBtn").addEventListener("click", function(e) {
        e.stopPropagation();
        toggleMenu();
    });

    document.addEventListener("click", function(e) {
        const menu = document.getElementById("dropdownMenu");
        const toggleBtn = document.getElementById("menuToggleBtn");
        if (menu && toggleBtn && !menu.contains(e.target) && !toggleBtn.contains(e.target)) {
            menu.classList.remove("active");
        }
    });

    document.getElementById("navTermsBtn").addEventListener("click", function() { openPage("terms"); });
    document.getElementById("navPolicyBtn").addEventListener("click", function() { openPage("policy"); });
    document.getElementById("navLoginBtn").addEventListener("click", openStaffPortalFromMenu);

    document.getElementById("closeStaffBtn").addEventListener("click", closeStaffPortal);
    document.getElementById("backTrackingBtn").addEventListener("click", function() { openPage("tracking"); });

    document.getElementById("footTermsBtn").addEventListener("click", function() { openPage("terms"); });
    document.getElementById("footPolicyBtn").addEventListener("click", function() { openPage("policy"); });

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

    if (auth) {
        auth.signOut().catch(function() {});
        auth.onAuthStateChanged(function(user) {
            renderPortalUI(user);
        });
    }
});
