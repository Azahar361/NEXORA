
document.getElementById("checkout-form").addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.querySelector(
        '#checkout-form input[type="text"]'
    ).value;

    const mobile = document.querySelector(
        '#checkout-form input[type="tel"]'
    ).value;

    const address = document.querySelector(
        "#checkout-form textarea"
    ).value;

    const payment = document.querySelector(
        'input[name="payment"]:checked'
    ).value;

    const cart = JSON.parse(
        localStorage.getItem("nexoraCart")
    ) || [];

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price, 0
    );

    const orderId = "NEX" + Date.now();

    const order = {
        orderId,
        name,
        mobile,
        address,
        payment,
        total,
        items: cart,
        date: new Date().toLocaleString()
    };

       const orders = JSON.parse(localStorage.getItem("nexoraOrders")) ||
        [JSON.parse(localStorage.getItem("nexoraOrder"))].filter(Boolean);

    orders.push(order);

    localStorage.setItem("nexoraOrders", JSON.stringify(orders));
    localStorage.setItem("nexoraOrder", JSON.stringify(order));

    localStorage.removeItem("nexoraCart");

    alert(
        "Order placed successfully!\n" +
        "Order ID: " + orderId +
        "\nTotal: ₹" + total +
        "\nPayment: " + payment
    );

    window.location.href = "orders.html";
});
