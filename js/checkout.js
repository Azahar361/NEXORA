import { db, auth } from "./firebase.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const DELIVERY_FEE = 49;
const COUPON = { code: "NEXORA10", percent: 10, min: 500, max: 200 };

const form = document.getElementById("checkout-form");
let sending = false;
let coupon = "";

form.querySelector('button[type="submit"]').insertAdjacentHTML("beforebegin", `
    <div style="margin-bottom:14px;">
        <input id="nx-coupon" placeholder="Coupon code">
        <button type="button" id="nx-apply" style="padding:12px 18px;">Apply</button>
        <p id="nx-message"></p>
        <div id="nx-bill"></div>
    </div>`);

function getBill() {
    const cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const delivery = cart.length ? DELIVERY_FEE : 0;
    const discount = coupon && subtotal >= COUPON.min
        ? Math.min(Math.round(subtotal * COUPON.percent / 100), COUPON.max) : 0;
    return { cart, subtotal, delivery, discount, total: subtotal + delivery - discount };
}

function showBill() {
    const { subtotal, delivery, discount, total } = getBill();
    document.getElementById("nx-bill").innerHTML = `
        <p>Items: ₹${subtotal}</p>
        <p>Delivery: ₹${delivery}</p>
        ${discount ? `<p style="color:#16a34a">Discount: −₹${discount}</p>` : ""}
        <h3>To Pay: ₹${total}</h3>`;
}

document.getElementById("nx-apply").addEventListener("click", () => {
    const code = document.getElementById("nx-coupon").value.trim().toUpperCase();
    const message = document.getElementById("nx-message");
    coupon = "";
    if (code !== COUPON.code) message.textContent = "Coupon galat hai.";
    else if (getBill().subtotal < COUPON.min) message.textContent = "Kam se kam ₹" + COUPON.min + " ka order chahiye.";
    else {
        coupon = code;
        message.textContent = "Coupon lag gaya ✅";
    }
    showBill();
});

showBill();

form.addEventListener("submit", async event => {
    event.preventDefault();
    if (sending) return;

    const { cart, subtotal, delivery, discount, total } = getBill();
    if (!cart.length) return alert("Your cart is empty!");

    const order = {
        orderId: "NEX" + Date.now(),
        name: form.querySelector('input[type="text"]').value.trim(),
        mobile: form.querySelector('input[type="tel"]').value.trim(),
        address: form.querySelector("textarea").value.trim(),
        payment: form.querySelector('input[name="payment"]:checked').value,
        total, subtotal, delivery, discount,
        coupon: discount ? coupon : "",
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

    if (!order.userId) {
        const orders = JSON.parse(localStorage.getItem("nexoraOrders")) || [];
        orders.push(order);
        localStorage.setItem("nexoraOrders", JSON.stringify(orders));
    }
    localStorage.removeItem("nexoraCart");

    alert("Order placed successfully!\nOrder ID: " + order.orderId + "\nTotal: ₹" + total);
    location.href = "orders.html";
});