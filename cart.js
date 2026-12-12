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

// Add item to cart
window.addToCart = function(name, price) {
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price: parseFloat(price), qty: 1 });
  }
  saveCart();
};

// Increase or decrease quantity (+1 / -1)
window.changeQty = function(index, delta) {
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
};

window.removeFromCart = function(index) {
  cart.splice(index, 1);
  saveCart();
};

// Toggle address input when user chooses Entrega vs. Levantamento
window.toggleDeliveryAddress = function() {
  const methodEl = document.querySelector('input[name="delivery-method"]:checked');
  const addressBox = document.getElementById('delivery-address-box');
  if (!methodEl || !addressBox) return;

  addressBox.style.display = methodEl.value === 'Entrega ao Domicílio' ? 'block' : 'none';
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
    if (totalEl) totalEl.textContent = '0,00 €';
    return;
  }

  let totalPrice = 0;
  itemsEl.innerHTML = cart.map((item, idx) => {
    const itemSubtotal = item.price * item.qty;
    totalPrice += itemSubtotal;
    return `
      <div class="cart-item-row">
        <div style="flex: 1;">
          <strong>${item.name}</strong><br>
          <small>${item.price.toFixed(2).replace('.', ',')} € / un.</small>
        </div>
        <div class="qty-controls">
          <button onclick="changeQty(${idx}, -1)" class="qty-btn" aria-label="Diminuir">−</button>
          <span class="qty-num">${item.qty}</span>
          <button onclick="changeQty(${idx}, 1)" class="qty-btn" aria-label="Aumentar">+</button>
        </div>
        <button onclick="removeFromCart(${idx})" class="remove-item-btn" title="Remover">🗑️</button>
      </div>
    `;
  }).join('');

  if (totalEl) {
    totalEl.textContent = totalPrice.toFixed(2).replace('.', ',') + ' €';
  }
}

// Search handler
window.handleHeaderSearch = function(event) {
  event.preventDefault();
  const query = document.getElementById('site-search').value.trim();
  if (!window.location.pathname.includes('products.html')) {
    window.location.href = `products.html?q=${encodeURIComponent(query)}`;
  } else if (window.filterProductsBySearch) {
    window.filterProductsBySearch(query);
  }
};

// Send pre-filled order with Pickup/Delivery choice to WhatsApp
window.sendWhatsAppOrder = function() {
  if (cart.length === 0) {
    alert('Adicione produtos ao carrinho primeiro!');
    return;
  }

  const methodEl = document.querySelector('input[name="delivery-method"]:checked');
  const deliveryMethod = methodEl ? methodEl.value : 'Levantamento na Loja';
  const addressInput = document.getElementById('delivery-address');
  const address = addressInput ? addressInput.value.trim() : '';

  if (deliveryMethod === 'Entrega ao Domicílio' && !address) {
    alert('Por favor, indique a sua morada de entrega.');
    if (addressInput) addressInput.focus();
    return;
  }

  let message = 'Olá Karuna Minimercado! Gostaria de encomendar:\n\n';
  let total = 0;

  cart.forEach(item => {
    const subtotal = item.price * item.qty;
    total += subtotal;
    message += `• ${item.qty}x ${item.name} (${subtotal.toFixed(2).replace('.', ',')} €)\n`;
  });

  message += `\n*Total Estimado:* ${total.toFixed(2).replace('.', ',')} €`;
  message += `\n*Modo:* ${deliveryMethod}`;
  if (deliveryMethod === 'Entrega ao Domicílio') {
    message += `\n*Morada:* ${address}`;
  }

  const whatsappUrl = `https://wa.me/351920144580?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
};

document.addEventListener('DOMContentLoaded', updateCartUI);
