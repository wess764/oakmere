(function(){
var P=window.PRODUCTS,C=window.CATEGORIES,cat="All",q="",sort="feat",cur=null,size=null,cart=[],fav={};
try{cart=JSON.parse(sessionStorage.getItem("tw-cart"))||[]}catch(e){cart=[]}
var $=function(s){return document.querySelector(s)};
var money=function(n){return "$"+n};
var byId=function(id){return P.find(function(p){return p.id===id})};
// Photo logic: uses NAME.jpg if uploaded, else NAME.png, else the built-in NAME.svg illustration
var EXT=[".png",".svg"];
window.twfb=function(i){var k=+i.dataset.k||0;if(k<EXT.length){i.dataset.k=k+1;i.src=i.dataset.n+EXT[k]}};
var img=function(p,alt){return '<img src="'+p.image+'.jpg" data-n="'+p.image+'" onerror="twfb(this)" alt="'+alt+'">'};
var N=window.BRAND.name,TL=N.length*21;
var LOGO='<svg class="logo" viewBox="0 0 '+(38+TL)+' 40" role="img" aria-label="'+N+'"><path d="M14.5 3C3.5 9 1.5 20 14.5 34Z" fill="currentColor"/><path d="M17.5 3C28.5 9 30.5 20 17.5 34Z" fill="currentColor"/><text x="38" y="30" textLength="'+TL+'" lengthAdjust="spacingAndGlyphs" font-family="Helvetica Neue,Helvetica,Arial,sans-serif" font-weight="800" font-size="32" fill="currentColor">'+N+'</text></svg>';
document.title=N+" | Outfitters";
var HEART='<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
var BAG='<svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
var MAG='<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 16l5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
var tag=function(p){return p.tag?'<span class="tag">'+p.tag+'</span>':''};

$("#app").innerHTML=`
<div class="promo"><div class="mq">${[1,2,3,4,5,6,7,8].map(function(){return '<span>New Season Collection &bull; Everyday Essentials</span>'}).join("")}</div></div>
<header class="top"><div class="wrap bar">
 <button class="brand" data-go="top" aria-label="Home">${LOGO}</button>
 <nav class="nav" aria-label="Categories">${["All"].concat(C).map(function(c){return '<button data-cat="'+c+'">'+(c==="All"?"Shop All":c)+'</button>'}).join("")}</nav>
 <div class="tools"><label class="search">${MAG}<input id="q" type="search" placeholder="Search" aria-label="Search products"></label>
 <button class="bagbtn" data-open="bag" aria-label="Open shopping bag">${BAG}<b id="count">0</b></button></div>
</div></header>
<section class="hero"><div class="wrap hero-in">
 <div class="hero-copy"><h1>Made for the Weekend</h1><p class="lead">Soft layers, easy fits and everyday staples made for campus days, road trips and everything in between.</p><button class="btn" data-go="shop">Shop the Collection</button></div>
 <div class="hero-imgs">${[P[2],P[0],P[5]].map(function(p){return '<div>'+img(p,p.name)+'</div>'}).join("")}</div>
</div></section>
<main id="shop" class="wrap"><div class="shop-head"><h2 id="shop-title">Shop All</h2></div>
 <div class="tools2"><span id="shop-count"></span><label class="sortbox"><span>Sort by</span><select id="sort" aria-label="Sort products"><option value="feat">Featured</option><option value="lo">Price: Low to High</option><option value="hi">Price: High to Low</option></select></label></div>
 <div class="grid" id="grid"></div></main>
<footer class="foot"><div class="wrap foot-in">
 <div>${LOGO}<p class="about">Everyday outfitters. Designed for easy days, long weekends and everything in between.</p></div>
 <div><h4>Shop</h4>${C.map(function(c){return '<button data-cat="'+c+'">'+c+'</button>'}).join("")}</div>
 <div><h4>Customer Care</h4><p>Shipping &amp; Returns</p><p>Size Guide</p><p>Contact Us</p></div>
</div><p class="wrap copy">&copy; 2026 ${N} Outfitters. All rights reserved.</p></footer>
<div class="overlay" id="overlay" hidden></div>
<aside class="drawer" id="drawer" hidden aria-label="Shopping bag">
 <div class="d-head"><h3 id="bag-title">Shopping Bag (0 items)</h3><button class="close" data-close aria-label="Close bag">&times;</button></div>
 <div class="items" id="items"></div>
 <div class="d-foot"><div class="sub"><span>Subtotal</span><span id="subtotal">$0</span></div><button class="btn full" data-close>Continue Shopping</button><p class="note">This is a demo storefront. Checkout is not available.</p></div>
</aside>
<div class="modal" id="modal" hidden></div>
<div class="modal" id="pop" hidden><div class="popcard" role="dialog" aria-modal="true" aria-label="Welcome offer"><button class="close x" data-popclose aria-label="Close">&times;</button><p class="lbl">Welcome Offer</p><h3>10% Off Your First Order</h3><p>Use this code at checkout.</p><div class="code">WELCOME10</div><button class="btn full" data-popclose>Start Shopping</button></div></div>`;

function list(){
 var l=P.filter(function(p){return (cat==="All"||p.category===cat)&&(p.name+" "+p.category).toLowerCase().indexOf(q)>-1});
 if(sort==="lo")l=l.slice().sort(function(a,b){return a.price-b.price});
 if(sort==="hi")l=l.slice().sort(function(a,b){return b.price-a.price});
 return l;
}
function renderGrid(){
 var l=list();
 $("#shop-title").textContent=cat==="All"?"Shop All":cat;
 $("#shop-count").textContent=l.length+(l.length===1?" product":" products");
 $("#grid").innerHTML=l.map(function(p){return '<article class="card"><div class="ph"><button class="imgbtn" data-p="'+p.id+'" aria-label="View '+p.name+'">'+img(p,p.name)+'</button>'+tag(p)+'<button class="heart'+(fav[p.id]?' on':'')+'" data-heart="'+p.id+'" aria-label="Save to wishlist">'+HEART+'</button></div><div class="meta"><button class="nm" data-p="'+p.id+'">'+p.name+'</button><div class="price">'+money(p.price)+'</div><button class="qa" data-p="'+p.id+'">Add to Bag</button></div></article>'}).join("")||'<p class="empty">No products found.</p>';
 document.querySelectorAll(".nav [data-cat]").forEach(function(b){b.setAttribute("aria-current",b.dataset.cat===cat)});
}
function renderModal(){
 var p=cur;
 $("#modal").innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${p.name}"><button class="close x" data-close aria-label="Close">&times;</button>
 <div class="m-img">${img(p,p.name)}</div>
 <div class="m-info">${tag(p)}<h3>${p.name}</h3><p class="price">${money(p.price)}</p><p class="desc">${p.description}</p>
 <p class="lbl">Size</p><div class="sizes">${p.sizes.map(function(s){return '<button class="size'+(s===size?' on':'')+'" data-size="'+s+'">'+s+'</button>'}).join("")}</div>
 <p class="warn" id="warn"></p><button class="btn full" data-add>Add to Bag</button>
 <ul class="det">${p.details.map(function(d){return '<li>'+d+'</li>'}).join("")}</ul></div></div>`;
}
function save(){try{sessionStorage.setItem("tw-cart",JSON.stringify(cart))}catch(e){}}
function renderCart(){
 var n=0,t=0;
 var rows=cart.map(function(i){var p=byId(i.id);n+=i.qty;t+=p.price*i.qty;
  return '<div class="item">'+img(p,"")+'<div><div class="nm">'+p.name+'</div><div class="lbl">Size: '+i.size+'</div><div class="price">'+money(p.price)+'</div><div class="qty"><button data-q="'+i.id+'|'+i.size+'|-1" aria-label="Decrease quantity">&minus;</button><span>'+i.qty+'</span><button data-q="'+i.id+'|'+i.size+'|1" aria-label="Increase quantity">+</button><button class="rm" data-rm="'+i.id+'|'+i.size+'">Remove</button></div></div></div>'}).join("");
 $("#count").textContent=n;
 $("#bag-title").textContent="Shopping Bag ("+n+(n===1?" item":" items")+")";
 $("#items").innerHTML=rows||'<p class="empty">Your bag is empty.</p>';
 $("#subtotal").textContent=money(t);
 save();
}
function lock(){document.body.classList.toggle("lock",!$("#modal").hidden||!$("#drawer").hidden||!$("#pop").hidden)}
function closeAll(){$("#pop").hidden=true;$("#modal").hidden=true;$("#drawer").hidden=true;$("#overlay").hidden=true;lock()}
function openCart(){$("#modal").hidden=true;$("#drawer").hidden=false;$("#overlay").hidden=false;lock()}

document.addEventListener("input",function(e){
 if(e.target.id==="q"){q=e.target.value.toLowerCase().trim();renderGrid()}
 if(e.target.id==="sort"){sort=e.target.value;renderGrid()}
});
document.addEventListener("click",function(e){
 var el=e.target;
 if(el.id==="modal"||el.id==="overlay"||el.id==="pop")return closeAll();
 var t=el.closest("[data-cat],[data-go],[data-open],[data-close],[data-popclose],[data-p],[data-heart],[data-add],[data-size],[data-q],[data-rm]");
 if(!t)return;
 var d=t.dataset;
 if(d.cat){cat=d.cat;renderGrid();$("#shop").scrollIntoView()}
 else if(d.go==="top"){cat="All";renderGrid();window.scrollTo(0,0)}
 else if(d.go==="shop"){$("#shop").scrollIntoView()}
 else if(d.open){openCart()}
 else if("close" in d){closeAll()}
 else if("popclose" in d){closeAll()}
 else if(d.heart){fav[d.heart]=!fav[d.heart];t.classList.toggle("on")}
 else if(d.p){cur=byId(d.p);size=cur.sizes.length===1?cur.sizes[0]:null;renderModal();$("#modal").hidden=false;lock()}
 else if(d.size){size=d.size;renderModal()}
 else if("add" in d){
  if(!size){$("#warn").textContent="Please select a size.";return}
  var ex=cart.find(function(i){return i.id===cur.id&&i.size===size});
  if(ex){ex.qty++}else{cart.push({id:cur.id,size:size,qty:1})}
  renderCart();openCart();
 }
 else if(d.q){var a=d.q.split("|");var it=cart.find(function(i){return i.id===a[0]&&i.size===a[1]});
  it.qty+=Number(a[2]);if(it.qty<1)cart=cart.filter(function(i){return i!==it});renderCart()}
 else if(d.rm){var b=d.rm.split("|");cart=cart.filter(function(i){return !(i.id===b[0]&&i.size===b[1])});renderCart()}
});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll()});
renderGrid();renderCart();
// Welcome-offer popup: identical in both stores, shown ONCE per browser tab session.
var POPUP_DELAY=15; // seconds after the page loads (change this number to adjust timing)
function showPop(){
 var seen=false;try{seen=sessionStorage.getItem("tw-pop")}catch(e){}
 if(seen)return;
 if(!$("#modal").hidden||!$("#drawer").hidden){setTimeout(showPop,3000);return}
 $("#pop").hidden=false;lock();
 try{sessionStorage.setItem("tw-pop","1")}catch(e){}
}
setTimeout(showPop,POPUP_DELAY*1000);
})();
