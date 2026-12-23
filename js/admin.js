import { db, auth } from "./firebase.js";
import { collection, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const main = document.querySelector("main");
main.style.display = "none";

// Login form
const login = document.createElement("form");
login.style.cssText = "max-width:320px;margin:60px auto;display:none;flex-direction:column;gap:12px;";
login.innerHTML = `
    <h2>Admin Login</h2>
    <input type="email" placeholder="Email" required style="padding:12px">
    <input type="password" placeholder="Password" required style="padding:12px">
    <button style="padding:12px;background:#111827;color:#fff;border:0;border-radius:6px">Login</button>
`;
main.before(login);

login.addEventListener("submit", async event => {
    event.preventDefault();
    const [email, password] = login.querySelectorAll("input");
    try {
        await signInWithEmailAndPassword(auth, email.value, password.value);
        login.reset();
    } catch (error) {
        alert("Login failed. Email ya password check karo.");
    }
});

const logout = document.createElement("button");
logout.textContent = "Logout";
logout.addEventListener("click", () => signOut(auth));
main.prepend(logout);

const box = document.getElementById("admin-orders");
let stop = null;

function showOrders(snapshot) {
    const orders = snapshot.docs.map(d => d.data())
        .sort((a, b) => b.orderId.localeCompare(a.orderId));

    document.getElementById("total-orders").textContent = orders.length;
    document.getElementById("total-sales").textContent =
        "₹" + orders.reduce((sum, o) => sum + o.total, 0);
    box.textContent = orders.length ? "" : "No orders yet.";

    for (const o of orders) {
        const card = document.createElement("div");
        card.className = "product-card";
        card.style.marginBottom = "20px";
        for (const text of [
            "Order ID: " + o.orderId,
            "Customer: " + o.name,
            "Mobile: " + o.mobile,
            "Address: " + o.address,
            "Items: " + o.items.map(i => i.name + " (₹" + i.price + ")").join(", "),
            "Payment: " + o.payment,
            "Total: ₹" + o.total,
            "Date: " + o.date
        ]) {
            const line = document.createElement("p");
            line.textContent = text;
            card.append(line);
        }
        box.append(card);
    }
}

onAuthStateChanged(auth, user => {
    if (stop) stop();
    stop = null;
    box.textContent = "";
    login.style.display = user ? "none" : "flex";
    main.style.display = user ? "" : "none";

    if (user) {
        stop = onSnapshot(collection(db, "orders"), showOrders, error => {
            console.error(error);
            box.textContent = "Orders dekhne ki permission nahi hai.";
        });
    }
});