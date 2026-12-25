import { db } from "./firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const snapshot = await getDocs(collection(db, "products"));
const products = new Map(snapshot.docs.map(d => [d.data().name, d.data()]));
const checkout = location.pathname.includes("/pages/") ? "checkout.html" : "pages/checkout.html";

function decorate() {
    for (const card of document.querySelectorAll(".product-card:not([data-nx])")) {
        const p = products.get(card.querySelector("h2, h3")?.textContent);
        // shop page par price .nx-price mein hai
        const shopPrice = card.querySelector(".nx-price");
        const price = shopPrice || card.querySelector("p");
        const addButton = card.querySelector(".nx-cart-btn") || card.querySelector("button");
        if (!p || !price || !addButton) continue;
        card.dataset.nx = "1";

        // shop page par MRP pehle se dikhta hai, dobara mat jodo
        if (p.mrp > p.price && !shopPrice) {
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
        // shop page par buttons ki row ke neeche
        const row = addButton.closest(".nx-product-actions");
        if (row) {
            buy.style.cssText += "width:100%;margin:8px 0 0;border-radius:8px;";
            row.after(buy);
        } else {
            addButton.after(buy);
        }
    }
}

new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
decorate();

// ===== Card rating, badge, heart =====
const reviewDocs = await getDocs(collection(db, "reviews"));
const ids = new Map(snapshot.docs.map(d => [d.data().name, d.id]));
const ratings = {};
for (const d of reviewDocs.docs) {
    const { productId, rating } = d.data();
    (ratings[productId] ||= []).push(rating);
}

document.head.insertAdjacentHTML("beforeend", `<style>
    .product-container .product-card { position:relative; }
    .nx-badge { position:absolute; top:8px; left:8px; background:#16a34a; color:#fff; font-size:12px; padding:3px 8px; border-radius:5px; }
    .product-container .product-card button.nx-heart { position:absolute; top:6px; right:6px; margin:0; padding:6px 8px; background:#fff; border-radius:50%; box-shadow:0 2px 8px rgba(0,0,0,.15); }
    .nx-rating { display:inline-block; background:#16a34a; color:#fff; font-size:12px; padding:2px 8px; border-radius:5px; margin-bottom:6px; }
</style>`);

function polish() {
    for (const card of document.querySelectorAll(".product-container .product-card:not([data-nx2])")) {
        const title = card.querySelector("h3");
        const p = products.get(title?.textContent);
        if (!p) continue;
        card.dataset.nx2 = "1";

        // shop page par discount badge pehle se hai
        if (p.mrp > p.price && !card.querySelector(".nx-discount")) {
            const badge = document.createElement("span");
            badge.className = "nx-badge";
            badge.textContent = Math.round((p.mrp - p.price) / p.mrp * 100) + "% OFF";
            card.append(badge);
        }

        const list = ratings[ids.get(p.name)];
        if (list) {
            const rating = document.createElement("div");
            rating.innerHTML = `<span class="nx-rating">${(list.reduce((a, b) => a + b, 0) / list.length).toFixed(1)} ★</span> <small>(${list.length})</small>`;
            title.after(rating);
        }

        // shop page ka heart button row mein hi rehne do
        const heart = [...card.querySelectorAll("button")]
            .find(b => ["❤️", "🤍"].includes(b.textContent) && !b.classList.contains("nx-wish-btn"));
        heart?.classList.add("nx-heart");
    }
}

new MutationObserver(polish).observe(document.body, { childList: true, subtree: true });
polish();

// ===== Home sections =====
if (location.pathname.endsWith("product.html")) {
    const viewed = new URLSearchParams(location.search).get("name");
    const old = JSON.parse(localStorage.getItem("nexoraViewed")) || [];
    localStorage.setItem("nexoraViewed",
        JSON.stringify([viewed, ...old.filter(n => n !== viewed)].slice(0, 4)));
}

function addSection(heading, items) {
    const about = document.getElementById("about");
    if (!about || !items.length) return;

    const section = document.createElement("section");
    section.className = "products";
    section.innerHTML = `<h2>${heading}</h2><div class="product-container"></div>`;

    for (const p of items) {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = p.image ? "images/" + encodeURIComponent(p.image) : "https://placehold.co/300x250";
        image.alt = p.name;
        const title = document.createElement("h3");
        title.textContent = p.name;
        for (const element of [image, title]) {
            element.style.cursor = "pointer";
            element.addEventListener("click", () =>
                location.href = "pages/product.html?name=" + encodeURIComponent(p.name));
        }

        const price = document.createElement("p");
        price.textContent = "₹" + p.price;
        const button = document.createElement("button");
        button.textContent = "Add to Cart";
        button.style.cssText = "background:#111827;color:#fff;border:0;";
        button.addEventListener("click", () => addToCart(p.name, p.price));

        card.append(image, title, price, button);
        section.lastElementChild.append(card);
    }
    about.before(section);
}

const all = [...products.values()];
const discount = p => p.mrp > p.price ? (p.mrp - p.price) / p.mrp : 0;
const stars = p => {
    const list = ratings[ids.get(p.name)];
    return list ? list.reduce((a, b) => a + b, 0) / list.length : 0;
};

addSection("🔥 Top Deals", all.filter(discount).sort((a, b) => discount(b) - discount(a)).slice(0, 4));
addSection("⭐ Top Rated", all.filter(p => stars(p) >= 4).sort((a, b) => stars(b) - stars(a)).slice(0, 4));
addSection("🕘 Recently Viewed",
    (JSON.parse(localStorage.getItem("nexoraViewed")) || []).map(n => products.get(n)).filter(Boolean));

// computer par cards beech mein
document.head.insertAdjacentHTML("beforeend", `<style>
    @media (min-width:601px) {
        .product-container { grid-template-columns:repeat(auto-fit,260px); justify-content:center; }
    }
</style>`);

// ===== Home cards par wishlist heart =====
function addHearts() {
    for (const card of document.querySelectorAll(".product-container .product-card")) {
        const name = card.querySelector("h3")?.textContent;
        const has = [...card.querySelectorAll("button")].some(b => ["❤️", "🤍"].includes(b.textContent));
        if (!name || has) continue;

        const read = () => JSON.parse(localStorage.getItem("nexoraWishlist")) || [];
        const heart = document.createElement("button");
        heart.className = "nx-heart";
        heart.textContent = read().includes(name) ? "❤️" : "🤍";
        heart.addEventListener("click", () => {
            const list = read();
            const saved = list.includes(name);
            localStorage.setItem("nexoraWishlist",
                JSON.stringify(saved ? list.filter(n => n !== name) : [...list, name]));
            heart.textContent = saved ? "🤍" : "❤️";
        });
        card.append(heart);
    }
}

new MutationObserver(addHearts).observe(document.body, { childList: true, subtree: true });
addHearts();

// ===== Shop card design =====
document.head.insertAdjacentHTML("beforeend", `<style>
    .product-card p.nx-product-category { font-size:12px !important; font-weight:600; color:#6b7280 !important; margin:10px 0 0; }
    .product-card .nx-product-title { margin:4px 0; }
    .product-card p.nx-stock { font-size:13px !important; margin:4px 0; }
    .product-card .nx-product-actions button.nx-wish-btn { flex:none; width:48px; padding:0; margin:0;
        background:#fff !important; border:1px solid #e5e7eb !important; }
</style>`);

// ===== Cards ek line mein =====
document.head.insertAdjacentHTML("beforeend", `<style>
    .product-container .product-card { display:flex; flex-direction:column; }
    .product-card .nx-discount { position:absolute; top:10px; left:10px; z-index:2; margin:0; }
    .product-card .nx-product-actions { margin-top:auto; }
</style>`);

// ===== Buttons ek line mein =====
document.head.insertAdjacentHTML("beforeend", `<style>
    .product-container .product-card:not(:has(.nx-product-actions)) > button:first-of-type {
        margin-top:auto !important;
    }
</style>`);