
import { db, auth } from "./firebase.js";

import {
    collection,
    query,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";


// ===== PREMIUM ORDER DESIGN =====

document.head.insertAdjacentHTML("beforeend", `<style>

.order-list {
    max-width:1000px;
    margin:30px auto;
    padding:15px;
}

.order-card {
    background:#fff;
    border:1px solid #e8edf4;
    border-radius:15px;
    padding:22px;
    margin-bottom:22px;
    box-shadow:0 5px 20px rgba(0,0,0,.045);
    transition:.3s;
}

.order-card:hover {
    transform:translateY(-3px);
    box-shadow:0 10px 25px rgba(0,0,0,.08);
}

.order-header {
    display:flex;
    justify-content:space-between;
    align-items:center;
    flex-wrap:wrap;
    gap:10px;
    border-bottom:1px solid #eee;
    padding-bottom:15px;
}

.order-header h3 {
    color:#172b4d;
    font-size:17px;
    margin:0;
}

.order-status {
    padding:7px 13px;
    border-radius:30px;
    font-size:12px;
    font-weight:bold;
    background:#fff7e6;
    color:#b7791f;
}

.status-shipped {
    background:#eaf2ff;
    color:#2563eb;
}

.status-delivered {
    background:#e7f9ee;
    color:#15803d;
}

.status-cancelled {
    background:#feecec;
    color:#dc2626;
}

.nx-track-bar {
    display:flex;
    justify-content:space-between;
    margin:30px 5px;
    position:relative;
    gap:5px;
}

.nx-step {
    flex:1;
    text-align:center;
    font-size:12px;
    color:#9ca3af;
    border-top:4px solid #e5e7eb;
    padding-top:12px;
    position:relative;
}

.nx-step.done {
    color:#16a34a;
    border-color:#16a34a;
    font-weight:bold;
}

.order-info {
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:15px;
    margin-top:20px;
}

.order-info div {
    background:#f8fafc;
    padding:13px;
    border-radius:9px;
    overflow-wrap:anywhere;
}

.order-info small {
    display:block;
    color:#64748b;
    margin-bottom:5px;
}

.order-info strong {
    color:#172b4d;
    font-size:14px;
}

.order-items {
    margin-top:20px;
    padding:15px;
    background:#fafbfc;
    border-radius:10px;
}

.order-items h4 {
    margin:0 0 12px;
    color:#172b4d;
}

.order-item {
    padding:8px 0;
    border-bottom:1px solid #eee;
    font-size:14px;
}

.order-total {
    margin-top:15px;
    text-align:right;
    color:#172b4d;
    font-size:20px;
    font-weight:bold;
}

.nx-empty {
    text-align:center;
    padding:50px 15px;
    color:#64748b;
    background:#f8fafc;
    border-radius:15px;
}

@media(max-width:600px) {
    .order-card {
        padding:15px;
    }

    .order-info {
        grid-template-columns:1fr;
        gap:9px;
    }

    .nx-step {
        font-size:10px;
    }

    .order-header h3 {
        font-size:14px;
    }
}

</style>`);


const box = document.getElementById("order-details");

if (!box) {
    throw new Error("order-details element not found");
}

box.classList.add("order-list");

let stop = null;


// ===== ELEMENT HELPER =====

function add(parent, tag, text) {

    const element = document.createElement(tag);

    element.textContent = text;

    parent.append(element);

    return element;
}


// ===== STATUS TRACKING =====

function addTracking(card, status) {

    if (status === "Cancelled") {
        const p = add(card, "p", "❌ This order has been cancelled.");
        p.style.color = "#dc2626";
        return;
    }

    const current = {
        Shipped:1,
        Delivered:2
    }[status] || 0;

    const bar = add(card, "div", "");

    bar.className = "nx-track-bar";

    [
        "✓ Ordered",
        "🚚 Shipped",
        "📦 Delivered"
    ].forEach((label, i) => {

        add(bar, "div", label).className =
            i <= current ? "nx-step done" : "nx-step";

    });
}


// ===== ORDER CARD =====

function createOrder(o, loggedIn) {

    const card = add(box, "div", "");

    card.className = "order-card";

    const header = add(card, "div", "");

    header.className = "order-header";

    add(header, "h3", "📦 Order #" + o.orderId);

    const status = add(
        header,
        "span",
        o.status || "Processing"
    );

    status.className = "order-status";

    if (o.status === "Shipped")
        status.classList.add("status-shipped");

    if (o.status === "Delivered")
        status.classList.add("status-delivered");

    if (o.status === "Cancelled")
        status.classList.add("status-cancelled");

    if (loggedIn) addTracking(card, o.status);


    // PRODUCTS

    const items = add(card, "div", "");

    items.className = "order-items";

    add(items, "h4", "🛍️ Order Items");

    (o.items || []).forEach(item => {

        add(
            items,
            "div",
            "• " + item.name + " — ₹" + item.price
        ).className = "order-item";

    });


    // ORDER INFORMATION

    const info = add(card, "div", "");

    info.className = "order-info";

    const details = [
        ["💳 Payment", o.payment || "N/A"],
        ["📅 Order Date", o.date || "N/A"],
        ["📍 Delivery Address", o.address || "N/A"]
    ];

    details.forEach(([label, value]) => {

        const div = add(info, "div", "");

        add(div, "small", label);

        add(div, "strong", value);

    });


    // TOTAL

    add(
        card,
        "div",
        "Total Amount: ₹" + (o.total ?? 0)
    ).className = "order-total";

}


// ===== SHOW ORDERS =====

function show(orders, loggedIn) {

    box.textContent = "";

    if (!loggedIn) {
        add(box, "div",
            "🔐 Please login to track your orders."
        ).className = "nx-empty";
    }

    if (!orders.length) {

        add(
            box,
            "div",
            "📦 No orders found. Start shopping with NEXORA!"
        ).className = "nx-empty";

        return;
    }

    const sorted = [...orders].sort((a, b) =>
        String(b.orderId || "").localeCompare(
            String(a.orderId || "")
        )
    );

    sorted.forEach(o => createOrder(o, loggedIn));

}


// ===== FIREBASE AUTH & LIVE ORDERS =====

onAuthStateChanged(auth, user => {

    if (stop) stop();

    stop = null;

    if (!user) {

        const localOrders =
            JSON.parse(localStorage.getItem("nexoraOrders")) || [];

        show(localOrders, false);

        return;
    }

    box.textContent = "Loading your orders...";

    stop = onSnapshot(

        query(
            collection(db, "orders"),
            where("userId", "==", user.uid)
        ),

        snapshot => {

            const orders = snapshot.docs.map(d => ({
                ...d.data(),
                orderId: d.data().orderId || d.id
            }));

            show(orders, true);

        },

        error => {

            console.error("Order Error:", error);

            box.textContent =
                "Unable to load orders. Please try again.";

        }

    );

});
