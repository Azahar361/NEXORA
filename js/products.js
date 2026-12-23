const products = JSON.parse(localStorage.getItem("nexoraProducts")) || [
    {"name":"Smart Watch","price":1999,"image":"watch.jpg","category":"Fashion & Clothing"},
    {"name":"Wireless Headphone","price":1499,"image":"Headphone.jpg","category":"Electronics","description":"Comfortable wireless headphone with clear sound"},
    {"name":"Sports Shoes","price":2499,"image":"Shoes.jpg","category":"Footwear"},
    {"name":"Luxury Perfume","price":999,"image":"Perfume.jpg","category":"Beauty"}
];
let wishlist = JSON.parse(localStorage.getItem("nexoraWishlist")) || [];
let editIndex = null;

const shopBox = document.getElementById("shop-products");
const adminBox = document.getElementById("admin-products");
const wishBox = document.getElementById("wishlist-products");
const form = document.getElementById("product-form");
const search = document.getElementById("search");
const filter = document.getElementById("category-filter");

function makeButton(text, action) {
    const button = document.createElement("button");
    button.textContent = text;
    button.style.margin = "4px";
    button.addEventListener("click", action);
    return button;
}

function toggleWish(name) {
    wishlist = wishlist.includes(name)
        ? wishlist.filter(n => n !== name)
        : [...wishlist, name];
    localStorage.setItem("nexoraWishlist", JSON.stringify(wishlist));
    render();
}

function render() {
    const box = shopBox || adminBox || wishBox;
    box.textContent = "";

    products.forEach((p, i) => {
        if (wishBox && !wishlist.includes(p.name)) return;
        if (search && !p.name.toLowerCase().includes(search.value.trim().toLowerCase())) return;
        if (filter && filter.value && p.category !== filter.value) return;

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
                    editIndex = i;
                    form.elements.title.value = p.name;
                    form.elements.price.value = p.price;
                    form.elements.image.value = p.image || "";
                    form.elements.category.value = p.category || "";
                    form.elements.description.value = p.description || "";
                    form.scrollIntoView();
                }),
                makeButton("Delete", () => {
                    if (!confirm("Delete " + p.name + "?")) return;
                    products.splice(i, 1);
                    editIndex = null;
                    form.reset();
                    save();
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
    });

    if (wishBox && !box.children.length) box.textContent = "Your wishlist is empty.";

    const count = document.getElementById("total-products");
    if (count) count.textContent = products.length;
}

function save() {
    localStorage.setItem("nexoraProducts", JSON.stringify(products));
    render();
}

if (form) {
    form.addEventListener("submit", event => {
        event.preventDefault();
        const product = {
            name: form.elements.title.value.trim(),
            price: Number(form.elements.price.value),
            image: form.elements.image.value.trim(),
            category: form.elements.category.value,
            description: form.elements.description.value.trim()
        };
        if (editIndex === null) products.push(product);
        else products[editIndex] = product;
        editIndex = null;
        form.reset();
        save();
    });
}

search?.addEventListener("input", render);
filter?.addEventListener("change", render);
render();