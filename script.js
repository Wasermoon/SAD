// SPORT DROP — интерактивті элементтер
const menuToggle=document.getElementById('menuToggle');
const mainNav=document.getElementById('mainNav');
const toast=document.getElementById('toast');
const cartDrawer=document.getElementById('cartDrawer');
const drawerOverlay=document.getElementById('drawerOverlay');
const cartItemsElement=document.getElementById('cartItems');
const cartCountElement=document.getElementById('cartCount');
const cartTotalElement=document.getElementById('cartTotal');
const productModal=document.getElementById('productModal');
const modalTitle=document.getElementById('modalTitle');
const modalDescription=document.getElementById('modalDescription');
const modalAdd=document.getElementById('modalAdd');
const productPrices={'Whey Protein':18900,'Creatine Monohydrate':12500,'Daily Vitamins':9900,'Mass Gainer':21000};
const cart=[];
let activeModalProduct='';
let toastTimer;

function showToast(message){
  toast.textContent=message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('show'),2400);
}

// Мобильді навигация
menuToggle.addEventListener('click',()=>{
  const isOpen=mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded',String(isOpen));
  menuToggle.setAttribute('aria-label',isOpen?'Мәзірді жабу':'Мәзірді ашу');
});
mainNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded','false');
}));

// Өнімдерді санат және атау бойынша сүзу
const filters=document.querySelectorAll('.filter');
const productCards=document.querySelectorAll('.product-card');
const productSearch=document.getElementById('productSearch');
let currentFilter='all';
function filterProducts(){
  const query=productSearch.value.trim().toLowerCase();
  let visibleCount=0;
  productCards.forEach(card=>{
    const categoryMatches=currentFilter==='all'||card.dataset.category===currentFilter;
    const nameMatches=card.dataset.name.toLowerCase().includes(query);
    const visible=categoryMatches&&nameMatches;
    card.hidden=!visible;
    if(visible) visibleCount++;
  });
  document.getElementById('noResults').hidden=visibleCount!==0;
}
filters.forEach(button=>button.addEventListener('click',()=>{
  filters.forEach(item=>item.classList.remove('active'));
  button.classList.add('active');
  currentFilter=button.dataset.filter;
  filterProducts();
}));
productSearch.addEventListener('input',filterProducts);
document.getElementById('searchToggle').addEventListener('click',()=>{
  document.getElementById('searchField').scrollIntoView({behavior:'smooth',block:'center'});
  productSearch.focus({preventScroll:true});
});

// Себетке өнім қосу және себетті жаңарту
function addToCart(name){
  const existing=cart.find(item=>item.name===name);
  if(existing) existing.quantity++;
  else cart.push({name:name,price:productPrices[name]||0,quantity:1});
  renderCart();
  showToast(name+' себетке қосылды');
}
function renderCart(){
  const totalItems=cart.reduce((sum,item)=>sum+item.quantity,0);
  const totalPrice=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  cartCountElement.textContent=totalItems;
  cartTotalElement.textContent=totalPrice.toLocaleString('kk-KZ')+' ₸';
  if(!cart.length){
    cartItemsElement.innerHTML='<p class="empty-cart">Себет әзірге бос.</p>';
    return;
  }
  cartItemsElement.innerHTML=cart.map((item,index)=>
    '<div class="cart-item"><div><strong>'+item.name+'</strong><br><span>'+item.price.toLocaleString('kk-KZ')+' ₸ × '+item.quantity+'</span></div><div><button type="button" data-decrease="'+index+'" aria-label="Санын азайту">−</button> <button type="button" data-increase="'+index+'" aria-label="Санын көбейту">+</button></div></div>'
  ).join('');
}
document.querySelectorAll('[data-add]').forEach(button=>button.addEventListener('click',()=>addToCart(button.dataset.add)));
cartItemsElement.addEventListener('click',event=>{
  const increase=event.target.closest('[data-increase]');
  const decrease=event.target.closest('[data-decrease]');
  if(increase) cart[Number(increase.dataset.increase)].quantity++;
  if(decrease){
    const index=Number(decrease.dataset.decrease);
    cart[index].quantity--;
    if(cart[index].quantity<=0) cart.splice(index,1);
  }
  renderCart();
});
function openCart(){
  cartDrawer.classList.add('open');
  drawerOverlay.classList.add('show');
  cartDrawer.setAttribute('aria-hidden','false');
}
function closeCart(){
  cartDrawer.classList.remove('open');
  drawerOverlay.classList.remove('show');
  cartDrawer.setAttribute('aria-hidden','true');
}
document.getElementById('cartButton').addEventListener('click',openCart);
document.getElementById('closeCart').addEventListener('click',closeCart);
drawerOverlay.addEventListener('click',closeCart);

// Өнімді жылдам көру терезесі
document.querySelectorAll('[data-product]').forEach(button=>button.addEventListener('click',()=>{
  activeModalProduct=button.dataset.product;
  modalTitle.textContent=activeModalProduct;
  modalDescription.textContent=activeModalProduct+' — SPORT DROP каталогындағы өнім. Бағасы мен қолжетімділігі дүкенде нақтыланады.';
  productModal.classList.add('open');
  productModal.setAttribute('aria-hidden','false');
}));
function closeModal(){
  productModal.classList.remove('open');
  productModal.setAttribute('aria-hidden','true');
}
productModal.querySelectorAll('[data-close-modal]').forEach(button=>button.addEventListener('click',closeModal));
modalAdd.addEventListener('click',()=>{
  if(activeModalProduct) addToCart(activeModalProduct);
  closeModal();
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
    closeModal();
    closeCart();
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded','false');
  }
});

// Бұл демонстрациялық жобада төлем сервері қосылмаған
document.getElementById('checkoutButton').addEventListener('click',()=>{
  if(!cart.length) showToast('Алдымен себетке өнім қосыңыз');
  else showToast('Демо-нұсқа: тапсырыс рәсімдеу серверге қосылмаған');
});
renderCart();