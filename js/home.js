document.head.insertAdjacentHTML("beforeend", `<style>
    .nx-cats { display:flex; gap:28px; overflow-x:auto; background:#fff; padding:14px 20px; box-shadow:0 2px 8px rgba(0,0,0,.08); }
    .nx-cat { flex:none; margin:auto; background:none; border:0; cursor:pointer; font-size:14px; color:#111827; }
    .nx-cat span { display:block; font-size:30px; margin-bottom:4px; }
    .nx-slider { margin:14px; border-radius:12px; overflow:hidden; }
    .nx-track { display:flex; transition:transform .6s; }
    .nx-slide { flex:0 0 100%; box-sizing:border-box; padding:60px 20px; text-align:center; color:#fff; }
    .nx-slide h2 { color:#fff; font-size:32px; margin:0 0 10px; }
    .nx-slide a { display:inline-block; margin-top:16px; padding:11px 24px; background:#f5a623; color:#111827; border-radius:8px; text-decoration:none; font-weight:bold; }
</style>`);

const banners = [
    ["Shop Smart. Live Better.", "NEXORA par naye products dekhein", "#111827,#374151"],
    ["Cash on Delivery", "Product milne par payment karein", "#1e3a8a,#2563eb"],
    ["7 Din Return", "Shartein Return Policy mein dekhein", "#7c2d12,#ea580c"]
];

document.querySelector(".hero").outerHTML = `
    <div class="nx-cats"></div>
    <div class="nx-slider"><div class="nx-track">
        ${banners.map(([title, text, colors]) => `
            <div class="nx-slide" style="background:linear-gradient(120deg,${colors})">
                <h2>${title}</h2><p style="color:#fff">${text}</p>
                <a href="pages/shop.html">Shop Now</a>
            </div>`).join("")}
    </div></div>`;

// purana category section chhupao
document.getElementById("categories").closest("section").style.display = "none";

const categories = [
    ["✨", "Discover"],
    ["🧥", "Style & Fashion"],
    ["📱", "Smartphones"],
    ["💻", "Tech Zone"],
    ["💅", "Beauty Care"],
    ["🪴", "Home Decor"],
    ["🧊", "Home Appliances"],
    ["🧸", "Kids & Baby"],
    ["🍫", "Food & Snacks"],
    ["🚘", "Car Accessories"],
    ["🏸", "Sports & Fitness"],
    ["🛋️", "Furniture"],
    ["📖", "Books & Learning"],
    ["🛵", "Two Wheelers"],
    ["🎧", "Audio & Music"],
    ["⌚", "Watches"],
    ["💎", "Jewellery"],
    ["🎒", "Bags & Backpacks"],
    ["🎮", "Gaming"],
    ["🐾", "Pet Supplies"],
    ["🎁", "Gift Collection"]
];

for (const [icon, name] of categories) {
    const button = document.createElement("button");
    button.className = "nx-cat";
    button.innerHTML = `<span>${icon}</span>${name}`;
    button.addEventListener("click", () => {
        [...document.querySelectorAll("#categories button")].find(b => b.textContent === name)?.click();
        document.getElementById("list-title").scrollIntoView({ behavior: "smooth", block: "center" });
    });
    document.querySelector(".nx-cats").append(button);
}

let slide = 0;
setInterval(() => {
    slide = (slide + 1) % banners.length;
    document.querySelector(".nx-track").style.transform = `translateX(-${slide * 100}%)`;
}, 4000);