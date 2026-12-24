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