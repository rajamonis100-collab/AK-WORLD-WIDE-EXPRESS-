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

    const homeView = document.getElementById("homeTrackingView");
    const routeCard = document.getElementById("routePageCard");
    const routeTitle = document.getElementById("routePageTitle");
    const routeContent = document.getElementById("routePageContent");
    const alwaysTerms = document.getElementById("alwaysTermsSection");

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (pageKey === "home") {
        if (homeView) homeView.style.display = "block";
        if (routeCard) routeCard.style.display = "none";
        if (alwaysTerms) alwaysTerms.style.display = "block";
        document.title = "AK Worldwide Express";
        setTimeout(() => {
            const searchInput = document.getElementById("searchId");
            if (searchInput) searchInput.focus();
        }, 200);
        return;
    }

    if (homeView) homeView.style.display = "none";
    if (routeCard) routeCard.style.display = "block";

    if (pageKey === "terms") {
        if (alwaysTerms) alwaysTerms.style.display = "none";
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
        if (alwaysTerms) alwaysTerms.style.display = "none";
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

// CONNECTED TO tracking.html
function trackParcel() {
    const id = document.getElementById("searchId").value.trim().toUpperCase();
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

    document.getElementById("navHomeBtn").addEventListener("click", function () { openPage("home"); });
    document.getElementById("navTermsBtn").addEventListener("click", function () { openPage("terms"); });
    document.getElementById("navPolicyBtn").addEventListener("click", function () { openPage("policy"); });
    document.getElementById("navLoginBtn").addEventListener("click", openStaffPortalFromMenu);

    document.getElementById("closeStaffBtn").addEventListener("click", function () { portal.closePortal(); });
    document.getElementById("backHomeBtn").addEventListener("click", function () { openPage("home"); });

    document.getElementById("trackSubmitBtn").addEventListener("click", trackParcel);
    document.getElementById("searchId").addEventListener("keypress", function (e) {
        if (e.key === "Enter") trackParcel();
    });

    document.getElementById("cardTermsBtn").addEventListener("click", function () { openPage("terms"); });
    document.getElementById("cardPolicyBtn").addEventListener("click", function () { openPage("policy"); });
    document.getElementById("linkTermsDetail").addEventListener("click", function () { openPage("terms"); });
    document.getElementById("linkPolicyDetail").addEventListener("click", function () { openPage("policy"); });

    document.getElementById("footHomeBtn").addEventListener("click", function () { openPage("home"); });
    document.getElementById("footTermsBtn").addEventListener("click", function () { openPage("terms"); });
    document.getElementById("footPolicyBtn").addEventListener("click", function () { openPage("policy"); });
});
