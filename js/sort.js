const list = document.getElementById("shop-products");

list.insertAdjacentHTML("beforebegin", `
    <select id="nx-price" style="margin:0 8px 20px;">
        <option value="">All Prices</option>
        <option value="0-999">₹999 tak</option>
        <option value="1000-1999">₹1000 - ₹1999</option>
        <option value="2000-999999">₹2000 se upar</option>
    </select>
    <select id="nx-sort" style="margin-bottom:20px;">
        <option value="">Sort: Default</option>
        <option value="low">Price: Low to High</option>
        <option value="high">Price: High to Low</option>
        <option value="off">Zyada Discount pehle</option>
    </select>
    <p id="nx-empty" hidden>Is filter mein koi product nahi hai.</p>
`);

const priceBox = document.getElementById("nx-price");
const sortBox = document.getElementById("nx-sort");

function apply() {
    const [min, max] = (priceBox.value || "0-999999").split("-").map(Number);
    let visible = 0;

    for (const card of list.querySelectorAll(".product-card")) {
        // price wali line, category wali nahi
        const line = card.querySelector(".nx-price");
        if (!line) continue;
        const price = parseInt(line.firstChild.textContent.replace(/\D/g, ""), 10);
        const off = parseInt(card.querySelector(".nx-discount")?.textContent, 10) || 0;
        const show = price >= min && price <= max;

        card.style.display = show ? "" : "none";
        card.style.order = { low: price, high: -price, off: -off }[sortBox.value] ?? 0;
        if (show) visible++;
    }

    document.getElementById("nx-empty").hidden =
        visible > 0 || !list.querySelector(".product-card");
}

priceBox.addEventListener("change", apply);
sortBox.addEventListener("change", apply);
new MutationObserver(apply).observe(list, { childList: true, subtree: true });
apply();