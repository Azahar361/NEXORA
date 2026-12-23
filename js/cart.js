let cart = JSON.parse(localStorage.getItem("nexoraCart")) || [];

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

        const title = document.createElement("h3");
        title.textContent = name;
        const info = document.createElement("p");
        info.textContent = `₹${price} × ${qty} = ₹${price * qty}`;
        card.append(title, info);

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

    cartTotal.textContent = "Total: ₹" + cart.reduce((sum, item) => sum + item.price, 0);
}

renderCart();