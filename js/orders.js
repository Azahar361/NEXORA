const orderDetails = document.getElementById("order-details");

const orders = [JSON.parse(
    localStorage.getItem("nexoraOrders") ||
    localStorage.getItem("nexoraOrder") || "[]"
)].flat().filter(Boolean);

// form mein likha text HTML ki tarah run na ho
const safe = text => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");

orderDetails.innerHTML = orders.length
    ? [...orders].reverse().map(order => `
        <div class="product-card" style="margin-bottom:20px;">
            <h3>Order ID: ${safe(order.orderId)}</h3>
            <p>Customer: ${safe(order.name)}</p>
            <p>Mobile: ${safe(order.mobile)}</p>
            <p>Address: ${safe(order.address)}</p>
            <p>Payment: ${safe(order.payment)}</p>
            <p>Total: ₹${safe(order.total)}</p>
            <p>Date: ${safe(order.date)}</p>

            <h3>Products</h3>
            ${order.items.map(item => `<p>${safe(item.name)} - ₹${safe(item.price)}</p>`).join("")}
        </div>
    `).join("")
    : "<p>No orders found.</p>";