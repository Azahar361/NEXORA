import { db } from "./firebase.js";
import { collection, doc, addDoc, updateDoc, deleteDoc, onSnapshot }
    from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

let products = [];
let wishlist = JSON.parse(localStorage.getItem("nexoraWishlist")) || [];
let editId = null;

const shopBox = document.getElementById("shop-products");
const adminBox = document.getElementById("admin-products");
const wishBox = document.getElementById("wishlist-products");
const box = shopBox || adminBox || wishBox;
const form = document.getElementById("product-form");
const search = document.getElementById("search");
const filter = document.getElementById("category-filter");
const fields = ["price", "mrp", "stock", "image", "category", "description", "more", "specs"];

function makeButton(text, action) {
    const button = document.createElement("button");
    button.textContent = text;
    button.style.margin = "4px";
    button.addEventListener("click", action);
    return button;
}

function toggleWish(name) {
    wishlist = wishlist.includes(name) ? wishlist.filter(n => n !== name) : [...wishlist, name];
    localStorage.setItem("nexoraWishlist", JSON.stringify(wishlist));
    render();
}

function render() {
    box.textContent = "";

    for (const p of products) {
        if (wishBox && !wishlist.includes(p.name)) continue;
        if (search && !p.name.toLowerCase().includes(search.value.trim().toLowerCase())) continue;
        if (filter && filter.value && p.category !== filter.value) continue;

        const card = document.createElement("div");
        card.className = "product-card";
        const image = document.createElement("img");
        image.src = p.image
            ? "../images/" + encodeURIComponent(p.image)
            : "https://placehold.co/300x250?text=" + encodeURIComponent(p.name);
        image.alt = p.name;
        const title = document.createElement("h3");
        title.textContent = p.name;
        const price = document.createElement("p");
        price.textContent = "₹" + p.price;
        card.append(image, title, price);

        if (adminBox) {
            card.append(
                makeButton("Edit", () => {
                    editId = p.id;
                    form.elements.title.value = p.name;
                    for (const f of fields) {
                        if (form.elements[f]) form.elements[f].value = p[f] || "";
                    }
                    form.scrollIntoView();
                }),
                makeButton("Delete", async () => {
                    if (!confirm("Delete " + p.name + "?")) return;
                    try { await deleteDoc(doc(db, "products", p.id)); }
                    catch (error) { alert("Delete nahi hua."); }
                })
            );
        } else {
            for (const element of [image, title]) {
                element.style.cursor = "pointer";
                element.addEventListener("click", () => {
                    location.href = "product.html?name=" + encodeURIComponent(p.name);
                });
            }
            card.append(
                makeButton("Add to Cart", () => addToCart(p.name, p.price)),
                makeButton(wishlist.includes(p.name) ? "❤️" : "🤍", () => toggleWish(p.name))
            );
        }
        box.append(card);
    }

    if (wishBox && !box.children.length) box.textContent = "Your wishlist is empty.";
    if (adminBox) document.getElementById("total-products").textContent = products.length;
}

form?.addEventListener("submit", async event => {
    event.preventDefault();
    const product = { name: form.elements.title.value.trim() };
    for (const f of fields) {
        if (form.elements[f]) product[f] = form.elements[f].value.trim();
    }
    product.price = Number(product.price);
    product.mrp = Number(product.mrp) || 0;

    try {
        if (editId) await updateDoc(doc(db, "products", editId), product);
        else await addDoc(collection(db, "products"), { ...product, created: Date.now() });
        editId = null;
        form.reset();
    } catch (error) {
        console.error(error);
        alert("Save nahi hua. Admin login check karo.");
    }
});

search?.addEventListener("input", render);
filter?.addEventListener("change", render);

box.textContent = "Loading products...";
onSnapshot(collection(db, "products"), snapshot => {
    products = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
        .sort((a, b) => a.created - b.created);
    render();
}, error => {
    console.error(error);
    box.textContent = "Products load nahi hue.";
});