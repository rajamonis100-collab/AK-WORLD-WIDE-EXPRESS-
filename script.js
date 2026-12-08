 function toggleMenu() {
            const menu = document.getElementById('dropdownMenu');
            menu.classList.toggle('active');
        }

        window.addEventListener('click', function(e) {
            const menu = document.getElementById('dropdownMenu');
            const toggleBtn = document.querySelector('.menu-toggle');
            if (!menu.contains(e.target) && !toggleBtn.contains(e.target)) {
                menu.classList.remove('active');
            }
        });

        function openStaffPortalFromMenu() {
            document.getElementById('dropdownMenu').classList.remove('active');
            const m = document.getElementById('staffModalCard');
            m.style.display = 'block';
            m.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        function closeStaffPortal() {
            document.getElementById('staffModalCard').style.display = 'none';
        }

        function openPage(pageKey) {
            document.getElementById('dropdownMenu').classList.remove('active');

            const homeView = document.getElementById('homeTrackingView');
            const routeCard = document.getElementById('routePageCard');
            const routeTitle = document.getElementById('routePageTitle');
            const routeContent = document.getElementById('routePageContent');
            const alwaysTerms = document.getElementById('alwaysTermsSection');

            window.scrollTo({ top: 0, behavior: 'smooth' });

            if (pageKey === 'home') {
                homeView.style.display = 'block';
                routeCard.style.display = 'none';
                alwaysTerms.style.display = 'block';
                document.title = "AK Worldwide Express";
                setTimeout(() => {
                    const searchInput = document.getElementById('searchId');
                    if (searchInput) searchInput.focus();
                }, 200);
                return;
            }

            homeView.style.display = 'none';
            routeCard.style.display = 'block';

            if (pageKey === 'terms') {
                alwaysTerms.style.display = 'none';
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
            } else if (pageKey === 'policy') {
                alwaysTerms.style.display = 'none';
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
    </script>

    <!-- Firebase & Auto-Fill Staff Operations Logic -->
    <script type="module">
        import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
        import { getDatabase, ref, set, get, child, remove } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";
        import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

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
        const app = initializeApp(cfg), db = getDatabase(app), auth = getAuth(app);

        signOut(auth).catch(() => {});

        onAuthStateChanged(auth, (user) => {
            const pb = document.getElementById('portalBody');
            if (user) {
                pb.innerHTML = `
                    <div style="background: #dcfce7; color: #15803d; padding: 10px 14px; border-radius: 4px; font-size: 0.84rem; margin-bottom: 16px; font-weight: 800; border-left: 4px solid #15803d;">
                        AUTHENTICATED SESSION ACTIVE
                    </div>
                    
                    <div class="form-grid-2">
                        <div>
                            <label>Waybill / Tracking Number *</label>
                            <input type="text" id="trackingId" placeholder="e.g., AK-9001" onblur="checkExistingWaybill()">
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

                    <button class="btn-red" onclick="saveParcel()">Save & Update Shipment</button>
                    
                    <hr style="border:0; border-top:1px solid #cbd5e1; margin:22px 0;">
                    
                    <label style="color: #dc2626;">Delete Shipment Record</label>
                    <input type="text" id="deleteId" placeholder="Enter Waybill Number to permanently delete">
                    <button class="btn-blue" onclick="deleteParcel()">Delete Record</button>
                    
                    <button class="btn-secondary" onclick="logoutStaff()">Lock & Close Portal</button>
                `;
            } else {
                const savedEmail = localStorage.getItem('ak_staff_email') || '';
                const savedPass = localStorage.getItem('ak_staff_pass') || '';

                pb.innerHTML = `
                    <p style="font-size: 0.85rem; color: #475569; margin-top: 0;">Enter authorized credentials to manage waybills.</p>
                    <label>Email Address</label>
                    <input type="email" id="staffEmail" value="${savedEmail}" placeholder="Enter email">
                    <label>Password</label>
                    <input type="password" id="staffPassword" value="${savedPass}" placeholder="Enter password" onkeypress="if(event.key==='Enter') loginStaff()">
                    <button class="btn-blue" onclick="loginStaff()">Sign In</button>
                `;
            }
        });

        // Auto-Fill Function when Waybill Number is entered
        window.checkExistingWaybill = function() {
            const id = document.getElementById('trackingId').value.trim().toUpperCase();
            if(!id) return;

            get(child(ref(db), `ak_express_parcels/${id}`)).then(snap => {
                if(snap.exists()) {
                    const d = snap.val();
                    document.getElementById('receiverName').value = d.receiverName || '';
                    document.getElementById('originCity').value = d.origin || 'Lahore, Pakistan';
                    document.getElementById('destCity').value = d.destination || '';
                    if(d.serviceType) document.getElementById('serviceType').value = d.serviceType;
                    document.getElementById('weightPieces').value = d.weightPieces || '';
                    
                    const nameInput = document.getElementById('receiverName');
                    nameInput.style.borderColor = '#15803d';
                    setTimeout(() => nameInput.style.borderColor = '', 1500);
                }
            }).catch(err => console.log(err));
        };

        window.loginStaff = function() {
            const e = document.getElementById('staffEmail').value.trim();
            const p = document.getElementById('staffPassword').value.trim();
            if(!e || !p) { alert("Please enter both email and password."); return; }
            
            localStorage.setItem('ak_staff_email', e);
            localStorage.setItem('ak_staff_pass', p);

            signInWithEmailAndPassword(auth, e, p).catch(err => { alert("Authentication Failed: " + err.message); });
        };

        window.logoutStaff = function() {
            signOut(auth).then(() => {
                document.getElementById('staffModalCard').style.display = 'none';
            });
        };

        window.saveParcel = function() {
            const id = document.getElementById('trackingId').value.trim().toUpperCase();
            const name = document.getElementById('receiverName').value.trim();
            const origin = document.getElementById('originCity').value.trim() || 'Lahore, Pakistan';
            const dest = document.getElementById('destCity').value.trim() || 'International Destination';
            const service = document.getElementById('serviceType').value;
            const weight = document.getElementById('weightPieces').value.trim() || '1 Piece';
            
            const manualStatus = document.getElementById('customStatus').value.trim();
            const dropdownStatus = document.getElementById('status').value;
            const finalStatus = manualStatus !== "" ? manualStatus : dropdownStatus;
            
            if(!id || !name || !dest) { alert("Waybill Number, Receiver Name, and Destination are required."); return; }
            
            const tm = new Date().toISOString();
            const dbRef = ref(db);
            
            get(child(dbRef, `ak_express_parcels/${id}`)).then(snap => {
                const existing = snap.exists() ? snap.val() : {};
                let tl = existing.timeline ? existing.timeline : [];
                tl.unshift({ status: finalStatus, updatedAt: tm });
                
                set(ref(db, 'ak_express_parcels/' + id), { 
                    receiverName: name,
                    origin: origin,
                    destination: dest,
                    serviceType: service,
                    weightPieces: weight,
                    status: finalStatus, 
                    updatedAt: tm, 
                    timeline: tl 
                }).then(() => {
                    alert("Shipment record updated successfully!");
                    document.getElementById('trackingId').value = '';
                    document.getElementById('receiverName').value = '';
                    document.getElementById('destCity').value = '';
                    document.getElementById('weightPieces').value = '';
                    document.getElementById('customStatus').value = '';
                });
            }).catch(err => alert("Database Error: " + err.message));
        };

        window.deleteParcel = function() {
            const id = document.getElementById('deleteId').value.trim().toUpperCase();
            if(!id) { alert("Enter a Waybill Number to delete."); return; }
            if(confirm(`Confirm permanent deletion of Waybill ${id}?`)) {
                remove(ref(db, 'ak_express_parcels/' + id))
                    .then(() => {
                        alert("Record deleted.");
                        document.getElementById('deleteId').value = '';
                    })
                    .catch(err => alert("Error: " + err.message));
            }
        };

        window.trackParcel = function() {
            const id = document.getElementById('searchId').value.trim().toUpperCase();
            const rb = document.getElementById('resultBox');
            if(!id) { alert("Please enter a valid tracking number."); return; }
            
            rb.style.display = 'block';
            rb.innerHTML = `<div style="padding:18px; font-size:0.9rem; color:#475569; font-weight:600;">Retrieving shipment status from global network...</div>`;

            get(child(ref(db), `ak_express_parcels/${id}`)).then(snap => {
                if(snap.exists()) {
                    const d = snap.val();
                    let th = '';
                    if(d.timeline && Array.isArray(d.timeline)) {
                        th = `<div class="history-section"><div class="history-title">All Shipment Updates</div><div class="timeline">`;
                        d.timeline.forEach(item => {
                            th += `<div class="timeline-item"><div class="t-time">${new Date(item.updatedAt).toLocaleString()}</div><div class="t-status">${item.status}</div></div>`;
                        });
                        th += `</div></div>`;
                    }

                    // Hide "Shipment Active" bar if status contains "delivered"
                    const isDelivered = d.status && d.status.toLowerCase().includes('delivered');
                    const progressHtml = isDelivered ? '' : `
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
                                <div class="meta-cell"><span>Origin Service Area</span><strong>${d.origin || 'Lahore, Pakistan'}</strong></div>
                                <div class="meta-cell"><span>Destination Service Area</span><strong>${d.destination || 'International'}</strong></div>
                                <div class="meta-cell"><span>Consignee</span><strong>${d.receiverName}</strong></div>
                                <div class="meta-cell"><span>Service Product</span><strong>${d.serviceType || 'EXPRESS WORLDWIDE'}</strong></div>
                                <div class="meta-cell"><span>Pieces / Weight</span><strong>${d.weightPieces || '1 Piece'}</strong></div>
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
            }).catch(err => {
                rb.innerHTML = `<div class="result-panel" style="padding:16px; color:#dc2626;">System Error: ${err.message}</div>`;
            });
        };
