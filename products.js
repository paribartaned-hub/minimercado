import { supabase } from "./supa.js"

function formatPrice(price) {
  return price.toFixed(2).replace(".", ",") + " €"
}

function renderProducts(products) {
  const lista = document.querySelector("#lista-produtos")
  for (const produto of products) {
    const card = document.createElement("div")
    card.className = "card produto"

  if (produto.photo_url) {
      const foto = document.createElement("img")
      foto.src = produto.photo_url
      foto.alt = produto.name
      card.append(foto)
    }

    const nome = document.createElement("h3")
    nome.textContent = produto.name

    const preco = document.createElement("p")
    preco.textContent = formatPrice(produto.price)

    card.append(nome, preco)

    if (!produto.in_stock) {
      const badge = document.createElement("span")
      badge.className = "badge"
      badge.textContent = "esgotado"
      card.append(badge)
    }

    lista.append(card)
  }
}

async function loadProducts() {
  const { data, error } = await supabase.from("products").select("*")
  if (error) {
    console.erro("Erro ao carregar produtos:", error.message)
    return
  }
  renderProducts(data)
}
// Inside your product rendering loop in products.js:
`
<div class="product-card">
  <h3>${products.name}</h3>
  <p>Preço: ${Number(product.price).toFixed(2)} €</p>
  <button onclick="addToCart('${product.name.replace(/'/g, "\\'")}', ${product.price})" class="cart-btn">
    + Adicionar
  </button>
</div>
`
loadProducts().catch(err => console.error("#listaproducts failed:", err))

window.filterProductsBySearch = function(query) {
  const term = query.toLowerCase();
  const cards = document.querySelectorAll('.product-card');
  cards.forEach(card => {
    const text = card.textContent.toLowerCase();
    card.style.display = text.includes(term) ? 'block' : 'none';
  });
};

// Check if user searched from index.html
const urlParams = new URLSearchParams(window.location.search);
const initialQuery = urlParams.get('q');
if (initialQuery) {
  document.getElementById('site-search').value = initialQuery;
  setTimeout(() => window.filterProductsBySearch(initialQuery), 600);
}
