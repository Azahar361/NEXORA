import { db, auth } from "./firebase.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const form = document.getElementById("checkout-form");
let sending = false;

form.addEventListener("submit", async event => {
    event.preventDefault();
    if (sending) return;

    const cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];
    if (!cart.length) return alert("Your cart is empty!");

    const order = {
        orderId: "NEX" + Date.now(),
        name: form.querySelector('input[type="text"]').value.trim(),
        mobile: form.querySelector('input[type="tel"]').value.trim(),
        address: form.querySelector("textarea").value.trim(),
        payment: form.querySelector('input[name="payment"]:checked').value,
        total: cart.reduce((sum, item) => sum + item.price, 0),
        items: cart,
        date: new Date().toLocaleString()
    };

    sending = true;
    try {
        await auth.authStateReady();
        if (auth.currentUser) order.userId = auth.currentUser.uid;
        await setDoc(doc(db, "orders", order.orderId), order);
    } catch (error) {
        console.error(error);
        sending = false;
        return alert("Order save nahi hua. Dobara try karo.");
    }

    // bina login wale order ki copy isi browser mein
    if (!order.userId) {
        const orders = JSON.parse(localStorage.getItem("nexoraOrders")) || [];
        orders.push(order);
        localStorage.setItem("nexoraOrders", JSON.stringify(orders));
    }
    localStorage.removeItem("nexoraCart");

    alert("Order placed successfully!\nOrder ID: " + order.orderId + "\nTotal: ₹" + order.total);
    location.href = "orders.html";
});