let cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];
const productImages = new Map();

function saveCart() {
    localStorage.setItem("nexoraCart", JSON.stringify(cart));
    renderCart();
}

function addToCart(name, price) {
    cart.push({ name, price });
    saveCart();
    alert(name + " added to cart successfully!");
}

function renderCart() {
    const cartItems = document.getElementById("cart-items");
    const cartTotal = document.getElementById("cart-total");

    if (!cartItems || !cartTotal) return;

    cartItems.textContent = cart.length ? "" : "Your cart is empty.";

    // same product ko ek saath gino
    const groups = new Map();
    for (const item of cart) {
        const key = item.name + "|" + item.price;
        if (!groups.has(key)) groups.set(key, { ...item, qty: 0 });
        groups.get(key).qty++;
    }

    for (const { name, price, qty } of groups.values()) {
        const card = document.createElement("div");
        card.className = "product-card";

        // photo aur naam ek saath
        const product = document.createElement("div");
        product.style.cssText = "display:flex;align-items:center;gap:14px;flex:1;";

        const image = document.createElement("img");
        image.src = productImages.get(name) || "https://placehold.co/80x80?text=NEXORA";
        image.alt = name;
        image.style.cssText = "width:80px;height:80px;object-fit:contain;flex:none;margin:0;";

        const title = document.createElement("h3");
        title.textContent = name;
        product.append(image, title);

        const info = document.createElement("p");
        info.textContent = `₹${price} × ${qty} = ₹${price * qty}`;
        card.append(product, info);

        const same = item => item.name === name && item.price === price;
        const actions = [
            ["−", () => cart.splice(cart.findIndex(same), 1)],
            ["+", () => cart.push({ name, price })],
            ["Remove", () => cart = cart.filter(item => !same(item))]
        ];

        for (const [label, action] of actions) {
            const button = document.createElement("button");
            button.textContent = label;
            button.style.margin = "4px";
            button.addEventListener("click", () => {
                action();
                saveCart();
            });
            card.append(button);
        }
        cartItems.append(card);
    }

    const total = cart.reduce((sum, item) => sum + Number(item.price), 0);
    cartTotal.textContent = "Total: ₹" + total;

    const subtotal = document.getElementById("cart-subtotal");
    if (subtotal) subtotal.textContent = "₹" + total;
}

// Firebase se product ki photo lao
async function loadImages() {
    if (!document.getElementById("cart-items")) return;

    try {
        const { db } = await import("./firebase.js");
        const { collection, getDocs } =
            await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js");
        const snapshot = await getDocs(collection(db, "products"));

        for (const doc of snapshot.docs) {
            const { name, image } = doc.data();
            if (image) productImages.set(name, "../images/" + encodeURIComponent(image));
        }
        renderCart();
    } catch (error) {
        console.error(error);
    }
}

renderCart();
loadImages();