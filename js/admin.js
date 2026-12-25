import { db, auth } from "./firebase.js";
import { collection, doc, updateDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const ADMIN_UID = "ZhhHGvarUmTOCEZPL7wB4cV8LB03";
const STATUSES = ["Pending", "Shipped", "Delivered", "Cancelled"];
const main = document.querySelector("main");
const box = document.getElementById("admin-orders");
let stop = null;

document.head.insertAdjacentHTML("beforeend", `<style>
    .nx-logout { background:#dc2626; color:#fff; border:0; padding:11px 20px; border-radius:8px; font-weight:bold; margin-bottom:18px; cursor:pointer; }
    .nx-order { border:1px solid #e5eaf1; border-left:6px solid #f5a623; border-radius:12px; padding:18px; margin-bottom:16px; overflow-wrap:anywhere; }
    .nx-order.shipped { border-left-color:#2563eb; }
    .nx-order.delivered { border-left-color:#16a34a; }
    .nx-order.cancelled { border-left-color:#dc2626; }
    .nx-order h3 { margin:0 0 12px; color:#172b4d; font-size:17px; }
    .nx-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:10px; }
    .nx-grid div { background:#f8fafc; padding:12px; border-radius:8px; font-size:14px; }
    .nx-grid small { display:block; color:#64748b; margin-bottom:4px; }
    .nx-foot { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-top:14px; font-size:19px; font-weight:bold; color:#172b4d; }
    .nx-foot select { padding:9px 12px; border-radius:8px; }
    .nx-login { max-width:400px; margin:65px auto; flex-direction:column; gap:12px; padding:30px; background:#fff; border-radius:15px; text-align:center; }
</style>`);

main.style.display = "none";

const login = document.createElement("form");
login.className = "nx-login";
login.style.display = "none";
login.innerHTML = `
    <h2>🔐 NEXORA Admin</h2>
    <p>Login to manage your store</p>
    <input type="email" placeholder="Admin Email" required>
    <input type="password" placeholder="Password" required>
    <button type="submit">Login to Dashboard →</button>
`;
main.before(login);

login.addEventListener("submit", async event => {
    event.preventDefault();
    const [email, password] = login.querySelectorAll("input");
    try {
        const result = await signInWithEmailAndPassword(auth, email.value, password.value);
        if (result.user.uid !== ADMIN_UID) {
            await signOut(auth);
            return alert("Ye admin account nahi hai.");
        }
        login.reset();
    } catch (error) {
        console.error(error);
        alert("Login failed. Email ya password check karo.");
    }
});

const logout = document.createElement("button");
logout.className = "nx-logout";
logout.textContent = "Logout ↗";
logout.addEventListener("click", () => signOut(auth));
main.prepend(logout);

function add(parent, tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    parent.append(element);
    return element;
}

function showOrders(snapshot) {
    const orders = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => b.id.localeCompare(a.id));
    const sales = orders.filter(o => o.status !== "Cancelled")
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    document.getElementById("total-orders").textContent = orders.length;
    document.getElementById("total-sales").textContent = "₹" + sales.toLocaleString("en-IN");
    box.textContent = orders.length ? "" : "📦 No orders received yet.";

    for (const o of orders) {
        const status = o.status || "Pending";
        const card = add(box, "div", "", "nx-order " + status.toLowerCase());
        add(card, "h3", "📦 Order #" + o.id);

        const grid = add(card, "div", "", "nx-grid");
        const items = (o.items || []).map(i => `${i.name} (₹${i.price})`).join(", ");
        const details = [["👤 Customer", o.name], ["📱 Mobile", o.mobile], ["📍 Address", o.address],
            ["💳 Payment", o.payment], ["📅 Date", o.date], ["🛍️ Products", items]];
        if (o.request) details.push(["⚠️ " + o.request + " Request", o.reason]);

        for (const [label, value] of details) {
            const cell = add(grid, "div", "");
            add(cell, "small", label);
            add(cell, "span", value || "N/A");
        }

        const foot = add(card, "div", "", "nx-foot");
        add(foot, "span", "Total: ₹" + (Number(o.total) || 0));
        const select = add(foot, "select", "");
        for (const s of STATUSES) select.add(new Option(s));
        select.value = status;
        select.addEventListener("change", async () => {
            try {
                await updateDoc(doc(db, "orders", o.id), { status: select.value });
            } catch (error) {
                console.error(error);
                alert("Status save nahi hua.");
                select.value = status;
            }
        });
    }
}

onAuthStateChanged(auth, user => {
    if (stop) stop();
    stop = null;

    const isAdmin = user?.uid === ADMIN_UID;
    login.style.display = isAdmin ? "none" : "flex";
    main.style.display = isAdmin ? "" : "none";
    box.textContent = isAdmin ? "Loading orders..." : "";

    if (isAdmin) {
        stop = onSnapshot(collection(db, "orders"), showOrders, error => {
            console.error(error);
            box.textContent = "Orders dekhne ki permission nahi hai.";
        });
    }
});