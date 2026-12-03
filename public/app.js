const money = n => Number(n || 0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const $ = s => document.querySelector(s);
let products = [], cart = [], category = "Todos";
const drawer = $("#cart-drawer"), overlay = $("#cart-overlay");
$("#year").textContent = new Date().getFullYear();

async function loadProducts(){
  try{
    const r=await fetch("/api/products"); if(!r.ok) throw new Error("Falha ao carregar");
    products=await r.json(); renderFilters(); renderProducts();
  }catch(e){$("#product-grid").innerHTML="<p>Não foi possível carregar os produtos. Verifique se o servidor está iniciado.</p>";}
}
function renderFilters(){
  const cats=["Todos",...new Set(products.map(p=>p.category).filter(Boolean))];
  $("#category-filters").innerHTML=cats.map(c=>`<button class="filter ${c===category?"active":""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
}
function renderProducts(){
  const term=$("#product-search").value.toLowerCase();
  const list=products.filter(p=>(category==="Todos"||p.category===category)&&(`${p.name} ${p.description||""} ${p.category}`.toLowerCase().includes(term)));
  $("#product-total").textContent=`${list.length} produto(s)`;
  $("#product-grid").innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-image" aria-hidden="true">♡</div><div class="product-info"><span class="product-category">${escapeHtml(p.category||"Beleza")}</span><h3>${escapeHtml(p.name)}</h3><p>${escapeHtml(p.description||"Um cuidado especial para sua rotina.")}</p><div class="product-price">${money(p.price)}</div><button class="add-button" data-add="${p.id}">Adicionar à sacola</button></div></article>`).join(""):"<p>Nenhum produto encontrado.</p>";
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function total(){return cart.reduce((s,i)=>s+i.price*i.qty,0);}
function renderCart(){
  $("#cart-count").textContent=cart.reduce((s,i)=>s+i.qty,0);
  $("#cart-subtotal").textContent=money(total()); $("#checkout-total").textContent=money(total());
  $("#go-checkout").disabled=!cart.length;
  $("#cart-items").innerHTML=cart.length?cart.map(i=>`<div class="cart-line"><div><b>${escapeHtml(i.name)}</b><small>${money(i.price)} cada</small></div><div class="qty"><button data-dec="${i.id}" aria-label="Diminuir">−</button><span>${i.qty}</span><button data-inc="${i.id}" aria-label="Aumentar">+</button></div></div>`).join(""):'<p class="muted">Sua sacola está vazia.</p>';
}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
function openCart(){drawer.classList.add("open");overlay.classList.add("show");}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show");}
$("#category-filters").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(b){category=b.dataset.cat;renderFilters();renderProducts();}});
$("#product-search").addEventListener("input",renderProducts);
$("#product-grid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const p=products.find(x=>x.id===b.dataset.add);if(!p)return;const old=cart.find(x=>x.id===p.id);old?old.qty++:cart.push({...p,qty:1});renderCart();toast("Produto adicionado à sacola!");});
$("#cart-items").addEventListener("click",e=>{const inc=e.target.closest("[data-inc]"),dec=e.target.closest("[data-dec]");if(inc){const i=cart.find(x=>x.id===inc.dataset.inc);if(i)i.qty++;}if(dec){const i=cart.find(x=>x.id===dec.dataset.dec);if(i){i.qty--;if(i.qty<=0)cart=cart.filter(x=>x.id!==i.id);}}renderCart();});
$("#open-cart").addEventListener("click",openCart);$("#close-cart").addEventListener("click",closeCart);overlay.addEventListener("click",closeCart);
$("#go-checkout").addEventListener("click",()=>{closeCart();$("#checkout-overlay").classList.add("show");});
$("#close-checkout").addEventListener("click",()=>$("#checkout-overlay").classList.remove("show"));
$("#checkout-overlay").addEventListener("click",e=>{if(e.target.id==="checkout-overlay")e.currentTarget.classList.remove("show");});
$("#checkout-form").addEventListener("submit",async e=>{
  e.preventDefault();if(!cart.length)return;
  const btn=e.submitter;btn.disabled=true;$("#checkout-message").textContent="Enviando seu pedido...";
  const form=Object.fromEntries(new FormData(e.currentTarget).entries());
  try{
    const r=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({customer:form,items:cart.map(i=>({id:i.id,quantity:i.qty}))})});
    const data=await r.json();if(!r.ok)throw new Error(data.error||"Não foi possível enviar o pedido.");
    $("#checkout-message").textContent=`Pedido ${data.orderId} recebido! Guarde esse número para consultar.`;
    cart=[];renderCart();e.currentTarget.reset();toast("Pedido enviado com sucesso!");
    setTimeout(()=>{$("#checkout-overlay").classList.remove("show");$("#checkout-message").textContent="";},4500);
  }catch(err){$("#checkout-message").textContent=err.message;}finally{btn.disabled=false;}
});
$("#tracking-form").addEventListener("submit",async e=>{
  e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget).entries());$("#tracking-result").textContent="Consultando...";
  try{const r=await fetch(`/api/orders/${encodeURIComponent(f.orderId)}?email=${encodeURIComponent(f.email)}`);const d=await r.json();if(!r.ok)throw new Error(d.error||"Pedido não encontrado.");$("#tracking-result").textContent=`Status: ${d.status}${d.trackingCode?" · Rastreio: "+d.trackingCode:""}`;}catch(err){$("#tracking-result").textContent=err.message;}
});
renderCart();loadProducts();
