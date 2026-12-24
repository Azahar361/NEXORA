const addressForm = document.getElementById("checkout-form");
const inputs = [
    addressForm.querySelector('input[type="text"]'),
    addressForm.querySelector('input[type="tel"]'),
    addressForm.querySelector("textarea")
];

// pichhli details bhar do
const saved = JSON.parse(localStorage.getItem("nexoraAddress")) || [];
inputs.forEach((input, i) => input.value = saved[i] || "");

// order karte time details yaad rakho
addressForm.addEventListener("submit", () => {
    localStorage.setItem("nexoraAddress", JSON.stringify(inputs.map(input => input.value.trim())));
});

const clear = document.createElement("button");
clear.type = "button";
clear.textContent = "Saved address hatao";
clear.style.cssText = "background:none;border:0;color:#dc2626;cursor:pointer;margin-top:8px;";
clear.addEventListener("click", () => {
    localStorage.removeItem("nexoraAddress");
    inputs.forEach(input => input.value = "");
});
addressForm.append(clear);