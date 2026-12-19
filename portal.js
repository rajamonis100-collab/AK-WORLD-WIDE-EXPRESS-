// Shared Staff Operations Portal Module (Used by both index.html and tracking.html)
(function (window) {
    function isParcelDelivered(statusText) {
        return !!(statusText && String(statusText).toLowerCase().includes("delivered"));
    }

    function createPortalController(options) {
        const cfg = options.cfg;
        const portalBodyId = options.portalBodyId || "portalBody";
        const modalCardId = options.modalCardId || "staffModalCard";
        const onClose = typeof options.onClose === "function" ? options.onClose : function () {};

        let db = null;
        let auth = null;
        let undeliveredListOpen = false;
        let cachedUndeliveredParcels = [];
        let listenersAttached = false;

        try {
            if (typeof firebase !== "undefined") {
                if (!firebase.apps.length) {
                    firebase.initializeApp(cfg);
                }
                db = firebase.database();
                auth = firebase.auth();
            }
        } catch (err) {
            console.error("Portal Firebase init error:", err);
        }

        function openPortal() {
            const m = document.getElementById(modalCardId);
            if (!m) return;
            m.style.display = "block";
            m.scrollIntoView({ behavior: "smooth", block: "start" });
        }

        function closePortal() {
            const m = document.getElementById(modalCardId);
            if (m) m.style.display = "none";
            onClose();
        }

        function renderUI(user) {
            const pb = document.getElementById(portalBodyId);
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
                document.getElementById("refreshUndeliveredBtn").addEventListener("click", function () {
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
                passInput.addEventListener("keypress", function (e) {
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
            db.ref("ak_express_parcels").once("value").then(function (snap) {
                const list = [];
                if (snap.exists()) {
                    const allData = snap.val() || {};
                    Object.keys(allData).forEach(function (waybill) {
                        const item = allData[waybill] || {};
                        if (!isParcelDelivered(item.status)) {
                            list.push(Object.assign({ waybill: waybill }, item));
                        }
                    });
                    list.sort(function (a, b) {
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
            }).catch(function (err) {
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
            list.forEach(function (p) {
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

            wrap.querySelectorAll(".btn-table-action[data-waybill]").forEach(function (btn) {
                btn.addEventListener("click", function () {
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
            const filtered = cachedUndeliveredParcels.filter(function (p) {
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

            db.ref("ak_express_parcels/" + id).once("value").then(function (snap) {
                if (snap.exists()) {
                    const d = snap.val() || {};
                    document.getElementById("receiverName").value = d.receiverName || "";
                    document.getElementById("originCity").value = d.origin || "Lahore, Pakistan";
                    document.getElementById("destCity").value = d.destination || "";
                    if (d.serviceType) document.getElementById("serviceType").value = d.serviceType;
                    document.getElementById("weightPieces").value = d.weightPieces || "";

                    const nameInput = document.getElementById("receiverName");
                    nameInput.style.borderColor = "#15803d";
                    setTimeout(function () {
                        nameInput.style.borderColor = "";
                    }, 1500);
                }
            }).catch(function (err) {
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

            auth.signInWithEmailAndPassword(e, p).catch(function (err) {
                alert("Authentication Failed: " + err.message);
            });
        }

        function logoutStaff() {
            if (!auth) return;
            auth.signOut().then(function () {
                closePortal();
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

            parcelRef.once("value").then(function (snap) {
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
            }).then(function () {
                alert("Shipment record updated successfully!");
                document.getElementById("trackingId").value = "";
                document.getElementById("receiverName").value = "";
                document.getElementById("destCity").value = "";
                document.getElementById("weightPieces").value = "";
                document.getElementById("customStatus").value = "";
                fetchUndeliveredShipments(undeliveredListOpen);
            }).catch(function (err) {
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
                db.ref("ak_express_parcels/" + id).remove().then(function () {
                    alert("Record deleted.");
                    document.getElementById("deleteId").value = "";
                    fetchUndeliveredShipments(undeliveredListOpen);
                }).catch(function (err) {
                    alert("Error: " + err.message);
                });
            }
        }

        function initAuth() {
            renderUI(null);
            if (!auth || listenersAttached) return;
            listenersAttached = true;
            auth.signOut().catch(function () {});
            auth.onAuthStateChanged(function (user) {
                renderUI(user);
            });
        }

        return {
            getDb: function () { return db; },
            getAuth: function () { return auth; },
            openPortal: openPortal,
            closePortal: closePortal,
            initAuth: initAuth
        };
    }

    window.AKStaffPortal = {
        createPortalController: createPortalController
    };
})(window);
