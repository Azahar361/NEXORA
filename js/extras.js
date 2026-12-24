import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const snapshot = await getDocs(collection(db, "products"));
const products = new Map(snapshot.docs.map(d => [d.data().name, d.data()]));
const checkout = location.pathname.includes("/pages/") ? "checkout.html" : "pages/checkout.html";

function decorate() {
    for (const card of document.querySelectorAll(".product-card:not([data-nx])")) {
        const p = products.get(card.querySelector("h2, h3")?.textContent);
        const price = card.querySelector("p");
        const addButton = card.querySelector("button");
        if (!p || !price || !addButton) continue;
        card.dataset.nx = "1";

        if (p.mrp > p.price) {
            const off = Math.round((p.mrp - p.price) / p.mrp * 100);
            price.insertAdjacentHTML("beforeend",
                ` <s style="color:#9ca3af;font-size:14px">₹${Number(p.mrp)}</s>
                  <span style="color:#16a34a;font-size:14px">${off}% off</span>`);
        }

        // khali stock = koi limit nahi, 0 = khatam
        const stock = p.stock ? Number(p.stock) : null;

        if (stock === 0) {
            addButton.textContent = "Out of Stock";
            addButton.disabled = true;
            addButton.style.cssText += "background:#9ca3af;cursor:not-allowed;";
            continue;
        }

        if (stock > 0 && stock <= 5) {
            const note = document.createElement("div");
            note.textContent = `Sirf ${stock} bache hain`;
            note.style.cssText = "color:#dc2626;font-size:14px;margin-bottom:6px;";
            price.after(note);
        }

        const buy = document.createElement("button");
        buy.textContent = "⚡ Buy Now";
        buy.style.cssText = "margin:4px;padding:12px 22px;background:#f5a623;color:#111827;border:0;font-weight:bold;";
        buy.addEventListener("click", () => {
            const cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];
            cart.push({ name: p.name, price: p.price });
            localStorage.setItem("nexoraCart", JSON.stringify(cart));
            location.href = checkout;
        });
        addButton.after(buy);
    }
}

new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
decorate();