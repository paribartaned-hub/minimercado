// Load saved cart from browser storage
let cart = JSON.parse(localStorage.getItem('karuna_cart')) || [];

function saveCart() {
  localStorage.setItem('karuna_cart', JSON.stringify(cart));
  updateCartUI();
}

function toggleCart() {
  document.getElementById('cart-drawer').classList.toggle('open');
  document.getElementById('cart-overlay').classList.toggle('open');
}

// Call this when user clicks "Adicionar" on a product card in products.js
window.addToCart = function(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price: parseFloat(price), qty: 1 });
  }
  saveCart();
};

window.removeFromCart = function(index) {
  cart.splice(index, 1);
  saveCart();
};

function updateCartUI() {
  const countEl = document.getElementById('cart-count');
  const itemsEl = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  if (countEl) countEl.textContent = totalItems;

  if (!itemsEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = '<p class="empty-msg">O seu carrinho está vazio.</p>';
    totalEl.textContent = '0,00 €';
    return;
  }

  let totalPrice = 0;
  itemsEl.innerHTML = cart.map((item, idx) => {
    totalPrice += item.price * item.qty;
    return `
      <div class="cart-item-row">
        <div>
          <strong>${item.name}</strong><br>
          <small>${item.qty}x ${item.price.toFixed(2)} €</small>
        </div>
        <button onclick="removeFromCart(${idx})" style="color:red;border:none;background:none;cursor:pointer;">Remover</button>
      </div>
    `;
  }).join('');

  totalEl.textContent = totalPrice.toFixed(2).replace('.', ',') + ' €';
}

// Search handler: redirects to products.html?q=... if on homepage
window.handleHeaderSearch = function(event) {
  event.preventDefault();
  const query = document.getElementById('site-search').value.trim();
  if (!window.location.pathname.includes('products.html')) {
    window.location.href = `products.html?q=${encodeURIComponent(query)}`;
  } else if (window.filterProductsBySearch) {
    window.filterProductsBySearch(query);
  }
};

// Send pre-filled order to WhatsApp
window.sendWhatsAppOrder = function() {
  if (cart.length === 0) {
    alert('Adicione produtos ao carrinho primeiro!');
    return;
  }

  let message = 'Olá Karuna Minimercado! Gostaria de encomendar:\n\n';
  let total = 0;

  cart.forEach(item => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    message += `• ${item.qty}x ${item.name} (${subtotal.toFixed(2)} €)\n`;
  });

  message += `\n*Total Estimado:* ${total.toFixed(2)} €`;
  const whatsappUrl = `https://wa.me/351920144580?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
};

// Initialize UI on page load
document.addEventListener('DOMContentLoaded', updateCartUI);
