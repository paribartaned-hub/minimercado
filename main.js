import { supabase } from "./supa.js";

const produtos = [
  { name: "Pão", price: 4.50, emStock: true },
  { name: "Leite", price: 3.20, emStock: true },
  { name: "Queijo", price: 12.90, emStock: true },
  { name: "Água", price: 1.20, emStock: true },
  { name: "Arroz", price: 5.80, emStock: true },
  { name: "Café", price: 8.90, emStock: false },
];

function formatPrice(price) {
  return price.toFixed(2).replace(".", ",") + " €";
}

// Daily Special Card
const especial = produtos[new Date().getDay() % produtos.length];
const especialTitle = document.querySelector("#especial h2");
const especialText = document.querySelector("#especial p");

if (especialTitle && especialText) {
  especialTitle.textContent = "Especial de Hoje";
  especialText.textContent = `${especial.name} por apenas ${formatPrice(especial.price)}!`;
}

// Load Store Info from Supabase safely
async function loadStoreInfo() {
  const { data, error } = await supabase.from("store_info").select("*").single();
  if (error || !data) {
    console.log("Aviso Supabase store_info:", error?.message);
    return;
  }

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

loadStoreInfo().catch(err => console.error("loadStoreInfo failed:", err));
