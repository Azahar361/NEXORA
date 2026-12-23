const orders = [JSON.parse(localStorage.getItem("nexoraOrders") || localStorage.getItem("nexoraOrder") || "[]")].flat().filter(Boolean);

document.getElementById("total-products").textContent = 3;
document.getElementById("total-orders").textContent = orders.length;
document.getElementById("total-sales").textContent =
    "₹" + orders.reduce((sum, o) => sum + Number(o.total), 0);

const box = document.getElementById("admin-orders");
box.textContent = orders.length ? "" : "No orders available.";

for (const o of [...orders].reverse()) {
    const card = document.createElement("div");
    card.className = "product-card";
    for (const text of ["Order ID: " + o.orderId, "Customer: " + o.name,
        "Payment: " + o.payment, "Total: ₹" + o.total, "Date: " + o.date]) {
        const line = document.createElement("p");
        line.textContent = text;
        card.append(line);
    }
    box.append(card);
}
