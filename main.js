import { supabase } from "./supa.js";

const fallbackProdutos = [
  { name: "Pão Fresco", price: 1.20 },
  { name: "Leite Meio-Gordo 1L", price: 0.95 },
  { name: "Queijo Fresco", price: 2.50 },
  { name: "Azeite Virgem Extra", price: 6.90 }
];

function formatPrice(price) {
  return Number(price).toFixed(2).replace(".", ",") + " €";
}

// Daily Special Card
const especial = fallbackProdutos[new Date().getDay() % fallbackProdutos.length];
const especialTitle = document.querySelector("#especial h2");
const especialText = document.querySelector("#especial p");

if (especialTitle && especialText) {
  especialTitle.textContent = "Especial de Hoje";
  especialText.textContent = `${especial.name} por apenas ${formatPrice(especial.price)}!`;
}

// Render 4 Featured Products on Homepage
async function loadFeaturedProducts() {
  const container = document.getElementById("featured-products");
  if (!container) return;

  const { data, error } = await supabase.from("products").select("*").limit(4);
  if (error || !data || data.length === 0) {
    container.innerHTML = "<p>Visite a página de Produtos para ver todo o catálogo.</p>";
    return;
  }

  const fallbackSvg =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
        <rect width="300" height="200" fill="#f0fdf4"/>
        <circle cx="150" cy="85" r="32" fill="#dcfce7"/>
        <text x="150" y="95" font-size="30" text-anchor="middle">🛒</text>
        <text x="150" y="142" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#15803d" text-anchor="middle">Karuna Mini-Mercado</text>
      </svg>`
    );

  container.innerHTML = "";
  for (const produto of data) {
    const card = document.createElement("div");
    card.className = "card produto";

    const foto = document.createElement("img");
    foto.src = produto.photo_url ? produto.photo_url : fallbackSvg;
    foto.alt = produto.name;
    foto.onerror = () => {
      foto.src = fallbackSvg;
    };

    const catBadge = document.createElement("span");
    catBadge.className = "cat-tag";
    catBadge.textContent = produto.category || "Mercearia";

    const nome = document.createElement("h3");
    nome.textContent = produto.name;

    const preco = document.createElement("p");
    preco.className = "preco-tag";
    preco.textContent = formatPrice(produto.price);

    const addBtn = document.createElement("button");
    addBtn.className = "add-product-btn";
    addBtn.textContent = "+ Adicionar";
    addBtn.onclick = () => {
      if (typeof window.addToCart === "function") {
        window.addToCart(produto.name, produto.price);
        addBtn.textContent = "✓ Adicionado!";
        setTimeout(() => (addBtn.textContent = "+ Adicionar"), 900);
      }
    };

    card.append(foto, catBadge, nome, preco, addBtn);
    container.append(card);
  }
}

// Load Store Info from Supabase safely
async function loadStoreInfo() {
  const { data, error } = await supabase.from("store_info").select("*").single();
  if (error || !data) return;

  const lista = document.querySelector("#horario ul");
  if (lista && data.opening_hours) {
    lista.innerHTML = "";
    for (const linha of data.opening_hours.split(";")) {
      const li = document.createElement("li");
      li.textContent = linha.trim();
      lista.append(li);
    }
  }

  const enderecoEl = document.querySelector("#endereco");
  if (enderecoEl && data.address) enderecoEl.textContent = data.address;

  const telefoneEl = document.querySelector("#telefone");
  if (telefoneEl && data.phone) telefoneEl.textContent = data.phone;
}

loadFeaturedProducts().catch(err => console.error("Featured products failed:", err));
loadStoreInfo().catch(err => console.error("loadStoreInfo failed:", err));
