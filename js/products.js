
import { db } from "./firebase.js";

import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";


// ===== NEXORA PRODUCT SYSTEM =====

let products = [];

let wishlist =
    JSON.parse(localStorage.getItem("nexoraWishlist")) || [];

let editId = null;

const shopBox = document.getElementById("shop-products");
const adminBox = document.getElementById("admin-products");
const wishBox = document.getElementById("wishlist-products");

const box = shopBox || adminBox || wishBox;

const form = document.getElementById("product-form");
const search = document.getElementById("search");
const filter = document.getElementById("category-filter");

const fields = [
    "price", "mrp", "stock", "image",
    "category", "description", "more", "specs"
];

if (!box) {
    throw new Error("Product container not found.");
}


// ===== PREMIUM DESIGN =====

document.head.insertAdjacentHTML("beforeend", `<style>

.product-container {
    display:grid;
    grid-template-columns:repeat(auto-fill,minmax(220px,1fr));
    gap:20px;
    max-width:1400px;
    margin:25px auto;
    padding:15px;
}

.product-card {
    position:relative;
    background:#fff;
    border:1px solid #e8edf4;
    border-radius:14px;
    padding:13px;
    overflow:hidden;
    transition:.3s;
    box-shadow:0 3px 12px rgba(0,0,0,.035);
}

.product-card:hover {
    transform:translateY(-6px);
    box-shadow:0 12px 28px rgba(0,0,0,.10);
}

.nx-product-image {
    width:100%;
    height:210px;
    object-fit:contain;
    background:#f8fafc;
    border-radius:10px;
    cursor:pointer;
    transition:.3s;
}

.product-card:hover .nx-product-image {
    transform:scale(1.035);
}

.nx-product-title {
    font-size:15px;
    font-weight:650;
    color:#172b4d;
    margin:13px 0 8px;
    cursor:pointer;
}

.nx-price {
    font-size:20px;
    font-weight:800;
    color:#172b4d;
    margin:8px 0;
}

.nx-mrp {
    color:#9ca3af;
    text-decoration:line-through;
    font-size:13px;
    margin-left:7px;
}

.nx-discount {
    display:inline-block;
    background:#e8f8ee;
    color:#15803d;
    padding:5px 9px;
    border-radius:5px;
    font-size:11px;
    font-weight:bold;
    margin-bottom:10px;
}

.nx-product-category {
    color:#64748b;
    font-size:12px;
}

.nx-product-actions {
    display:flex;
    gap:7px;
    margin-top:12px;
}

.nx-cart-btn {
    flex:1;
    background:#172b4d;
    color:white;
    border:0;
    padding:11px 7px;
    border-radius:8px;
    font-weight:600;
    cursor:pointer;
    transition:.2s;
}

.nx-cart-btn:hover {
    background:#f5a623;
    color:#172b4d;
}

.nx-wish-btn {
    width:43px;
    border:1px solid #e5e7eb;
    background:#fff;
    border-radius:8px;
    font-size:20px;
    cursor:pointer;
}

.nx-admin-btn {
    flex:1;
    padding:10px;
    border:0;
    border-radius:7px;
    cursor:pointer;
    font-weight:600;
}

.nx-edit {
    background:#eaf2ff;
    color:#2563eb;
}

.nx-delete {
    background:#feecec;
    color:#dc2626;
}

.nx-empty {
    text-align:center;
    padding:55px 15px;
    color:#64748b;
    background:#f8fafc;
    border-radius:14px;
    margin:20px auto;
    max-width:600px;
}

.nx-empty h2 {
    color:#172b4d;
}

.nx-stock {
    font-size:12px;
    margin-top:7px;
}

@media(max-width:600px) {

    .product-container {
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px;
        padding:8px;
    }

    .product-card {
        padding:9px;
    }

    .nx-product-image {
        height:135px;
    }

    .nx-product-title {
        font-size:13px;
    }

    .nx-price {
        font-size:17px;
    }

    .nx-cart-btn {
        font-size:11px;
        padding:10px 4px;
    }

}

</style>`);


// ===== BUTTON HELPER =====

function makeButton(text, action, className = "") {

    const button = document.createElement("button");

    button.textContent = text;

    button.className = className;

    button.addEventListener("click", action);

    return button;
}


// ===== WISHLIST =====

function toggleWish(name) {

    wishlist = wishlist.includes(name)
        ? wishlist.filter(n => n !== name)
        : [...wishlist, name];

    localStorage.setItem(
        "nexoraWishlist",
        JSON.stringify(wishlist)
    );

    render();
}


// ===== PRODUCT RENDER =====

function render() {

    box.textContent = "";

    let visible = 0;

    for (const p of products) {

        if (wishBox && !wishlist.includes(p.name)) continue;

        if (
            search &&
            !p.name.toLowerCase().includes(
                search.value.trim().toLowerCase()
            )
        ) continue;

        if (filter && filter.value && p.category !== filter.value)
            continue;

        visible++;

        const card = document.createElement("div");

        card.className = "product-card";

        // IMAGE

        const image = document.createElement("img");

        image.className = "nx-product-image";

        image.src = p.image
            ? "../images/" + encodeURIComponent(p.image)
            : "https://placehold.co/300x250?text=" +
              encodeURIComponent(p.name);

        image.alt = p.name;

        image.onerror = () => {
            image.src = "https://placehold.co/300x250?text=No+Image";
        };

        // TITLE

        const title = document.createElement("h3");

        title.className = "nx-product-title";

        title.textContent = p.name;

        // CATEGORY

        const category = document.createElement("p");

        category.className = "nx-product-category";

        category.textContent = p.category || "General";

        // PRICE

        const price = document.createElement("p");

        price.className = "nx-price";

        price.textContent = "₹" + p.price;

        if (Number(p.mrp) > Number(p.price)) {

            const mrp = document.createElement("span");

            mrp.className = "nx-mrp";

            mrp.textContent = "₹" + p.mrp;

            price.append(mrp);

            const discount = document.createElement("span");

            discount.className = "nx-discount";

            discount.textContent =
                Math.round(
                    (1 - Number(p.price) / Number(p.mrp)) * 100
                ) + "% OFF";

            card.append(discount);
        }

        card.append(image, category, title, price);


        // ADMIN PANEL

        if (adminBox) {

            card.append(

                makeButton("✏️ Edit", () => {

                    editId = p.id;

                    form.elements.title.value = p.name;

                    for (const f of fields) {

                        if (form.elements[f]) {

                            form.elements[f].value = p[f] ?? "";

                        }

                    }

                    form.scrollIntoView({
                        behavior:"smooth",
                        block:"center"
                    });

                }, "nx-admin-btn nx-edit"),

                makeButton("🗑️ Delete", async () => {

                    if (!confirm("Delete " + p.name + "?")) return;

                    try {

                        await deleteDoc(doc(db, "products", p.id));

                    } catch (error) {

                        console.error(error);

                        alert("Delete nahi hua.");

                    }

                }, "nx-admin-btn nx-delete")

            );

        } else {

            // PRODUCT DETAILS

            const openProduct = () => {

                location.href =
                    "product.html?name=" +
                    encodeURIComponent(p.name);

            };

            image.addEventListener("click", openProduct);

            title.addEventListener("click", openProduct);


            // STOCK

            const stock = document.createElement("p");

            stock.className = "nx-stock";

            stock.textContent =
                Number(p.stock) > 0
                    ? "✓ In Stock"
                    : "Out of Stock";

            stock.style.color =
                Number(p.stock) > 0 ? "#16a34a" : "#dc2626";

            card.append(stock);


            // ACTIONS

            const actions = document.createElement("div");

            actions.className = "nx-product-actions";

            actions.append(

                makeButton(
                    "🛒 Add to Cart",
                    () => {
                        if (Number(p.stock) <= 0) {
                            alert("Product is out of stock.");
                            return;
                        }

                        addToCart(p.name, p.price);
                    },
                    "nx-cart-btn"
                ),

                makeButton(
                    wishlist.includes(p.name) ? "❤️" : "🤍",
                    () => toggleWish(p.name),
                    "nx-wish-btn"
                )

            );

            card.append(actions);

        }

        box.append(card);

    }


    // EMPTY WISHLIST / RESULTS

    if (!visible) {

        const empty = document.createElement("div");

        empty.className = "nx-empty";

        const heading = document.createElement("h2");

        heading.textContent = wishBox
            ? "❤️ Your Wishlist is Empty"
            : "🔍 No Products Found";

        const message = document.createElement("p");

        message.textContent = wishBox
            ? "Save your favourite products here."
            : "Try another search or category.";

        empty.append(heading, message);

        box.append(empty);

    }


    // ADMIN COUNT

    if (adminBox) {

        const total = document.getElementById("total-products");

        if (total) total.textContent = products.length;

    }

}


// ===== PRODUCT FORM =====

form?.addEventListener("submit", async event => {

    event.preventDefault();

    const product = {
        name:form.elements.title.value.trim()
    };

    for (const f of fields) {

        if (form.elements[f]) {

            product[f] = form.elements[f].value.trim();

        }

    }

    product.price = Number(product.price);

    product.mrp = Number(product.mrp) || 0;

    try {

        if (editId) {

            await updateDoc(
                doc(db, "products", editId),
                product
            );

        } else {

            await addDoc(
                collection(db, "products"),
                {
                    ...product,
                    created:Date.now()
                }
            );

        }

        editId = null;

        form.reset();

        alert("Product saved successfully!");

    } catch (error) {

        console.error(error);

        alert("Save nahi hua. Admin login check karo.");

    }

});


// ===== SEARCH & FILTER =====

search?.addEventListener("input", render);

filter?.addEventListener("change", render);


// ===== FIREBASE REAL-TIME PRODUCTS =====

box.textContent = "Loading products...";

onSnapshot(
    collection(db, "products"),

    snapshot => {

        products = snapshot.docs.map(d => ({
            id:d.id,
            ...d.data()
        })).sort((a,b) =>
            (a.created || 0) - (b.created || 0)
        );

        render();

    },

    error => {

        console.error(error);

        box.textContent = "Products load nahi hue.";

    }
);
