const WHATSAPP_NUMBER = "5531975123387";
const STORAGE_KEY = "chrisPachecoQuote_v1";

const products = [
  {id:"bandeja",name:"Bandeja Organizadora 3D",category:"Organização",image:"./images/bandeja.png",price:65,status:"Sob encomenda",description:"Bandeja decorativa com borda em relevo orgânico, ideal para perfumes, joias e organização do dia a dia.",variants:[{name:"Branco",color:"#FFFFFF"},{name:"Bege/Areia",color:"#E6D5C3"},{name:"Preto",color:"#2B2B2B"},{name:"Rosa Claro",color:"#EED4D4"}]},
  {id:"porta-copos",name:"Kit Porta-Copos Mandala (com suporte)",category:"Organização",image:"./images/piri.png",price:45,status:"Sob encomenda",description:"Conjunto de porta-copos com desenho de mandala em relevo e suporte decorativo para mesa posta.",variants:[{name:"Dourado/Marrom",color:"#C9A227"},{name:"Branco",color:"#FFFFFF"},{name:"Preto",color:"#2B2B2B"},{name:"Terracota",color:"#B87B5E"}]},
  {id:"cortadores",name:"Kit com 5 Cortadores Ursinhos",category:"Biscuit",image:"./images/cortadores.png",price:49,status:"Sob encomenda",description:"Kit com 5 cortadores/marcadores de ursinhos em impressão 3D com detalhes nítidos para biscuit e pasta americana.",variants:[{name:"Bege/Areia",color:"#DFB895"},{name:"Rosa Claro",color:"#EED4D4"},{name:"Branco",color:"#FFFFFF"}]},
  {id:"camisa",name:"Quadro Camisa 3D – Atlético Mineiro",category:"Futebol",image:"./images/camisas.webp",price:120,status:"Pronta entrega",description:"Quadro decorativo em alto relevo com camisa personalizada.",variants:[{name:"Ronaldinho #10",color:null},{name:"Hulk #7",color:null}]},
  {id:"galo",name:"Mascote Galo 3D",category:"Futebol",image:"./images/galo.webp",price:140,status:"Pronta entrega",description:"Miniatura colecionável do mascote do Atlético Mineiro com base de escudo e ótimo acabamento de cores.",variants:[{name:"Padrão Oficial",color:"#2B2B2B"}]},
  {id:"raposao",name:"Mascote Raposão 3D – Cruzeiro",category:"Futebol",image:"./images/raposa.webp",price:140,status:"Pronta entrega",description:"Miniatura colecionável do Raposão com base redonda do Cruzeiro Esporte Clube.",variants:[{name:"Padrão Oficial",color:"#1D54B5"}]},
  {id:"yusuke",name:"Yusuke Urameshi (Yu Yu Hakusho) – 13 cm",category:"Colecionáveis",image:"./images/yuyu.jpeg",price:35,status:"Sob encomenda",description:"Miniatura colecionável do personagem Yusuke com 13 cm de altura.",variants:[{name:"Padrão (Verde)",color:"#16A34A"}]},
  {id:"trofeus",name:"Kit Troféus Personalizados 3D (conjunto)",category:"Personalizados",image:"./images/trofeu.jpeg",price:500,status:"Sob encomenda",description:"Conjunto completo com 5 troféus corporativos personalizados em impressão 3D dourada sobre base preta.",variants:[{name:"Dourado/Preto",color:"#D4AF37"},{name:"Prata/Preto",color:"#A3A3A3"}]}
];

const money = value => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(value);
const productGrid = document.querySelector("#productGrid");
const drawer = document.querySelector("#quoteDrawer");
const backdrop = document.querySelector("#drawerBackdrop");
const drawerItems = document.querySelector("#drawerItems");
const drawerEmpty = document.querySelector("#drawerEmpty");
const drawerFooter = document.querySelector("#drawerFooter");
const toast = document.querySelector("#toast");
let cart = loadCart();
let activeCategory = "Todos";
let lastFocusedElement = null;
let toastTimer;

function loadCart(){
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(item => products.some(product => product.id === item.id) && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch { return []; }
}
function saveCart(){ localStorage.setItem(STORAGE_KEY,JSON.stringify(cart)); }
function getProduct(id){ return products.find(product => product.id === id); }
function selectedVariants(){ return Object.create(null); }

function renderProducts(){
  const visible = products.filter(product => activeCategory === "Todos" || product.category === activeCategory);
  productGrid.innerHTML = visible.map(product => {
    const variants = product.variants.map((variant,index) => variant.color
      ? `<button class="swatch-button" type="button" style="--swatch:${variant.color}" data-product="${product.id}" data-variant="${index}" aria-label="${variant.name}" aria-pressed="${index===0}" title="${variant.name}"></button>`
      : `<button class="variant-pill" type="button" data-product="${product.id}" data-variant="${index}" aria-pressed="${index===0}">${variant.name}</button>`).join("");
    return `
      <article class="product-card" data-id="${product.id}">
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.style.opacity='.15';this.alt='Imagem indisponível: ${product.name}'">
          <span class="status-badge ${product.status === "Sob encomenda" ? "order" : ""}">${product.status}</span>
        </div>
        <div class="product-info">
          <span class="product-category">${product.category}</span>
          <div class="product-title-row"><h3 class="product-title">${product.name}</h3><span class="product-price">${money(product.price)}</span></div>
          <p class="product-description">${product.description}</p>
          <span class="variant-label">${product.variants.length > 1 && product.variants.some(v=>!v.color) ? "Escolha a variação" : "Escolha a cor"}</span>
          <div class="variant-options" role="group" aria-label="Opções para ${product.name}">${variants}</div>
          <p class="variant-selected" data-selected-label="${product.id}">${product.variants[0].name}</p>
          <button class="add-button" type="button" data-add="${product.id}">Adicionar ao orçamento</button>
        </div>
      </article>`;
  }).join("");
}

function updateCounts(){
  const count = cart.reduce((sum,item)=>sum+item.quantity,0);
  document.querySelector("#cartCount").textContent = count;
  document.querySelector("#mobileCartCount").textContent = count;
}
function renderCart(){
  const isEmpty = cart.length === 0;
  drawerEmpty.hidden = !isEmpty;
  drawerFooter.hidden = isEmpty;
  drawerItems.innerHTML = cart.map(item => {
    const product = getProduct(item.id);
    if(!product) return "";
    return `<article class="drawer-item">
      <img src="${product.image}" alt="" onerror="this.style.opacity='.15'">
      <div class="drawer-item-main">
        <div class="drawer-item-top"><h3>${product.name}</h3><span class="drawer-item-price">${money(product.price*item.quantity)}</span></div>
        <span class="drawer-variant">${item.variant}</span>
        <div class="drawer-controls">
          <div class="qty-control" aria-label="Quantidade">
            <button type="button" data-qty="-1" data-id="${item.id}" data-variant="${encodeURIComponent(item.variant)}" aria-label="Diminuir quantidade">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-qty="1" data-id="${item.id}" data-variant="${encodeURIComponent(item.variant)}" aria-label="Aumentar quantidade">+</button>
          </div>
          <button class="remove-item" type="button" data-remove="${item.id}" data-variant="${encodeURIComponent(item.variant)}">Remover</button>
        </div>
      </div>
    </article>`;
  }).join("");
  const subtotal = cart.reduce((sum,item)=>sum+getProduct(item.id).price*item.quantity,0);
  document.querySelector("#cartSubtotal").textContent = money(subtotal);
  updateCounts();
}
function openDrawer(){
  lastFocusedElement = document.activeElement;
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden","false");
  backdrop.hidden = false;
  document.body.classList.add("drawer-open");
  document.querySelector("#closeQuote").focus();
}
function closeDrawer(){
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden","true");
  backdrop.hidden = true;
  document.body.classList.remove("drawer-open");
  if(lastFocusedElement) lastFocusedElement.focus();
}
function showToast(message){
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove("show"),2200);
}
function addToCart(id,variant){
  const existing = cart.find(item=>item.id===id && item.variant===variant);
  if(existing) existing.quantity++;
  else cart.push({id,variant,quantity:1});
  saveCart();renderCart();showToast("Adicionado ao seu orçamento ✓");
}
function changeQuantity(id,variant,delta){
  const item=cart.find(entry=>entry.id===id && entry.variant===variant);
  if(!item) return;
  item.quantity+=delta;
  if(item.quantity<=0) cart=cart.filter(entry=>entry!==item);
  saveCart();renderCart();
}
function sendWhatsAppQuote(){
  if(!cart.length) return;
  const lines=cart.map(item=>{
    const product=getProduct(item.id);
    return `• ${item.quantity}x ${product.name}\n  Variação: ${item.variant}\n  Valor: ${money(product.price*item.quantity)}`;
  });
  const total=cart.reduce((sum,item)=>sum+getProduct(item.id).price*item.quantity,0);
  const message=[
    "Olá, Chris! Gostaria de solicitar um orçamento para estas peças:",
    "",
    ...lines,
    "",
    `Subtotal estimado: ${money(total)}`,
    "",
    "Poderia confirmar disponibilidade, prazo de produção e entrega? Obrigado(a)!"
  ].join("\n");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer");
}

document.querySelector("#categoryFilters").addEventListener("click",event=>{
  const button=event.target.closest("[data-category]");
  if(!button) return;
  activeCategory=button.dataset.category;
  document.querySelectorAll(".filter-chip").forEach(chip=>{
    const active=chip===button;
    chip.classList.toggle("is-active",active);
    chip.setAttribute("aria-pressed",String(active));
  });
  renderProducts();
});
productGrid.addEventListener("click",event=>{
  const variantButton=event.target.closest("[data-variant]");
  if(variantButton){
    const card=variantButton.closest(".product-card");
    card.querySelectorAll("[data-variant]").forEach(button=>button.setAttribute("aria-pressed",String(button===variantButton)));
    const product=getProduct(variantButton.dataset.product);
    const variant=product.variants[Number(variantButton.dataset.variant)];
    card.querySelector(`[data-selected-label="${product.id}"]`).textContent=variant.name;
    return;
  }
  const addButton=event.target.closest("[data-add]");
  if(addButton){
    const card=addButton.closest(".product-card");
    const selected=card.querySelector('[data-variant][aria-pressed="true"]');
    const product=getProduct(addButton.dataset.add);
    const variant=product.variants[Number(selected?.dataset.variant || 0)];
    addToCart(product.id,variant.name);
    addButton.textContent="Adicionado ✓";
    addButton.classList.add("added");
    setTimeout(()=>{addButton.textContent="Adicionar ao orçamento";addButton.classList.remove("added");},1300);
  }
});
drawerItems.addEventListener("click",event=>{
  const qty=event.target.closest("[data-qty]");
  const remove=event.target.closest("[data-remove]");
  if(qty) changeQuantity(qty.dataset.id,decodeURIComponent(qty.dataset.variant),Number(qty.dataset.qty));
  if(remove){
    const variant=decodeURIComponent(remove.dataset.variant);
    cart=cart.filter(item=>!(item.id===remove.dataset.remove && item.variant===variant));
    saveCart();renderCart();
  }
});
["openQuote","heroQuote","mobileQuote"].forEach(id=>document.getElementById(id).addEventListener("click",openDrawer));
document.querySelector("#closeQuote").addEventListener("click",closeDrawer);
backdrop.addEventListener("click",closeDrawer);
document.querySelector("#backToCatalog").addEventListener("click",()=>{closeDrawer();document.querySelector("#catalogo").scrollIntoView({behavior:"smooth"});});
document.querySelector("#sendQuote").addEventListener("click",sendWhatsAppQuote);
document.querySelector("#clearCart").addEventListener("click",()=>{cart=[];saveCart();renderCart();showToast("Sua seleção foi limpa.");});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape" && drawer.classList.contains("is-open")) closeDrawer();
  if(event.key==="Tab" && drawer.classList.contains("is-open")){
    const focusable=drawer.querySelectorAll('button:not([disabled]),a[href]');
    const first=focusable[0],last=focusable[focusable.length-1];
    if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus();}
  }
});
const menuToggle=document.querySelector("#menuToggle");
menuToggle.addEventListener("click",()=>{
  const open=menuToggle.getAttribute("aria-expanded")!=="true";
  menuToggle.setAttribute("aria-expanded",String(open));
  menuToggle.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");
  document.querySelector("#mainNav").classList.toggle("is-open",open);
});
document.querySelectorAll("#mainNav a").forEach(link=>link.addEventListener("click",()=>{
  menuToggle.setAttribute("aria-expanded","false");
  menuToggle.setAttribute("aria-label","Abrir menu");
  document.querySelector("#mainNav").classList.remove("is-open");
}));
document.querySelector("#currentYear").textContent=new Date().getFullYear();
renderProducts();
renderCart();
