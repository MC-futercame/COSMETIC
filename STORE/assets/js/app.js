const products=[
  {id:1,name:'Sérum éclat botanique',type:'Sérum visage · 30 ml',price:34,img:'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',badge:'Best-seller'},
  {id:2,name:'Crème nuage hydratante',type:'Crème visage · 50 ml',price:29,img:'https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=600&q=80'},
  {id:3,name:'Huile sèche solaire',type:'Corps · 100 ml',price:25,img:'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',badge:'Nouveau'},
  {id:4,name:'Baume lèvres miel',type:'Soin lèvres · 15 ml',price:12,img:'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=600&q=80'},
  {id:5,name:"Huile d'argan pure",type:'Soin visage, corps & cheveux',price:0,priceLabel:'Prix sur demande',img:'assets/images/huile-argan.jfif',badge:'Nouveau'},
  {id:6,name:'Beurre de karité naturel',type:'Soin corps nourrissant',price:0,priceLabel:'Prix sur demande',img:'assets/images/karite-argan.jfif',badge:'Nouveau'},
  {id:7,name:"Crème soin à l'huile d'argan",type:'Soin hydratant corps',price:0,priceLabel:'Prix sur demande',img:'assets/images/karite-argan.jfif'},
  {id:8,name:'Rituel corps douceur',type:'Coffret soin corps',price:0,priceLabel:'Prix sur demande',img:'assets/images/rituel-corps.jfif'}
];
let cart=JSON.parse(localStorage.getItem('soussproduit-cart')||'[]');
let favorites=JSON.parse(localStorage.getItem('soussproduit-favs')||'[]');
const grid=document.querySelector('#product-grid');
const euro=n=>n.toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const total=()=>cart.reduce((sum,item)=>sum+(products.find(p=>p.id===item.id)?.price||0)*item.qty,0);
const totalLabel=()=>cart.some(item=>products.find(p=>p.id===item.id)?.priceLabel)?'Prix à confirmer':euro(total());
// Remplacez ce numéro par le WhatsApp Business de soussproduit (format pays + numéro, sans + ni espaces).
const WHATSAPP_SELLER_NUMBER='212696640278';

function renderProducts(list=products){
  grid.innerHTML=list.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.img}" alt="${p.name}">${p.badge?`<span class="badge">${p.badge}</span>`:''}<button class="favorite ${favorites.includes(p.id)?'active':''}" data-fav="${p.id}" aria-label="Ajouter aux favoris">♡</button></div><div class="product-info"><p>${p.type}</p><div class="product-line"><span>${p.name}</span><b>${p.priceLabel||euro(p.price)}</b></div><button class="add-btn" data-add="${p.id}">Ajouter au sac</button></div></article>`).join('')||'<p>Aucun produit ne correspond à votre recherche.</p>';
}
function save(){localStorage.setItem('soussproduit-cart',JSON.stringify(cart));localStorage.setItem('soussproduit-favs',JSON.stringify(favorites));}
function renderCart(){
  const items=cart.map(i=>({...products.find(p=>p.id===i.id),qty:i.qty}));
  const count=items.reduce((n,i)=>n+i.qty,0);
  document.querySelector('#cart-count').textContent=count;
  document.querySelector('#cart-title-count').textContent=`(${count})`;
  document.querySelector('#cart-total').textContent=totalLabel();
  document.querySelector('#payment-total').textContent=totalLabel();
  document.querySelector('#cart-items').innerHTML=items.length?items.map(i=>`<div class="cart-row"><img src="${i.img}" alt="${i.name}"><div><p>${i.name}</p><small>Quantité : <button data-change="${i.id}" data-delta="-1" aria-label="Réduire">−</button> ${i.qty} <button data-change="${i.id}" data-delta="1" aria-label="Augmenter">+</button></small><br><button data-remove="${i.id}">Retirer</button></div><b>${i.priceLabel||euro(i.price*i.qty)}</b></div>`).join(''):'<p class="empty">Votre sac est encore vide.</p>';
}
function toggleCart(open){document.querySelector('.cart-panel').classList.toggle('open',open);document.querySelector('.overlay').classList.toggle('show',open);}
function togglePayment(open){document.querySelector('.payment-modal').classList.toggle('open',open);}
function flash(message){const toast=document.querySelector('.toast');toast.textContent=message;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2400);}

document.addEventListener('click',e=>{
  const id=Number(e.target.dataset.add);if(id){const item=cart.find(i=>i.id===id);item?item.qty++:cart.push({id,qty:1});save();renderCart();flash('Ajouté à votre sac');}
  const fav=Number(e.target.dataset.fav);if(fav){favorites=favorites.includes(fav)?favorites.filter(i=>i!==fav):[...favorites,fav];save();renderProducts();}
  const change=Number(e.target.dataset.change);if(change){const item=cart.find(i=>i.id===change);item.qty+=Number(e.target.dataset.delta);if(item.qty<1)cart=cart.filter(i=>i.id!==change);save();renderCart();}
  const remove=Number(e.target.dataset.remove);if(remove){cart=cart.filter(i=>i.id!==remove);save();renderCart();}
  if(e.target.closest('.bag-btn'))toggleCart(true);
  if(e.target.closest('.close-cart')||e.target.classList.contains('overlay'))toggleCart(false);
  if(e.target.closest('.checkout')){if(!cart.length){flash('Ajoutez un produit avant de payer.');return;}toggleCart(false);togglePayment(true);}
  if(e.target.closest('.close-payment'))togglePayment(false);
  if(e.target.closest('.search-toggle'))document.querySelector('.search-bar').classList.toggle('active');
});
document.querySelector('#search').addEventListener('input',e=>renderProducts(products.filter(p=>(p.name+p.type).toLowerCase().includes(e.target.value.toLowerCase()))));
document.querySelector('#newsletter-form').addEventListener('submit',e=>{e.preventDefault();e.target.innerHTML='<p>Merci, vous faites désormais partie du cercle soussproduit.</p>';});
document.querySelector('#payment-form').addEventListener('submit',e=>{
  e.preventDefault();
  const data=new FormData(e.target),order=`SP-${Date.now().toString().slice(-6)}`;
  const lines=cart.map(item=>{const product=products.find(p=>p.id===item.id);return `- ${product.name} × ${item.qty} : ${product.priceLabel||euro(product.price*item.qty)}`;});
  const message=[`Bonjour soussproduit, je souhaite commander (${order}).`,'','Produits :',...lines,'',`Total : ${totalLabel()}`,'',`Nom : ${data.get('name')}`,`Téléphone : ${data.get('phone')}`,`E-mail : ${data.get('email')}`,`Adresse : ${data.get('address')}`].join('\n');
  window.open(`https://wa.me/${WHATSAPP_SELLER_NUMBER}?text=${encodeURIComponent(message)}`,'_blank','noopener');
  cart=[];save();renderCart();togglePayment(false);e.target.reset();flash('Votre demande de commande est prête sur WhatsApp.');
});
renderProducts();renderCart();
