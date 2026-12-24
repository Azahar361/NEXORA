const inPages = location.pathname.includes("/pages/");
const pages = inPages ? "" : "pages/";
const home = inPages ? "../index.html" : "index.html";

document.head.insertAdjacentHTML("beforeend", `<style>
    .nx-bar { display:flex; align-items:center; gap:20px; flex-wrap:wrap; width:100%; max-width:1200px; margin:auto; }
    .nx-logo { color:#fff; font-size:26px; font-weight:bold; letter-spacing:2px; text-decoration:none; }
    .nx-search { flex:1; display:flex; min-width:220px; }
    .nx-search input { flex:1; min-width:0; border:0; border-radius:6px 0 0 6px; padding:11px 14px; }
    .nx-search button { border:0; background:#f5a623; padding:0 18px; border-radius:0 6px 6px 0; cursor:pointer; }
    .nx-links { display:flex; gap:18px; flex-wrap:wrap; }
    .nx-links a { color:#fff; text-decoration:none; margin:0; }
    #nx-count { background:#f5a623; color:#111827; border-radius:10px; padding:1px 7px; font-size:13px; }
    @media (max-width:600px) { .nx-bar { justify-content:center; gap:10px; } .nx-search { flex-basis:100%; } }
</style>`);

document.querySelector("header").innerHTML = `
    <div class="nx-bar">
        <a class="nx-logo" href="${home}">NEXORA</a>
        <form class="nx-search" action="${pages}shop.html">
            <input name="q" placeholder="Search for products...">
            <button>🔍</button>
        </form>
        <nav class="nx-links">
            <a href="${pages}login.html">👤 Login</a>
            <a href="${pages}wishlist.html">❤️ Wishlist</a>
            <a href="${pages}orders.html">📦 Orders</a>
            <a href="${pages}cart.html">🛒 Cart <span id="nx-count">0</span></a>
        </nav>
    </div>`;

// header ka search Shop page par lagao
const q = new URLSearchParams(location.search).get("q") || "";
document.querySelector(".nx-search input").value = q;
const shopSearch = document.getElementById("search");
if (shopSearch) shopSearch.value = q;

function updateCount() {
    const cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];
    document.getElementById("nx-count").textContent = cart.length;
}
updateCount();
setInterval(updateCount, 500);

// ===== Level 1: grid, toast, mobile bar =====
document.head.insertAdjacentHTML("beforeend", `<style>
    .product-container { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:16px; max-width:1200px; margin:auto; }
    .product-container .product-card { width:auto; max-width:none; margin:0; padding:12px; }
    .product-container .product-card img { width:100%; height:200px; object-fit:contain; }
    .product-container .product-card h3 { font-size:16px; margin:8px 0; }
    .product-container .product-card button { padding:9px 14px; margin:3px; font-size:14px; }
    .nx-toast { position:fixed; left:50%; bottom:80px; transform:translateX(-50%); background:#111827; color:#fff; padding:12px 20px; border-radius:8px; z-index:100; text-align:center; }
    .nx-bottom { display:none; }
    @media (max-width:600px) {
        .products { padding:20px 8px; }
        .product-container { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
        .product-container .product-card { width:auto; max-width:none; padding:8px; }
        .product-container .product-card img { height:130px; }
        .product-container .product-card h3 { font-size:14px; }
        .nx-links { display:none; }
        body { padding-bottom:65px; }
        .nx-bottom { display:flex; position:fixed; left:0; right:0; bottom:0; z-index:50; background:#fff; box-shadow:0 -2px 10px rgba(0,0,0,.12); }
        .nx-bottom a { flex:1; text-align:center; padding:10px 0; color:#111827; text-decoration:none; font-size:12px; }
    }
</style>`);

document.body.insertAdjacentHTML("beforeend", `
    <nav class="nx-bottom">
        <a href="${home}">🏠<br>Home</a>
        <a href="${pages}wishlist.html">❤️<br>Wishlist</a>
        <a href="${pages}cart.html">🛒<br>Cart</a>
        <a href="${pages}orders.html">📦<br>Orders</a>
        <a href="${pages}login.html">👤<br>Account</a>
    </nav>`);

// "added to cart" popup ki jagah toast
const normalAlert = window.alert.bind(window);
window.alert = message => {
    if (!String(message).includes("added to cart")) return normalAlert(message);
    const toast = document.createElement("div");
    toast.className = "nx-toast";
    toast.textContent = "✅ " + message;
    document.body.append(toast);
    setTimeout(() => toast.remove(), 2000);
};