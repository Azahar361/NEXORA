const inPages = location.pathname.includes("/pages/");
const pages = inPages ? "" : "pages/";
const home = inPages ? "../index.html" : "index.html";

// ===== HEADER STYLES =====

document.head.insertAdjacentHTML("beforeend", `<style>

header {
    background:linear-gradient(120deg,#101827,#172b4d) !important;
    padding:17px 25px !important;
    position:sticky;
    top:0;
    z-index:100;
    box-shadow:0 4px 18px rgba(0,0,0,.16);
}

.nx-bar {
    display:flex;
    align-items:center;
    gap:28px;
    width:100%;
    max-width:1400px;
    margin:auto;
}

/* LOGO */

.nx-logo {
    color:#fff;
    font-size:29px;
    font-weight:900;
    letter-spacing:2px;
    text-decoration:none;
    white-space:nowrap;
}

.nx-logo span {
    color:#f5a623;
}

/* SEARCH */

.nx-search {
    flex:1;
    display:flex;
    min-width:180px;
    height:45px;
    background:#fff;
    border-radius:9px;
    overflow:hidden;
}

.nx-search input {
    flex:1;
    min-width:0;
    border:0;
    outline:none;
    padding:0 16px;
    font-size:14px;
}

.nx-search button {
    border:0;
    background:#f5a623;
    padding:0 20px;
    font-size:18px;
    cursor:pointer;
}

/* NAVIGATION */

.nx-links {
    display:flex;
    align-items:center;
    gap:23px;
}

.nx-links > a {
    color:#fff;
    text-decoration:none;
    font-size:14px;
    font-weight:600;
    white-space:nowrap;
}

.nx-links > a:hover {
    color:#f5a623;
}

#nx-count {
    background:#f5a623;
    color:#111827;
    border-radius:50px;
    padding:3px 8px;
    font-size:12px;
}

/* ACCOUNT DROPDOWN */

.nx-account {
    position:relative;
}

.nx-account-btn {
    color:white;
    background:transparent;
    border:none;
    font-size:14px;
    font-weight:700;
    cursor:pointer;
    padding:12px 5px;
}

.nx-account-btn:hover {
    color:#f5a623;
}

.nx-account-menu {
    display:none;
    position:absolute;
    top:calc(100% + 12px);
    right:0;
    width:320px;
    max-height:75vh;
    overflow-y:auto;
    background:#fff;
    color:#333;
    border-radius:13px;
    box-shadow:0 8px 30px rgba(0,0,0,.18);
    padding:12px 0;
    z-index:9999;
}

.nx-account.open .nx-account-menu {
    display:block;
}

.nx-account-top {
    display:flex;
    justify-content:space-between;
    align-items:center;
    padding:12px 22px 16px;
    border-bottom:1px solid #eee;
}

.nx-account-top a {
    color:#1769d2;
    font-weight:700;
    text-decoration:none;
}

.nx-account-menu > a {
    display:block;
    padding:13px 23px;
    color:#444;
    text-decoration:none;
    font-size:15px;
}

.nx-account-menu > a:hover {
    background:#f3f6fa;
    color:#f5a623;
}

/* PRODUCT GRID */

.product-container {
    display:grid;
    grid-template-columns:repeat(auto-fill,minmax(220px,1fr));
    gap:20px;
    max-width:1400px;
    margin:auto;
    padding:20px;
}

.product-container .product-card {
    width:auto;
    max-width:none;
    margin:0;
    padding:14px;
    background:#fff;
    border:1px solid #e8eaf0;
    border-radius:13px;
    transition:.3s;
    overflow:hidden;
}

.product-container .product-card:hover {
    transform:translateY(-6px);
    box-shadow:0 12px 28px rgba(0,0,0,.09);
}

.product-container .product-card img {
    width:100%;
    height:200px;
    object-fit:contain;
}

/* TOAST */

.nx-toast {
    position:fixed;
    left:50%;
    bottom:90px;
    transform:translateX(-50%);
    background:#172b4d;
    color:#fff;
    padding:14px 24px;
    border-radius:10px;
    z-index:9999;
}

/* GLOBAL BACK BUTTON */

.nx-back-btn {
    position:fixed;
    top:115px;
    bottom:auto;
    left:20px;
    z-index:998;
    background:#172b4d;
    color:#fff;
    border:1px solid #f5a623;
    border-radius:30px;
    padding:12px 20px;
    font-size:14px;
    font-weight:700;
    cursor:pointer;
    box-shadow:0 4px 15px rgba(0,0,0,.18);
    transition:.3s;
}

.nx-back-btn:hover {
    background:#f5a623;
    color:#172b4d;
    transform:translateY(-3px);
}

/* MOBILE NAVIGATION */

.nx-bottom {
    display:none;
}

/* TABLET */

@media(max-width:900px) {
    .nx-bar {
        gap:15px;
    }

    .nx-links {
        gap:12px;
    }

    .nx-links > a {
        font-size:12px;
    }

    .nx-logo {
        font-size:24px;
    }
}

/* MOBILE */

@media(max-width:600px) {

    header {
        padding:12px !important;
    }

    .nx-bar {
        display:grid;
        grid-template-columns:1fr;
        gap:12px;
    }

    .nx-logo {
        text-align:center;
        font-size:26px;
    }

    .nx-search {
        width:100%;
        height:43px;
    }

    .nx-links {
        display:none;
    }

    .nx-account-menu {
        position:fixed;
        top:75px;
        right:10px;
        width:min(340px,calc(100vw - 20px));
    }

    .product-container {
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px;
        padding:8px;
    }

    .product-container .product-card {
        padding:9px;
    }

    .product-container .product-card img {
        height:135px;
    }

    body {
        padding-bottom:75px;
    }

    .nx-bottom {
        display:flex;
        position:fixed;
        left:0;
        right:0;
        bottom:0;
        z-index:999;
        background:#fff;
        padding:8px 3px;
        box-shadow:0 -3px 18px rgba(0,0,0,.10);
        border-top:1px solid #eee;
    }

    .nx-bottom a {
        flex:1;
        text-align:center;
        padding:6px 0;
        color:#526078;
        text-decoration:none;
        font-size:11px;
        font-weight:600;
    }

    .nx-bottom .nx-nav-icon {
        display:block;
        font-size:21px;
        margin-bottom:4px;
    }

    /* MOBILE BACK BUTTON */

    .nx-back-btn {
        top:115px;
        bottom:auto;
        left:12px;
        padding:10px 16px;
        font-size:12px;
    }
}

/* page ki form CSS se search box ko bachao */
header form.nx-search { flex-direction:row !important; flex-wrap:nowrap !important; align-items:stretch;
    height:45px !important; margin:0 !important; padding:0 !important; max-width:none !important; gap:0 !important; }
header form.nx-search input { width:auto !important; height:100%; margin:0 !important; border:0 !important; border-radius:0 !important; }
header form.nx-search button { width:auto !important; height:100%; margin:0 !important; padding:0 20px !important;
    background:#f5a623 !important; border:0 !important; border-radius:0 !important; }

/* Back button neeche */
.nx-back-btn { top:auto; bottom:20px; }
@media(max-width:600px) { .nx-back-btn { top:auto; bottom:90px; } }

</style>`);


// ===== HEADER HTML =====

const header = document.querySelector("header");

if(header) {
    header.innerHTML = `
        <div class="nx-bar">

            <a class="nx-logo" href="${home}">
                NEX<span>ORA</span>
            </a>

            <form class="nx-search" action="${pages}shop.html">
                <input name="q"
                    placeholder="Search products, brands & more...">
                <button type="submit">🔍</button>
            </form>

            <nav class="nx-links">

                <div class="nx-account">

                    <button type="button"
                        class="nx-account-btn"
                        id="nx-account-btn">
                        👤 Login ▾
                    </button>

                    <div class="nx-account-menu">

                        <div class="nx-account-top">
                            <span>New customer?</span>
                            <a href="${pages}login.html">Sign Up</a>
                        </div>

                        <a href="${pages}login.html">👤 My Profile</a>
                        <a href="${pages}orders.html">📦 Orders</a>
                        <a href="${pages}wishlist.html">♡ Wishlist</a>
                        <a href="#">🏪 Become a Seller</a>
                        <a href="#">🎁 Rewards</a>
                        <a href="#">🎫 Gift Cards</a>
                        <a href="#">🔔 Notifications</a>
                        <a href="#">🎧 Customer Care</a>

                    </div>
                </div>

                <a href="${pages}wishlist.html">♡ Wishlist</a>
                <a href="${pages}orders.html">📦 Orders</a>
                <a href="${pages}cart.html">
                    🛒 Cart <span id="nx-count">0</span>
                </a>

            </nav>
        </div>
    `;
}


// ===== BACK BUTTON =====

// sirf /pages/ wale pages par, home par nahi
if(inPages && !document.getElementById("nx-back-btn")) {

    document.body.insertAdjacentHTML("beforeend", `
        <button type="button"
            class="nx-back-btn"
            id="nx-back-btn">
            ← Back
        </button>
    `);

    document.getElementById("nx-back-btn").addEventListener("click", () => {
        if(document.referrer.startsWith(location.origin) && history.length > 1) {
            history.back();
        } else {
            location.href = home;
        }
    });

}


// ===== ACCOUNT DROPDOWN =====

const account = document.querySelector(".nx-account");
const accountBtn = document.getElementById("nx-account-btn");

if(account && accountBtn) {

    accountBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        account.classList.toggle("open");
    });

    document.addEventListener("click", (e) => {
        if(!account.contains(e.target)) {
            account.classList.remove("open");
        }
    });

}


// ===== SEARCH =====

const searchInput = document.querySelector(".nx-search input");

if(searchInput) {
    searchInput.value =
        new URLSearchParams(location.search).get("q") || "";
}


// ===== CART COUNT =====

function updateCount() {

    const cart = JSON.parse(
        localStorage.getItem("nexoraCart")
    ) || [];

    const count = document.getElementById("nx-count");

    if(count) {
        count.textContent = cart.length;
    }

}

updateCount();
setInterval(updateCount,1000);


// ===== MOBILE BOTTOM NAVIGATION =====

if(!document.querySelector(".nx-bottom")) {

    document.body.insertAdjacentHTML("beforeend", `
        <nav class="nx-bottom">

            <a href="${home}">
                <span class="nx-nav-icon">🏠</span>
                Home
            </a>

            <a href="${pages}shop.html">
                <span class="nx-nav-icon">🔍</span>
                Explore
            </a>

            <a href="${pages}wishlist.html">
                <span class="nx-nav-icon">❤️</span>
                Wishlist
            </a>

            <a href="${pages}cart.html">
                <span class="nx-nav-icon">🛒</span>
                Cart
            </a>

            <a href="${pages}login.html">
                <span class="nx-nav-icon">👤</span>
                Account
            </a>

        </nav>
    `);

}


// ===== CART TOAST =====

const normalAlert = window.alert.bind(window);

window.alert = (message) => {

    if(!String(message).toLowerCase().includes("added to cart")) {
        return normalAlert(message);
    }

    const toast = document.createElement("div");

    toast.className = "nx-toast";
    toast.textContent = "✓ " + message;

    document.body.appendChild(toast);

    setTimeout(() => toast.remove(),2500);

};


// ===== SHOP CATEGORIES =====

const catBox = document.getElementById("category-filter");

if(catBox) {

    for(const name of [
        "Smartphones",
        "Gaming",
        "Sports & Fitness",
        "Kitchen",
        "Books",
        "Jewellery"
    ]) {
        if(![...catBox.options].some(option => option.value === name)) {
            catBox.add(new Option(name));
        }
    }

    catBox.value =
        new URLSearchParams(location.search).get("cat") || "";

}