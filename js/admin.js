import { db, auth } from "./firebase.js";
import { collection, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const ADMIN_UID = "ZhhHGvarUmTOCEZPL7wB4cV8LB03";
const buttonStyle = "padding:12px 24px;background:#111827;color:#fff;border:0;border-radius:6px;cursor:pointer;";
const main = document.querySelector("main");
main.style.display = "none";

// Login form
const login = document.createElement("form");
login.style.cssText = "max-width:320px;margin:60px auto;display:none;flex-direction:column;gap:12px;";
login.innerHTML = `
    <h2>Admin Login</h2>
    <input type="email" placeholder="Email" required>
    <input type="password" placeholder="Password" required>
    <button style="${buttonStyle}">Login</button>
`;
main.before(login);

login.addEventListener("submit", async event => {
    event.preventDefault();
    const [email, password] = login.querySelectorAll("input");
    try {
        const result = await signInWithEmailAndPassword(auth, email.value, password.value);
        if (result.user.uid !== ADMIN_UID) alert("Ye admin account nahi hai.");
        login.reset();
    } catch (error) {
        alert("Login failed. Email ya password check karo.");
    }
});

const logout = document.createElement("button");
logout.textContent = "Logout";
logout.style.cssText = buttonStyle + "margin-bottom:20px;";
logout.addEventListener("click", () => signOut(auth));
main.prepend(logout);

const box = document.getElementById("admin-orders");
let stop = null;

function showOrders(snapshot) {
    const orders = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => b.id.localeCompare(a.id));

    document.getElementById("total-orders").textContent = orders.length;
    document.getElementById("total-sales").textContent = "₹" + orders
        .filter(o => o.status !== "Cancelled")
        .reduce((sum, o) => sum + o.total, 0);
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

        const select = document.createElement("select");
        for (const status of ["Pending", "Shipped", "Delivered", "Cancelled"]) {
            select.add(new Option(status));
        }
        select.value = o.status || "Pending";
        select.addEventListener("change", async () => {
            try {
                await updateDoc(doc(db, "orders", o.id), { status: select.value });
            } catch (error) {
                console.error(error);
                alert("Status save nahi hua.");
                select.value = o.status || "Pending";
            }
        });
        card.append("Status: ", select);
        box.append(card);
    }
}

onAuthStateChanged(auth, user => {
    if (stop) stop();
    stop = null;
    box.textContent = "";

    const isAdmin = user?.uid === ADMIN_UID;
    login.style.display = isAdmin ? "none" : "flex";
    main.style.display = isAdmin ? "" : "none";

    if (isAdmin) {
        stop = onSnapshot(collection(db, "orders"), showOrders, error => {
            console.error(error);
            box.textContent = "Orders dekhne ki permission nahi hai.";
        });
    }
});