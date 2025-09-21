// CONFIGURE AQUI
const SELLER_PHONE = "5511999999999"; // substitua pelo seu número (55 + DDD + número), sem '+' e sem espaços
const SELLER_EMAIL = "seu@email.com"; // e-mail para fallback

// Não mexa se não quiser
const CART_KEY = "minha-loja-cart";
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");

function formatPrice(v){
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

document.addEventListener("DOMContentLoaded", () => {
  renderProductsIfNeeded();
  renderCartCount();
  setupCartButtons();
});

function renderProductsIfNeeded(){
  const grid = document.getElementById("products-grid");
  if(!grid) return;
  grid.innerHTML = "";
  PRODUCTS.forEach(p=>{
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <img src="${p.img}" alt="${p.title}">
      <h3>${p.title}</h3>
      <div class="price">${formatPrice(p.price)}</div>
      <p class="desc">${p.desc || ""}</p>
      <button class="btn add-to-cart" data-id="${p.id}">Adicionar ao carrinho</button>
    `;
    grid.appendChild(card);
  });
  grid.addEventListener("click", (e)=>{
    const btn = e.target.closest(".add-to-cart");
    if(!btn) return;
    const id = Number(btn.dataset.id);
    addToCart(id, 1);
  });
}

function setupCartButtons(){
  const open = document.querySelectorAll("#open-cart");
  open.forEach(o=> o.addEventListener("click", (e)=>{ e.preventDefault(); openCart(); }));
  const close = document.getElementById("close-cart");
  if(close) close.addEventListener("click", closeCart);
  const checkoutWA = document.getElementById("checkout-whatsapp");
  if(checkoutWA) checkoutWA.addEventListener("click", checkoutWhatsApp);
  const checkoutMail = document.getElementById("checkout-mail");
  if(checkoutMail) checkoutMail.addEventListener("click", checkoutMailto);

  // render initial cart UI if exists
  renderCart();
}

function saveCart(){
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCartCount();
  renderCart();
}

function addToCart(id, qty = 1){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) return alert("Produto não encontrado");
  const item = cart.find(i=>i.id===id);
  if(item) item.qty += qty;
  else cart.push({ id: p.id, title: p.title, price: p.price, qty: qty, img: p.img });
  saveCart();
  alert(`${p.title} adicionado ao carrinho.`);
}

function renderCartCount(){
  const count = cart.reduce((s,i)=>s+i.qty,0);
  document.getElementById("cart-count").textContent = count;
}

function openCart(){ document.getElementById("cart-drawer").classList.remove("hidden"); renderCart(); }
function closeCart(){ document.getElementById("cart-drawer").classList.add("hidden"); }

function renderCart(){
  const container = document.getElementById("cart-items");
  if(!container) return;
  container.innerHTML = "";
  if(cart.length === 0){
    container.innerHTML = "<p>Carrinho vazio.</p>";
  } else {
    cart.forEach(item=>{
      const div = document.createElement("div");
      div.className = "cart-item";
      div.innerHTML = `
        <img src="${item.img}" alt="${item.title}">
        <div class="info">
          <strong>${item.title}</strong>
          <div>${formatPrice(item.price)}</div>
          <div class="qty-controls">
            <button class="qty minus" data-id="${item.id}">-</button>
            <span class="qty-number">${item.qty}</span>
            <button class="qty plus" data-id="${item.id}">+</button>
          </div>
        </div>
        <div>
          <button class="remove" data-id="${item.id}">Remover</button>
        </div>
      `;
      container.appendChild(div);
    });

    // events (delegation)
    container.querySelectorAll(".plus").forEach(b=> b.addEventListener("click", (e)=>{
      const id = Number(e.target.dataset.id); changeQty(id, 1);
    }));
    container.querySelectorAll(".minus").forEach(b=> b.addEventListener("click", (e)=>{
      const id = Number(e.target.dataset.id); changeQty(id, -1);
    }));
    container.querySelectorAll(".remove").forEach(b=> b.addEventListener("click", (e)=>{
      const id = Number(e.target.dataset.id); removeItem(id);
    }));
  }

  // subtotal
  const subtotal = cart.reduce((s,i)=> s + i.price * i.qty, 0);
  const subtotalEl = document.getElementById("cart-subtotal");
  if(subtotalEl) subtotalEl.textContent = formatPrice(subtotal);
}

function changeQty(id, delta){
  const item = cart.find(i=>i.id===id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0) cart = cart.filter(i=>i.id !== id);
  saveCart();
}

function removeItem(id){
  cart = cart.filter(i=>i.id !== id);
  saveCart();
}

function checkoutWhatsApp(){
  if(cart.length === 0) return alert("Carrinho vazio.");
  const subtotal = cart.reduce((s,i)=> s + i.price * i.qty, 0);
  let message = "Olá, gostaria de fazer um pedido:\n\n";
  cart.forEach(i=>{
    message += `${i.qty}x ${i.title} - ${formatPrice(i.price)}\n`;
  });
  message += `\nSubtotal: ${formatPrice(subtotal)}\n\nNome:\nEndereço:\nForma de pagamento:\n\nObrigado!`;
  const url = `https://wa.me/${SELLER_PHONE}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank");
}

function checkoutMailto(){
  if(cart.length === 0) return alert("Carrinho vazio.");
  const subtotal = cart.reduce((s,i)=> s + i.price * i.qty, 0);
  let body = "Pedido:\n\n";
  cart.forEach(i=>{
    body += `${i.qty}x ${i.title} - ${formatPrice(i.price)}\n`;
  });
  body += `\nSubtotal: ${formatPrice(subtotal)}\n\nNome:\nEndereço:\nForma de pagamento:\n`;
  const subject = "Pedido via site";
  window.location.href = `mailto:${SELLER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
