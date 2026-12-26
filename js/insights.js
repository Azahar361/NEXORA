import { db, auth } from "./firebase.js";
import { collection, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

document.querySelector(".admin-stats").insertAdjacentHTML("afterend", `
    <section class="admin-section">
        <h2>📊 Last 7 Days Sales</h2>
        <div id="nx-chart" style="display:flex;align-items:flex-end;gap:8px;height:200px;"></div>
    </section>
    <section class="admin-section">
        <h2>⚠️ Low Stock</h2>
        <div id="nx-low"></div>
    </section>`);

const chart = document.getElementById("nx-chart");
const low = document.getElementById("nx-low");
let stops = [];

function drawChart(snapshot) {
    const days = [...Array(7)].map((_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - 6 + i);
        return { key: date.toDateString(), label: date.getDate() + "/" + (date.getMonth() + 1), total: 0 };
    });

    for (const d of snapshot.docs) {
        const order = d.data();
        if (order.status === "Cancelled") continue;
        // Order ID mein hi order ka time hota hai
        const key = new Date(Number(d.id.replace("NEX", ""))).toDateString();
        const day = days.find(x => x.key === key);
        if (day) day.total += Number(order.total) || 0;
    }

    const max = Math.max(...days.map(d => d.total), 1);
    chart.innerHTML = days.map(d => `
        <div style="flex:1;text-align:center;font-size:12px;">
            <div>₹${d.total.toLocaleString("en-IN")}</div>
            <div style="height:${d.total / max * 140}px;background:#2563eb;border-radius:6px 6px 0 0;margin:4px 0;"></div>
            <div>${d.label}</div>
        </div>`).join("");
}

function showLowStock(snapshot) {
    const items = snapshot.docs.map(d => d.data())
        .filter(p => p.stock && Number(p.stock) <= 5);
    low.textContent = items.length ? "" : "✅ Koi product low stock mein nahi hai.";

    for (const p of items) {
        const line = document.createElement("p");
        line.textContent = Number(p.stock) === 0
            ? `🔴 ${p.name}: Out of Stock`
            : `🟠 ${p.name}: sirf ${p.stock} bache hain`;
        low.append(line);
    }
}

onAuthStateChanged(auth, user => {
    stops.forEach(stop => stop());
    stops = [];
    if (user?.uid !== "ZhhHGvarUmTOCEZPL7wB4cV8LB03") return;

    stops = [
        onSnapshot(collection(db, "orders"), drawChart, console.error),
        onSnapshot(collection(db, "products"), showLowStock, console.error)
    ];
});

// ===== Price check =====
document.getElementById("nx-low").parentElement.insertAdjacentHTML("afterend", `
    <section class="admin-section">
        <h2>🛡️ Price Check (Pending orders)</h2>
        <div id="nx-check">Checking...</div>
    </section>`);

let priceList = null;
let orderList = null;

function checkPrices() {
    if (!priceList || !orderList) return;
    const box = document.getElementById("nx-check");
    box.textContent = "";

    for (const o of orderList.filter(o => (o.status || "Pending") === "Pending")) {
        const items = o.items || [];
        const sum = items.reduce((s, i) => s + Number(priceList.get(i.name) ?? NaN), 0);
        const discount = o.coupon === "NEXORA10" && sum >= 500
            ? Math.min(Math.round(sum * 0.1), 200) : 0;
        const expected = sum + ("delivery" in o ? 49 : 0) - discount;

        if (o.total !== expected || items.some(i => i.price !== priceList.get(i.name))) {
            const line = document.createElement("p");
            line.textContent = `⚠️ ${o.orderId}: order mein ₹${o.total}, abhi ke price se `
                + (Number.isNaN(expected) ? "product nahi mila" : "₹" + expected);
            box.append(line);
        }
    }
    if (!box.children.length) box.textContent = "✅ Sab pending orders ke price sahi hain.";
}

onAuthStateChanged(auth, user => {
    if (user?.uid !== "ZhhHGvarUmTOCEZPL7wB4cV8LB03") return;
    onSnapshot(collection(db, "products"), s => {
        priceList = new Map(s.docs.map(d => [d.data().name, d.data().price]));
        checkPrices();
    }, console.error);
    onSnapshot(collection(db, "orders"), s => {
        orderList = s.docs.map(d => d.data());
        checkPrices();
    }, console.error);
});

// ===== Order search aur filter =====
const orderBox = document.getElementById("admin-orders");

orderBox.insertAdjacentHTML("beforebegin", `
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <input id="nx-find" placeholder="Order ID, naam ya mobile..." style="flex:1;min-width:200px;">
        <select id="nx-status-filter">
            <option value="">All Orders</option>
            <option value="pending">Pending</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
        </select>
    </div>`);

const find = document.getElementById("nx-find");
const statusFilter = document.getElementById("nx-status-filter");

function filterOrders() {
    const text = find.value.trim().toLowerCase();
    for (const card of orderBox.querySelectorAll(".nx-order")) {
        const matchText = card.textContent.toLowerCase().includes(text);
        const matchStatus = !statusFilter.value || card.classList.contains(statusFilter.value);
        card.style.display = matchText && matchStatus ? "" : "none";
    }
}

find.addEventListener("input", filterOrders);
statusFilter.addEventListener("change", filterOrders);
new MutationObserver(filterOrders).observe(orderBox, { childList: true });