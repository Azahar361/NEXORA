import { db, auth } from "./firebase.js";
import { collection, query, where, onSnapshot, doc, updateDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

document.head.insertAdjacentHTML("beforeend", `<style>
    .nx-track-bar { display:flex; max-width:450px; margin:15px auto; }
    .nx-step { flex:1; text-align:center; font-size:14px; color:#9ca3af; border-top:4px solid #e5e7eb; padding-top:8px; }
    .nx-step.done { color:#16a34a; border-color:#16a34a; font-weight:bold; }
</style>`);

const box = document.getElementById("order-details");
let stop = null;

function add(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
}

function addTracking(card, status) {
    if (status === "Cancelled") {
        add(card, "p", "❌ Order Cancelled").style.color = "#dc2626";
        return;
    }
    const current = { Shipped: 1, Delivered: 2 }[status] || 0;
    const bar = add(card, "div", "");
    bar.className = "nx-track-bar";
    ["✅ Ordered", "🚚 Shipped", "📦 Delivered"].forEach((label, i) => {
        add(bar, "div", label).className = i <= current ? "nx-step done" : "nx-step";
    });
}

function addRequest(card, o) {
    const type = { Pending: "Cancel", Delivered: "Return" }[o.status || "Pending"];
    if (o.request) {
        add(card, "p", "⚠️ " + o.request + " request bhej di gayi hai.");
    } else if (type) {
        const button = add(card, "button", type === "Cancel" ? "Cancel Order" : "Return Request");
        button.style.cssText = "padding:10px 18px;background:#dc2626;color:#fff;border:0;";
        button.addEventListener("click", async () => {
            const reason = prompt(type + " ki wajah likho:")?.trim();
            if (!reason) return;
            try {
                await updateDoc(doc(db, "orders", o.orderId), { request: type, reason: reason.slice(0, 300) });
            } catch (error) {
                console.error(error);
                alert("Request nahi gayi.");
            }
        });
    }
}

function show(orders, loggedIn) {
    box.textContent = "";
    if (!loggedIn) add(box, "p", "Order tracking ke liye order se pehle Login karein.");
    if (!orders.length) add(box, "p", "No orders found.");

    for (const o of [...orders].sort((a, b) => b.orderId.localeCompare(a.orderId))) {
        const card = add(box, "div", "");
        card.className = "product-card";
        card.style.marginBottom = "20px";
        add(card, "h3", "Order ID: " + o.orderId);
        if (loggedIn) addTracking(card, o.status);
        add(card, "p", "Items: " + o.items.map(i => i.name + " (₹" + i.price + ")").join(", "));
        add(card, "p", "Total: ₹" + o.total);
        add(card, "p", "Payment: " + o.payment);
        add(card, "p", "Address: " + o.address);
        add(card, "p", "Date: " + o.date);
        if (loggedIn) addRequest(card, o);
    
        const bill = add(card, "button", "🧾 Download Bill");
        bill.style.cssText = "padding:10px 18px;margin:6px;background:#172b4d;color:#fff;border:0;";
        bill.addEventListener("click", () => printBill(o));

    }
}

onAuthStateChanged(auth, user => {
    if (stop) stop();
    stop = null;

    if (!user) return show(JSON.parse(localStorage.getItem("nexoraOrders")) || [], false);

    box.textContent = "Loading...";
    stop = onSnapshot(
        query(collection(db, "orders"), where("userId", "==", user.uid)),
        snapshot => show(snapshot.docs.map(d => d.data()), true),
        error => {
            console.error(error);
            box.textContent = "Orders load nahi hue.";
        }
    );
});

function printBill(o) {
    const win = window.open("", "_blank");
    if (!win) return alert("Browser mein popup allow karo.");

    win.document.title = "NEXORA-" + o.orderId;
    const body = win.document.body;
    body.style.cssText = "font-family:Arial;max-width:600px;margin:30px auto;padding:0 15px;";

    add(body, "h1", "NEXORA");
    add(body, "h3", "Order Receipt");
    add(body, "p", "Order ID: " + o.orderId);
    add(body, "p", "Date: " + o.date);
    add(body, "p", "Customer: " + o.name + " (" + o.mobile + ")");
    add(body, "p", "Address: " + o.address);
    add(body, "hr", "");
    
    const groups = {};
    for (const item of o.items) {
        const key = item.name + " (₹" + item.price + ")";
        groups[key] ||= { qty: 0, total: 0 };
        groups[key].qty++;
        groups[key].total += Number(item.price);
    }
    for (const [name, g] of Object.entries(groups)) {
        add(body, "p", `${name} × ${g.qty} : ₹${g.total}`);
    }

    add(body, "hr", "");
    if (o.subtotal) {
        add(body, "p", "Items: ₹" + o.subtotal);
        add(body, "p", "Delivery: ₹" + o.delivery);
        add(body, "p", "Discount: − ₹" + o.discount);
    }
    add(body, "h2", "Total: ₹" + o.total);
    add(body, "p", "Payment: " + o.payment);
    win.print();
}