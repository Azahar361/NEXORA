const inPages = location.pathname.includes("/pages/");
const pages = inPages ? "" : "pages/";
const home = inPages ? "../index.html" : "index.html";

document.head.insertAdjacentHTML("beforeend", `<style>
header { background:linear-gradient(120deg,#101827,#172b4d) !important; padding:17px 25px !important; position:sticky; top:0; z-index:100; box-shadow:0 4px 18px rgba(0,0,0,.16); }
.nx-bar { display:flex; align-items:center; gap:28px; width:100%; max-width:1400px; margin:auto; }
.nx-logo { color:#fff; font-size:29px; font-weight:900; letter-spacing:2px; text-decoration:none; white-space:nowrap; }
.nx-logo span { color:#f5a623; }
header form.nx-search { flex:1; display:flex; flex-direction:row !important; flex-wrap:nowrap !important; align-items:stretch; min-width:180px; height:45px !important; margin:0 !important; padding:0 !important; max-width:none !important; gap:0 !important; background:#fff; border-radius:9px; overflow:hidden; }
header form.nx-search input { flex:1; min-width:0; width:auto !important; height:100%; margin:0 !important; border:0 !important; border-radius:0 !important; outline:none; padding:0 16px; font-size:14px; }
header form.nx-search button { width:auto !important; height:100%; margin:0 !important; padding:0 20px !important; background:#f5a623 !important; border:0 !important; border-radius:0 !important; font-size:18px; cursor:pointer; }
.nx-links { display:flex; align-items:center; gap:23px; }
.nx-links > a { color:#fff; text-decoration:none; font-size:14px; font-weight:600; white-space:nowrap; }
.nx-links > a:hover, .nx-account-btn:hover { color:#f5a623; }
#nx-count { background:#f5a623; color:#111827; border-radius:50px; padding:3px 8px; font-size:12px; }
.nx-account { position:relative; }
.nx-account-btn { color:#fff; background:transparent; border:none; font-size:14px; font-weight:700; cursor:pointer; padding:12px 5px; }
.nx-account-menu { display:none; position:absolute; top:calc(100% + 12px); right:0; width:280px; max-height:75vh; overflow-y:auto; background:#fff; color:#333; border-radius:13px; box-shadow:0 8px 30px rgba(0,0,0,.18); padding:12px 0; z-index:9999; }
.nx-account.open .nx-account-menu { display:block; }
.nx-account-top { display:flex; justify-content:space-between; padding:12px 22px 16px; border-bottom:1px solid #eee; }
.nx-account-top a { color:#1769d2; font-weight:700; text-decoration:none; }
.nx-account-menu > a { display:block; padding:13px 23px; color:#444; text-decoration:none; font-size:15px; }
.nx-account-menu > a:hover { background:#f3f6fa; color:#f5a623; }
.product-container { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:20px; max-width:1400px; margin:auto; padding:20px; }
.product-container .product-card { width:auto; max-width:none; margin:0; padding:14px; background:#fff; border:1px solid #e8eaf0; border-radius:13px; transition:.3s; overflow:hidden; }
.product-container .product-card:hover { transform:translateY(-6px); box-shadow:0 12px 28px rgba(0,0,0,.09); }
.product-container .product-card img { width:100%; height:200px; object-fit:contain; }
.nx-toast { position:fixed; left:50%; bottom:90px; transform:translateX(-50%); background:#172b4d; color:#fff; padding:14px 24px; border-radius:10px; z-index:9999; }
.nx-back-btn { position:fixed; bottom:20px; left:20px; z-index:998; background:#172b4d; color:#fff; border:1px solid #f5a623; border-radius:30px; padding:12px 20px; font-size:14px; font-weight:700; cursor:pointer; box-shadow:0 4px 15px rgba(0,0,0,.18); }
.nx-back-btn:hover { background:#f5a623; color:#172b4d; }
.nx-bottom { display:none; }
@media(max-width:900px) {
    .nx-bar { gap:15px; }
    .nx-links { gap:12px; }
    .nx-links > a { font-size:12px; }
    .nx-logo { font-size:24px; }
}
@media(max-width:600px) {
    header { padding:12px !important; }
    .nx-bar { display:grid; grid-template-columns:1fr; gap:12px; }
    .nx-logo { text-align:center; font-size:26px; }
    header form.nx-search { width:100%; height:43px !important; }
    .nx-links { display:none; }
    .product-container { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; padding:8px; }
    .product-container .product-card { padding:9px; }
    .product-container .product-card img { height:135px; }
    body { padding-bottom:75px; }
    .nx-bottom { display:flex; position:fixed; left:0; right:0; bottom:0; z-index:999; background:#fff; padding:8px 3px; box-shadow:0 -3px 18px rgba(0,0,0,.10); }
    .nx-bottom a { flex:1; text-align:center; padding:6px 0; color:#526078; text-decoration:none; font-size:11px; font-weight:600; }
    .nx-bottom .nx-nav-icon { display:block; font-size:21px; margin-bottom:4px; }
    .nx-back-btn { bottom:90px; left:12px; padding:10px 16px; font-size:12px; }
}
</style>`);

// ===== Header =====
const header = document.querySelector("header");
header.innerHTML = `
    <div class="nx-bar">
        <a class="nx-logo" href="${home}">NEX<span>ORA</span></a>
        <form class="nx-search" action="${pages}shop.html">
            <input name="q" placeholder="Search products, brands & more..." list="nx-suggest" autocomplete="off">
            <datalist id="nx-suggest"></datalist>
            <button type="submit">🔍</button>
        </form>
        <nav class="nx-links">
            <div class="nx-account">
                <button type="button" class="nx-account-btn">👤 Login ▾</button>
                <div class="nx-account-menu">
                    <div class="nx-account-top"><span>New customer?</span><a href="${pages}login.html">Sign Up</a></div>
                    <a href="${pages}login.html">👤 My Profile</a>
                    <a href="${pages}orders.html">📦 Orders</a>
                    <a href="${pages}wishlist.html">♡ Wishlist</a>
                    <a href="${pages}contact.html">🎧 Customer Care</a>
                </div>
            </div>
            <a href="${pages}wishlist.html">♡ Wishlist</a>
            <a href="${pages}orders.html">📦 Orders</a>
            <a href="${pages}cart.html">🛒 Cart <span id="nx-count">0</span></a>
        </nav>
    </div>`;

const account = document.querySelector(".nx-account");
account.querySelector(".nx-account-btn").addEventListener("click", () => account.classList.toggle("open"));
document.addEventListener("click", event => {
    if (!account.contains(event.target)) account.classList.remove("open");
});

// ===== Back button =====
if (inPages) {
    const back = document.createElement("button");
    back.type = "button";
    back.className = "nx-back-btn";
    back.textContent = "← Back";
    back.addEventListener("click", () => {
        if (document.referrer.startsWith(location.origin) && history.length > 1) history.back();
        else location.href = home;
    });
    document.body.append(back);
}

// ===== Mobile bottom bar =====
document.body.insertAdjacentHTML("beforeend", `
    <nav class="nx-bottom">
        <a href="${home}"><span class="nx-nav-icon">🏠</span>Home</a>
        <a href="${pages}shop.html"><span class="nx-nav-icon">🔍</span>Explore</a>
        <a href="${pages}wishlist.html"><span class="nx-nav-icon">❤️</span>Wishlist</a>
        <a href="${pages}cart.html"><span class="nx-nav-icon">🛒</span>Cart</a>
        <a href="${pages}login.html"><span class="nx-nav-icon">👤</span>Account</a>
    </nav>`);

// ===== Search aur suggestions =====
const searchInput = document.querySelector(".nx-search input");
searchInput.value = new URLSearchParams(location.search).get("q") || "";

searchInput.addEventListener("focus", async () => {
    try {
        const { db } = await import("./firebase.js");
        const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js");
        const snapshot = await getDocs(collection(db, "products"));
        for (const d of snapshot.docs) {
            document.getElementById("nx-suggest").append(new Option(d.data().name));
        }
    } catch (error) {
        console.error(error);
    }
}, { once: true });

searchInput.addEventListener("input", event => {
    if (event.inputType === "insertReplacementText" || !event.inputType) searchInput.form.requestSubmit();
});

// ===== Cart count =====
function updateCount() {
    const cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];
    document.getElementById("nx-count").textContent = cart.length;
}
updateCount();
setInterval(updateCount, 1000);

// ===== Cart toast =====
const normalAlert = window.alert.bind(window);
window.alert = message => {
    if (!String(message).toLowerCase().includes("added to cart")) return normalAlert(message);
    const toast = document.createElement("div");
    toast.className = "nx-toast";
    toast.textContent = "✓ " + message;
    document.body.append(toast);
    setTimeout(() => toast.remove(), 2500);
};

// ===== Shop categories =====
const catBox = document.getElementById("category-filter");
if (catBox) {
    for (const name of ["Smartphones", "Gaming", "Sports & Fitness", "Kitchen", "Books", "Jewellery"]) {
        if (![...catBox.options].some(option => option.value === name)) catBox.add(new Option(name));
    }
    catBox.value = new URLSearchParams(location.search).get("cat") || "";
}

// ===== Premium look: step 1 =====
document.head.insertAdjacentHTML("beforeend", `
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
    body, input, select, textarea, button { font-family:'Inter', Arial, sans-serif !important; }
    html { scroll-behavior:smooth; }
    body { -webkit-font-smoothing:antialiased; }
    h1, h2, h3 { letter-spacing:-0.4px; }

    button, .btn { border-radius:10px !important; font-weight:600; transition:transform .2s, box-shadow .2s; }
    button:not(:disabled):hover, .btn:hover { transform:translateY(-2px); box-shadow:0 8px 18px rgba(17,24,39,.18); }
    input:focus, select:focus, textarea:focus { outline:3px solid rgba(245,166,35,.35) !important; }

    .product-container .product-card { border:1px solid #eef0f5 !important; border-radius:18px !important;
        box-shadow:0 2px 10px rgba(17,24,39,.05); animation:nx-in .5s ease backwards; }
    .product-container .product-card:hover { box-shadow:0 18px 40px rgba(17,24,39,.12) !important; }
    .product-container .product-card img { transition:transform .35s; }
    .product-container .product-card:hover img { transform:scale(1.07); }
    .product-container .product-card h3 { font-weight:600; }

    .nx-slider { border-radius:20px !important; box-shadow:0 14px 34px rgba(17,24,39,.18); }
    .nx-slide h2 { font-size:clamp(24px, 5vw, 46px) !important; font-weight:800; }
    .nx-cat { transition:transform .2s; }
    .nx-cat:hover { transform:translateY(-4px); color:#f5a623 !important; }

    @keyframes nx-in { from { opacity:0; translate:0 18px; } to { opacity:1; translate:0 0; } }
    @media (prefers-reduced-motion:reduce) {
        * { animation:none !important; transition:none !important; scroll-behavior:auto !important; }
    }
</style>`);

// ===== Premium look: step 2 (icons) =====
document.head.insertAdjacentHTML("beforeend", `<style>
    .lucide { width:18px; height:18px; vertical-align:-4px; margin-right:6px; }
    .nx-cat span .lucide { width:26px; height:26px; margin:0; }
    .nx-cat span { display:flex !important; align-items:center; justify-content:center; width:56px; height:56px;
        margin:0 auto 6px; border-radius:50%; background:#fff6e5; color:#b45309; }
    .nx-nav-icon .lucide, header form.nx-search .lucide { width:22px; height:22px; margin:0; }
</style>`);

const iconScript = document.createElement("script");
iconScript.src = "https://cdn.jsdelivr.net/npm/lucide@0.460.0/dist/umd/lucide.min.js";
iconScript.onload = () => {
    const icon = name => `<i data-lucide="${name}"></i>`;

    // text ke aage wala emoji hatao aur icon lagao
    function setIcon(element, name) {
        const text = [...element.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
        if (!text) return;
        text.textContent = text.textContent.replace(/^[^A-Za-z]+/, "");
        element.insertAdjacentHTML("afterbegin", icon(name));
    }

    const byLabel = { Login: "user", "My Profile": "user", Wishlist: "heart", Orders: "package",
        Cart: "shopping-cart", "Customer Care": "headphones" };
    for (const element of document.querySelectorAll(".nx-account-btn, .nx-links > a, .nx-account-menu > a")) {
        const label = Object.keys(byLabel).find(key => element.textContent.includes(key));
        if (label) setIcon(element, byLabel[label]);
    }

    const search = document.querySelector("header form.nx-search button");
    if (search) search.innerHTML = icon("search");

    const bottom = { Home: "house", Explore: "search", Wishlist: "heart", Cart: "shopping-cart", Account: "user" };
    for (const link of document.querySelectorAll(".nx-bottom a")) {
        const name = bottom[link.lastChild.textContent.trim()];
        if (name) link.querySelector(".nx-nav-icon").innerHTML = icon(name);
    }

    const categories = { All: "layout-grid", "Fashion & Clothing": "shirt", Electronics: "laptop",
        Smartphones: "smartphone", Gaming: "gamepad-2", Footwear: "footprints", Accessories: "watch",
        "Home & Lifestyle": "lamp", Kitchen: "cooking-pot", Beauty: "sparkles", Jewellery: "gem",
        "Sports & Fitness": "dumbbell", Books: "book-open" };
    for (const link of document.querySelectorAll(".nx-cat")) {
        const name = categories[link.lastChild.textContent.trim()];
        if (name) link.querySelector("span").innerHTML = icon(name);
    }

    lucide.createIcons();
};
document.head.append(iconScript);