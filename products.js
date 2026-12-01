import { supabase } from "./supa.js";

function formatPrice(price) {
  return Number(price).toFixed(2).replace(".", ",") + " €";
}

function renderProducts(products) {
  const lista = document.querySelector("#lista-produtos");
  lista.innerHTML = ""; // Clears "A carregar produtos..."

  if (!products || products.length === 0) {
    lista.innerHTML = "<p>Nenhum produto encontrado.</p>";
    return;
  }

  for (const produto of products) {
    const card = document.createElement("div");
    card.className = "card produto";

    if (produto.photo_url) {
      const foto = document.createElement("img");
      foto.src = produto.photo_url;
      foto.alt = produto.name;
      card.append(foto);
    }

    const nome = document.createElement("h3");
    nome.textContent = produto.name;

    const preco = document.createElement("p");
    preco.className = "preco-tag";
    preco.textContent = formatPrice(produto.price);

    card.append(nome, preco);

    if (!produto.in_stock) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "Esgotado";
      card.append(badge);
    } else {
      const addBtn = document.createElement("button");
      addBtn.className = "add-product-btn";
      addBtn.textContent = "+ Adicionar";
      addBtn.onclick = () => {
        if (window.addToCart) {
          window.addToCart(produto.name, produto.price);
          addBtn.textContent = "✓ Adicionado!";
          setTimeout(() => (addBtn.textContent = "+ Adicionar"), 900);
        }
      };
      card.append(addBtn);
    }

    lista.append(card);
  }
}

async function loadProducts() {
  const { data, error } = await supabase.from("products").select("*");
  if (error) {
    console.error("Erro ao carregar produtos:", error.message);
    document.querySelector("#lista-produtos").innerHTML = "<p>Erro ao carregar produtos.</p>";
    return;
  }
  renderProducts(data);

  // Filter if user searched from index.html
  const urlParams = new URLSearchParams(window.location.search);
  const initialQuery = urlParams.get("q");
  if (initialQuery) {
    const searchInput = document.getElementById("site-search");
    if (searchInput) searchInput.value = initialQuery;
    window.filterProductsBySearch(initialQuery);
  }
}

window.filterProductsBySearch = function (query) {
  const term = query.toLowerCase();
  const cards = document.querySelectorAll(".produto");
  cards.forEach((card) => {
    const text = card.textContent.toLowerCase();
    card.style.display = text.includes(term) ? "flex" : "none";
  });
};

loadProducts().catch((err) => console.error("loadProducts failed:", err));
