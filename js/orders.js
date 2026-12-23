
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

const box = document.getElementById("order-details");
let stop = null;

function add(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
}

function show(orders, loggedIn) {
    box.textContent = "";

    if (!loggedIn) {
        add(box, "p", "Order status dekhne ke liye order se pehle Login karein.");
    }

    if (!orders.length) {
        add(box, "p", "No orders found.");
    }

    for (const o of [...orders].sort((a, b) =>
        b.orderId.localeCompare(a.orderId)
    )) {
        const card = add(box, "div", "");
        card.className = "product-card";
        card.style.marginBottom = "20px";

        add(card, "h3", "Order ID: " + o.orderId);

        if (loggedIn) {
            add(card, "p", "Status: " + (o.status || "Pending"));
        }

        add(card, "p", "Items: " +
            o.items.map(i => i.name + " (₹" + i.price + ")").join(", ")
        );

        add(card, "p", "Total: ₹" + o.total);
        add(card, "p", "Payment: " + o.payment);
        add(card, "p", "Address: " + o.address);
        add(card, "p", "Date: " + o.date);
    }
}

onAuthStateChanged(auth, user => {
    if (stop) stop();
    stop = null;

    if (!user) {
        show(
            JSON.parse(localStorage.getItem("nexoraOrders")) || [],
            false
        );
        return;
    }

    box.textContent = "Loading...";

    stop = onSnapshot(
        query(
            collection(db, "orders"),
            where("userId", "==", user.uid)
        ),
        snapshot => {
            show(snapshot.docs.map(d => d.data()), true);
        },
        error => {
            console.error(error);
            box.textContent = "Orders load nahi hue.";
        }
    );
});
