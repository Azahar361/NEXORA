
import { db, auth } from "./firebase.js";

import {
    collection,
    doc,
    updateDoc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";


// ===== ADMIN CONFIGURATION =====

const ADMIN_UID = "ZhhHGvarUmTOCEZPL7wB4cV8LB03";

const main = document.querySelector("main");

const box = document.getElementById("admin-orders");

let stop = null;

if (!main || !box) {
    throw new Error("Admin dashboard elements missing.");
}


// ===== PREMIUM ADMIN DESIGN =====

document.head.insertAdjacentHTML("beforeend", `<style>

body {
    background:#f3f6fb;
}

.nx-admin-header {
    background:linear-gradient(120deg,#101827,#1c355c);
    color:white;
    padding:28px 20px;
    border-radius:14px;
    margin-bottom:25px;
}

.nx-admin-header h1 {
    margin:0 0 8px;
    font-size:26px;
}

.nx-admin-header p {
    color:#cbd5e1;
    margin:0;
}

.nx-stats {
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:18px;
    margin-bottom:25px;
}

.nx-stat-card {
    background:white;
    padding:22px;
    border-radius:13px;
    border:1px solid #e8edf4;
    box-shadow:0 4px 15px rgba(0,0,0,.04);
}

.nx-stat-card small {
    color:#64748b;
    font-size:13px;
}

.nx-stat-card h2 {
    color:#172b4d;
    font-size:27px;
    margin:10px 0 0;
}

.nx-admin-actions {
    display:flex;
    justify-content:space-between;
    align-items:center;
    flex-wrap:wrap;
    gap:12px;
    margin-bottom:20px;
}

.nx-admin-actions h2 {
    color:#172b4d;
}

.nx-logout {
    background:#dc2626;
    color:white;
    border:0;
    padding:11px 20px;
    border-radius:8px;
    cursor:pointer;
    font-weight:bold;
}

.nx-order-card {
    background:white;
    border:1px solid #e5eaf1;
    border-radius:13px;
    padding:20px;
    margin-bottom:18px;
    box-shadow:0 4px 15px rgba(0,0,0,.04);
    transition:.3s;
}

.nx-order-card:hover {
    box-shadow:0 10px 25px rgba(0,0,0,.08);
}

.nx-order-title {
    display:flex;
    justify-content:space-between;
    align-items:center;
    flex-wrap:wrap;
    gap:10px;
    border-bottom:1px solid #eee;
    padding-bottom:14px;
}

.nx-order-title h3 {
    color:#172b4d;
    margin:0;
    font-size:17px;
}

.nx-order-details {
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:12px;
    margin:18px 0;
}

.nx-detail {
    background:#f8fafc;
    padding:13px;
    border-radius:8px;
    overflow-wrap:anywhere;
}

.nx-detail small {
    display:block;
    color:#64748b;
    margin-bottom:5px;
}

.nx-detail strong {
    color:#172b4d;
    font-size:13px;
}

.nx-order-items {
    background:#f8fafc;
    padding:15px;
    border-radius:9px;
    margin:15px 0;
}

.nx-order-items h4 {
    color:#172b4d;
    margin:0 0 10px;
}

.nx-order-items p {
    font-size:14px;
    margin:8px 0;
}

.nx-order-footer {
    display:flex;
    justify-content:space-between;
    align-items:center;
    flex-wrap:wrap;
    gap:12px;
    border-top:1px solid #eee;
    padding-top:15px;
}

.nx-total {
    color:#172b4d;
    font-size:21px;
    font-weight:800;
}

.nx-status {
    padding:9px 12px;
    border:1px solid #dce3ec;
    border-radius:8px;
    background:#fff;
    color:#172b4d;
    font-weight:600;
    cursor:pointer;
    max-width:100%;
}

.nx-status.pending {
    border-color:#f5a623;
    background:#fff8e9;
}

.nx-status.shipped {
    border-color:#3b82f6;
    background:#eff6ff;
}

.nx-status.delivered {
    border-color:#16a34a;
    background:#ecfdf5;
}

.nx-status.cancelled {
    border-color:#dc2626;
    background:#fef2f2;
}

.nx-login {
    max-width:400px;
    margin:65px auto;
    padding:30px;
    background:white;
    border-radius:15px;
    box-shadow:0 8px 30px rgba(0,0,0,.08);
}

.nx-login h2 {
    text-align:center;
    color:#172b4d;
    margin-top:0;
}

.nx-login input {
    padding:13px;
    border:1px solid #dce3ec;
    border-radius:8px;
    outline:none;
    width:100%;
    box-sizing:border-box;
}

.nx-login input:focus {
    border-color:#f5a623;
}

.nx-login button {
    background:#172b4d;
    color:white;
    border:0;
    padding:13px;
    border-radius:8px;
    cursor:pointer;
    font-weight:bold;
}

.nx-empty {
    background:white;
    padding:35px;
    border-radius:12px;
    text-align:center;
    color:#64748b;
}

@media(max-width:600px) {

    main {
        padding:12px !important;
    }

    .nx-stats {
        gap:10px;
    }

    .nx-stat-card {
        padding:15px;
    }

    .nx-stat-card h2 {
        font-size:21px;
    }

    .nx-order-card {
        padding:14px;
    }

    .nx-order-details {
        grid-template-columns:1fr;
    }

    .nx-order-title h3 {
        font-size:14px;
    }

    .nx-admin-header h1 {
        font-size:22px;
    }

    .nx-order-footer {
        align-items:flex-start;
        flex-direction:column;
    }

}

</style>`);


// ===== MAIN DASHBOARD =====

main.style.display = "none";

const login = document.createElement("form");

login.className = "nx-login";

login.style.display = "none";

login.innerHTML = `
    <h2>🔐 NEXORA Admin</h2>
    <p style="text-align:center;color:#64748b;">
        Login to manage your store
    </p>

    <input type="email" placeholder="Admin Email" required>

    <input type="password" placeholder="Password" required>

    <button type="submit">Login to Dashboard →</button>
`;

main.before(login);


// ===== LOGIN =====

login.addEventListener("submit", async event => {

    event.preventDefault();

    const [email,password] = login.querySelectorAll("input");

    try {

        const result = await signInWithEmailAndPassword(
            auth,
            email.value,
            password.value
        );

        if (result.user.uid !== ADMIN_UID) {

            await signOut(auth);

            alert("This account is not authorized as admin.");

            return;
        }

        login.reset();

    } catch(error) {

        console.error(error);

        alert("Login failed. Check email and password.");

    }

});


// ===== DASHBOARD HEADER =====

main.innerHTML = `
    <div class="nx-admin-header">
        <h1>👑 NEXORA Admin Dashboard</h1>
        <p>Manage your orders and monitor store sales.</p>
    </div>

    <div class="nx-stats">

        <div class="nx-stat-card">
            <small>📦 Total Orders</small>
            <h2 id="total-orders">0</h2>
        </div>

        <div class="nx-stat-card">
            <small>💰 Total Sales</small>
            <h2 id="total-sales">₹0</h2>
        </div>

    </div>

    <div class="nx-admin-actions">
        <h2>Recent Orders</h2>
        <button class="nx-logout" id="nx-logout">Logout ↗</button>
    </div>

    <div id="admin-orders">Loading orders...</div>
`;


// ===== LOGOUT =====

document.getElementById("nx-logout").addEventListener(
    "click",
    async () => {

        try {
            await signOut(auth);
        } catch(error) {
            console.error(error);
            alert("Logout failed.");
        }

    }
);


// ===== ORDER DASHBOARD =====

function showOrders(snapshot) {

    const orders = snapshot.docs.map(d => ({
        id:d.id,
        ...d.data()
    })).sort((a,b) =>
        String(b.id).localeCompare(String(a.id))
    );


    // STATISTICS

    document.getElementById("total-orders").textContent =
        orders.length;

    const sales = orders
        .filter(o => o.status !== "Cancelled")
        .reduce((sum,o) => sum + (Number(o.total) || 0),0);

    document.getElementById("total-sales").textContent =
        "₹" + sales.toLocaleString("en-IN");


    box.textContent = "";

    if (!orders.length) {

        const empty = document.createElement("div");

        empty.className = "nx-empty";

        empty.textContent = "📦 No orders received yet.";

        box.append(empty);

        return;
    }


    // ORDER CARDS

    for (const o of orders) {

        const card = document.createElement("div");

        card.className = "nx-order-card";


        // HEADER

        const header = document.createElement("div");

        header.className = "nx-order-title";

        const heading = document.createElement("h3");

        heading.textContent = "📦 Order #" + (o.orderId || o.id);

        header.append(heading);

        card.append(header);


        // DETAILS

        const details = document.createElement("div");

        details.className = "nx-order-details";

        const data = [
            ["👤 Customer",o.name],
            ["📱 Mobile",o.mobile],
            ["📍 Address",o.address],
            ["💳 Payment",o.payment],
            ["📅 Date",o.date]
        ];

        data.forEach(([label,value]) => {

            const div = document.createElement("div");

            div.className = "nx-detail";

            const small = document.createElement("small");

            small.textContent = label;

            const strong = document.createElement("strong");

            strong.textContent = value || "N/A";

            div.append(small,strong);

            details.append(div);

        });

        card.append(details);


        // ITEMS

        const items = document.createElement("div");

        items.className = "nx-order-items";

        const title = document.createElement("h4");

        title.textContent = "🛍️ Ordered Products";

        items.append(title);

        (o.items || []).forEach(item => {

            const line = document.createElement("p");

            line.textContent =
                item.name + " — ₹" + item.price;

            items.append(line);

        });

        card.append(items);


        // FOOTER

        const footer = document.createElement("div");

        footer.className = "nx-order-footer";

        const total = document.createElement("div");

        total.className = "nx-total";

        total.textContent =
            "Total: ₹" + (Number(o.total) || 0);

        footer.append(total);


        // STATUS SELECTOR

        const select = document.createElement("select");

        select.className = "nx-status";

        const statuses = [
            "Pending",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        statuses.forEach(status => {

            select.add(new Option(status,status));

        });

        select.value = statuses.includes(o.status)
            ? o.status
            : "Pending";

        function updateStatusStyle() {

            select.className = "nx-status " +
                select.value.toLowerCase();

        }

        updateStatusStyle();

        select.addEventListener("change", async () => {

            const previous = o.status || "Pending";

            select.disabled = true;

            try {

                await updateDoc(
                    doc(db,"orders",o.id),
                    {status:select.value}
                );

            } catch(error) {

                console.error(error);

                alert("Status save nahi hua.");

                select.value = previous;

            } finally {

                select.disabled = false;

                updateStatusStyle();

            }

        });

        footer.append(select);

        card.append(footer);

        box.append(card);

    }

}


// ===== AUTHENTICATION =====

onAuthStateChanged(auth,user => {

    if (stop) stop();

    stop = null;

    box.textContent = "";

    const isAdmin = user?.uid === ADMIN_UID;

    login.style.display = isAdmin ? "none" : "flex";

    main.style.display = isAdmin ? "" : "none";

    if (isAdmin) {

        box.textContent = "Loading orders...";

        stop = onSnapshot(

            collection(db,"orders"),

            showOrders,

            error => {

                console.error(error);

                box.textContent =
                    "Orders dekhne ki permission nahi hai.";

            }

        );

    }

});
