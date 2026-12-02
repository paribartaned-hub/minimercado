import { supabase } from "./supa.js";

let allProducts = [];
let currentCategory = "Todos";

function formatPrice(price) {
  return Number(price).toFixed(2).replace(".", ",") + " €";
}

function renderProducts(products) {
  const lista = document.querySelector("#lista-produtos");
  lista.innerHTML = "";

  if (!products || products.length === 0) {
    lista.innerHTML = "<p>Nenhum produto encontrado nesta categoria.</p>";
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

    // Category pill badge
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

    card.append(catBadge, nome, preco, addBtn);
    lista.append(card);
  }
}

function applyFilters() {
  const searchInput = document.getElementById("site-search");
  const term = searchInput ? searchInput.value.trim().toLowerCase() : "";

  const filtered = allProducts.filter((p) => {
    const prodCat = (p.category || "Mercearia").toLowerCase();
    const matchesCategory =
      currentCategory === "Todos" || prodCat === currentCategory.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(term) || prodCat.includes(term);

    return matchesCategory && matchesSearch;
  });

  renderProducts(filtered);
}

window.filterByCategory = function (category, btnElement) {
  currentCategory = category;

  // Highlight the active button
  document.querySelectorAll(".cat-btn").forEach((btn) => btn.classList.remove("active"));
  if (btnElement) btnElement.classList.add("active");

  applyFilters();
};

window.filterProductsBySearch = function () {
  applyFilters();
};

async function loadProducts() {
  const { data, error } = await supabase.from("products").select("*");
  if (error) {
    console.error("Erro ao carregar produtos:", error.message);
    document.querySelector("#lista-produtos").innerHTML = "<p>Erro ao carregar produtos.</p>";
    return;
  }

  allProducts = data || [];

  const urlParams = new URLSearchParams(window.location.search);
  const initialQuery = urlParams.get("q");
  if (initialQuery) {
    const searchInput = document.getElementById("site-search");
    if (searchInput) searchInput.value = initialQuery;
  }

  applyFilters();
}

loadProducts().catch((err) => console.error("loadProducts failed:", err));
