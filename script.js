'use strict';
// Set this to a shop-owned WhatsApp number (country code + number, digits only)
// only after the owner's permission. Blank keeps the checkout as a local enquiry.
const BUSINESS_WHATSAPP = '';
const products = [
{id:'pastel',name:'Pastel Garden Flowers',price:null,photo:'pastel',occasion:['Garden flowers','Everyday'],description:'Delicate clusters of pale blue and pink flowers.',uploaded:true},
{id:'waterlily',name:'Pink Water Lily',price:null,photo:'waterlily',occasion:['Garden flowers','Celebration'],description:'A soft pink bloom with a bright golden centre.',uploaded:true},
{id:'white',name:'White Garden Flowers',price:null,photo:'white',occasion:['Garden flowers','Celebration'],description:'Layered ivory-white petals with green foliage.',uploaded:true},
{id:'purple',name:'Purple Star Flowers',price:null,photo:'purple',occasion:['Garden flowers','Everyday'],description:'Violet star-shaped blooms with delicate veins.',uploaded:true},
{id:'meadow',name:'Mixed Garden Flowers',price:null,photo:'meadow',occasion:['Garden flowers','Birthday'],description:'A colourful combination of coral, gold and purple flowers.',uploaded:true},
{id:'coral',name:'Coral & Cream Flower',price:null,photo:'coral',occasion:['Garden flowers','Romance'],description:'A single coral and cream bloom with a golden centre.',uploaded:true},
{id:'blush',name:'Blush & Bloom',price:599,photo:'blush',occasion:['Birthday','Romance'],description:'Soft pink roses with delicate white accents.'},
{id:'rose',name:'Classic Red Roses',price:699,photo:'rose',occasion:['Romance','Celebration'],description:'Rich red blooms for a heartfelt gesture.'},
{id:'sun',name:'Sunshine Bouquet',price:499,photo:'sun',occasion:['Birthday','Everyday'],description:'Cheerful golden sunflowers and fresh greenery.'},
{id:'lily',name:'White Garden',price:899,photo:'lily',occasion:['Celebration','Everyday'],description:'Elegant white lilies and roses.'},
{id:'peach',name:'Peach Meadow',price:549,photo:'peach',occasion:['Birthday','Celebration'],description:'A joyful mix of soft peach and pink flowers.'},
{id:'lavender',name:'Lavender Dream',price:749,photo:'lavender',occasion:['Romance','Everyday'],description:'Purple and white blooms with leafy accents.'}
];
const money = n => '₹'+n.toLocaleString('en-IN');
const priceLabel = p => p.price === null ? 'Price on request' : money(p.price);
const byId = id => products.find(p=>p.id===id);
const $ = id => document.getElementById(id);
let category='All', sort='featured', cart={};
try{const saved=JSON.parse(localStorage.getItem('victory-cart-v1')||'{}');for(const p of products){const n=saved?.[p.id];if(Number.isInteger(n)&&n>0)cart[p.id]=Math.min(n,99)}}catch{}
const counts=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const subtotal=()=>products.reduce((a,p)=>a+(p.price??0)*(cart[p.id]||0),0);
function persist(){try{localStorage.setItem('victory-cart-v1',JSON.stringify(cart))}catch{}}
function setQuantity(id,n){if(!byId(id))return;if(n<=0)delete cart[id];else cart[id]=Math.min(99,n);persist();renderCart()}
let toastTimer;
function toast(msg){$('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',2500)}
function renderProducts(){
 let visible=products.filter(p=>category==='All'||p.occasion.includes(category));
 if(sort==='low')visible.sort((a,b)=>(a.price??Infinity)-(b.price??Infinity));
 if(sort==='high')visible.sort((a,b)=>(b.price??-Infinity)-(a.price??-Infinity));
 $('results-count').textContent=visible.length+' flowers and arrangements';
 $('products').innerHTML=visible.map(p=>`<article class="product"><div class="photo photo-${p.photo}" role="img" aria-label="${p.uploaded ? 'Photo of' : 'Illustrative bouquet:'} ${p.name}"></div><div class="product-content"><p class="product-type">${p.occasion.join(' · ')}</p><h3>${p.name}</h3><p class="product-desc">${p.description}</p><div class="product-bottom"><span class="price">${priceLabel(p)}</span><button class="add" data-add="${p.id}" aria-label="Add ${p.name} to bag">Add to bag</button></div></div></article>`).join('');
 document.querySelectorAll('[data-filter]').forEach(b=>{const active=b.dataset.filter===category;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))})
}
function renderCart(){
 $('count').textContent=counts();
 $('open-cart').setAttribute('aria-label','Open shopping bag, '+counts()+' items');
 $('cart-items').innerHTML=products.filter(p=>cart[p.id]).map(p=>`<div class="cart-row"><div class="photo photo-${p.photo}" aria-hidden="true"></div><div><strong>${p.name}</strong><small>${p.price===null?'Price on request':money(p.price)+' each'}</small><div class="qty"><button data-qty="${p.id}" data-change="-1" aria-label="Decrease ${p.name} quantity">−</button><span>${cart[p.id]}</span><button data-qty="${p.id}" data-change="1" aria-label="Increase ${p.name} quantity">+</button><button class="remove" data-remove="${p.id}" aria-label="Remove ${p.name}">Remove</button></div></div><strong>${p.price===null?'To confirm':money(p.price*cart[p.id])}</strong></div>`).join('')||'<p class="empty-cart">Your bag is empty. Browse the collection to add your favourite flowers.</p>';
 $('total').textContent=money(subtotal());
 $('quote-note').hidden=!products.some(p=>p.price===null&&cart[p.id]);
 $('copy-order').disabled=!counts();$('download-order').disabled=!counts();
 updateWhatsApp();$('cart-feedback').textContent='';
}
function orderText(){
 let lines=products.filter(p=>cart[p.id]).map(p=>p.name+' × '+cart[p.id]+' — '+(p.price===null?'Price on request':money(p.price*cart[p.id])));
 const note=$('note').value.trim();
 return ['Victory flower enquiry','',...lines,'','Estimated subtotal of priced items: '+money(subtotal()),products.some(p=>p.price===null&&cart[p.id])?'Additional unpriced items require a quote.':'',note?'Request: '+note:'','Please confirm availability, final price and collection/delivery arrangements.'].filter((line,i,arr)=>line||arr[i-1]).join('\n');
}
function updateWhatsApp(){
 const button=$('whatsapp');
 const valid=/^[1-9][0-9]{7,14}$/.test(BUSINESS_WHATSAPP);
 button.hidden=!valid||!counts();
 if(valid&&counts())button.href='https://wa.me/'+BUSINESS_WHATSAPP+'?text='+encodeURIComponent(orderText());else button.removeAttribute('href');
}
function openCart(){renderCart();if(!$('cart').open)$('cart').showModal()}
$('products').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b){const p=byId(b.dataset.add);if((cart[p.id]||0)>=99){toast('Maximum quantity reached');return}setQuantity(p.id,(cart[p.id]||0)+1);toast(p.name+' added to your bag')}});
$('filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b){category=b.dataset.filter;renderProducts()}});
document.querySelectorAll('[data-occasion]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.occasion;renderProducts();$('collection').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}));
$('sort').addEventListener('change',()=>{sort=$('sort').value;renderProducts()});
$('cart-items').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.qty){const id=b.dataset.qty;setQuantity(id,(cart[id]||0)+Number(b.dataset.change));const target=[...$('cart-items').querySelectorAll('[data-qty]')].find(x=>x.dataset.qty===id&&x.dataset.change===b.dataset.change);(target||$('close-cart')).focus()}else if(b.dataset.remove){setQuantity(b.dataset.remove,0);$('close-cart').focus()}});
$('open-cart').addEventListener('click',openCart);$('footer-cart').addEventListener('click',openCart);
$('close-cart').addEventListener('click',()=>$('cart').close());
$('cart').addEventListener('click',e=>{if(e.target===$('cart')){const r=$('cart').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('cart').close()}});
$('note').addEventListener('input',updateWhatsApp);
$('copy-order').addEventListener('click',async()=>{if(!counts())return;try{await navigator.clipboard.writeText(orderText());$('cart-feedback').textContent='Enquiry copied. Share it with the shop to confirm your order.'}catch{$('cart-feedback').textContent='Clipboard is unavailable. Use Download order enquiry instead.'}});
$('download-order').addEventListener('click',()=>{if(!counts())return;const url=URL.createObjectURL(new Blob([orderText()],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='victory-order-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('cart-feedback').textContent='Enquiry downloaded. No order has been placed.'});
$('menu').addEventListener('click',()=>{const open=$('nav-links').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open))});
$('nav-links').addEventListener('click',e=>{if(e.target.matches('a')){$('nav-links').classList.remove('open');$('menu').setAttribute('aria-expanded','false')}});
renderProducts();renderCart();
