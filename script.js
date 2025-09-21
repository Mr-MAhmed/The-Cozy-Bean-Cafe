let cart = [];
let total = 0;

// Load menu and history from localStorage if available
let menu = JSON.parse(localStorage.getItem("menu")) || [];

let history = JSON.parse(localStorage.getItem("history")) || [];

// --- LOGIN SYSTEM ---
function login() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");

    if (user === "Cafe" && pass === "2025") {
        document.getElementById("loginScreen").style.display = "none";
        document.getElementById("posApp").style.display = "block";
        message.innerText = "";
        renderMenu();
        updateRemoveItemSelect();
        updateHistory();
    } else {
        message.innerText = "Invalid username or password!";
    }
}

const passwordField = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
if (togglePassword) {
    togglePassword.addEventListener("click", () => {
        const type = passwordField.getAttribute("type") === "password" ? "text" : "password";
        passwordField.setAttribute("type", type);
    });
}

// --- LOGOUT ---
function logout() {
    cart = [];
    total = 0;
    updateCart();
    document.getElementById("posApp").style.display = "none";
    document.getElementById("loginScreen").style.display = "block";
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
}

// --- MENU FUNCTIONS ---
function renderMenu() {
    const menuDiv = document.getElementById("menuItems");
    menuDiv.innerHTML = "";
    menu.forEach(item => {
        menuDiv.innerHTML += `<button onclick="addToCart('${item.name}', ${item.price})">${item.name} - ৳${item.price}</button>`;
    });
    localStorage.setItem("menu", JSON.stringify(menu)); // Save menu
}

function addMenuItem() {
    const name = document.getElementById("newItemName").value.trim();
    const price = parseInt(document.getElementById("newItemPrice").value);
    if (name && price > 0) {
        menu.push({ name, price });
        renderMenu();
        updateRemoveItemSelect();
        document.getElementById("newItemName").value = "";
        document.getElementById("newItemPrice").value = "";
    } else {
        alert("Enter valid item name and price!");
    }
}

function removeMenuItem() {
    const selected = document.getElementById("removeItemSelect").value;
    menu = menu.filter(item => item.name !== selected);
    renderMenu();
    updateRemoveItemSelect();
}

function updateRemoveItemSelect() {
    const select = document.getElementById("removeItemSelect");
    select.innerHTML = "";
    menu.forEach(item => {
        select.innerHTML += `<option value="${item.name}">${item.name}</option>`;
    });
}

// --- CART FUNCTIONS ---
function addToCart(product, price) {
    const existing = cart.find(item => item.product === product);
    if (existing) {
        existing.qty++;
        existing.total = existing.qty * existing.price;
    } else {
        cart.push({ product, price, qty: 1, total: price });
    }
    updateCart();
}

function removeFromCart(product) {
    cart = cart.filter(item => item.product !== product);
    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById("cartItems");
    cartItems.innerHTML = "";
    total = 0;

    cart.forEach(item => {
        total += item.total;
        cartItems.innerHTML += `
      <tr>
        <td>${item.product}</td>
        <td>${item.qty}</td>
        <td>৳${item.price}</td>
        <td>৳${item.total}</td>
        <td><button onclick="removeFromCart('${item.product}')">Remove</button></td>
      </tr>
    `;
    });

    document.getElementById("totalAmount").innerText = `Total: ৳${total}`;
}

// --- PRINT BILL & SAVE HISTORY ---
function printBill() {
    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    const tableNumber = document.getElementById("tableNumber").value || "N/A";
    const currentDate = new Date();
    const formattedDate = currentDate.toLocaleString();

    // Save history
    history.push({ table: tableNumber, total, date: formattedDate });
    localStorage.setItem("history", JSON.stringify(history)); // Save history
    updateHistory();

    let billWindow = window.open("", "", "width=400,height=600");
    billWindow.document.write(`
    <html>
    <head>
      <title>Receipt</title>
      <style>
        body { font-family: monospace; text-align: center; }
        table { width:100%; border-collapse: collapse; margin-top: 10px; }
        th, td { border-bottom: 1px dashed #000; padding: 5px; }
        th { text-align:left; }
        td { text-align:right; }
        td:first-child { text-align:left; }
      </style>
    </head>
    <body>
      <img src="logo.png" style="width:60px; margin-bottom:5px;">
      <h2>The Cozy Bean Cafe</h2>
      <p>Mukam Bazar, Bhadeshwer, Golapgonj, Sylhet<br>Phone: +8801770320872</p>
      <p>Table: ${tableNumber} | Date: ${formattedDate}</p>
      <hr>
      <table>
        <tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>
  `);

    cart.forEach(item => {
        billWindow.document.write(`
      <tr>
        <td>${item.product}</td>
        <td>${item.qty}</td>
        <td>৳${item.price}</td>
        <td>৳${item.total}</td>
      </tr>
    `);
    });

    billWindow.document.write(`
      </table>
      <hr>
      <h3 style="text-align:right;">Total: ৳${total}</h3>
      <p>Thank you for visiting!</p>
      <script>window.onload = function(){ window.print(); }</script>
    </body>
    </html>
  `);

    billWindow.document.close();

    // Reset cart
    cart = [];
    total = 0;
    updateCart();
    document.getElementById("tableNumber").value = "";
}

function clearHistory() {
    if (confirm("Are you sure you want to clear all checkout history?")) {
        history = [];
        localStorage.setItem("history", JSON.stringify(history));
        updateHistory();
        alert("Checkout history cleared!");
    }
}


// --- HISTORY TABLE ---
function updateHistory() {
    const body = document.getElementById("historyBody");
    body.innerHTML = "";
    history.forEach(entry => {
        body.innerHTML += `
      <tr>
        <td>${entry.table}</td>
        <td>${entry.date}</td>
        <td>৳${entry.total}</td>
      </tr>
    `;
    });
}

// Populate the select dropdown for updating price
function updatePriceSelectOptions() {
    const select = document.getElementById("updatePriceSelect");
    select.innerHTML = "";
    menu.forEach(item => {
        select.innerHTML += `<option value="${item.name}">${item.name} - ৳${item.price}</option>`;
    });
}

// Call this function whenever menu changes
updatePriceSelectOptions();

// Function to update price
function updateMenuPrice() {
    const selectedItem = document.getElementById("updatePriceSelect").value;
    const newPrice = parseInt(document.getElementById("updatePriceInput").value);

    if (!newPrice || newPrice <= 0) {
        alert("Enter a valid price!");
        return;
    }

    menu = menu.map(item => {
        if (item.name === selectedItem) {
            item.price = newPrice;
        }
        return item;
    });

    // Save changes and update display
    localStorage.setItem("menu", JSON.stringify(menu));
    renderMenu();
    updateRemoveItemSelect();
    updatePriceSelectOptions();

    document.getElementById("updatePriceInput").value = "";
    alert("Price updated successfully!");
}
