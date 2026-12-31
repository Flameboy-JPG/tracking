// Flame Cane Store — 300 demo canes, Amazon-style flame themed. No backend yet.
const $=id=>document.getElementById(id);
const themes=[
 ['Inferno','🔥','#1a0b06','#ff6a00'],['Ember','🌋','#2b1006','#f97316'],['Phoenix','🦅','#431407','#ef4444'],
 ['Ocean','🌊','#082f49','#22d3ee'],['Galaxy','🌌','#1e1b4b','#f472b6'],['Forest','🌲','#052e16','#4ade80'],
 ['Gold','👑','#292524','#f59e0b'],['Candy','🍭','#831843','#a3e635'],['Arctic','❄️','#0c4a6e','#e0f2fe'],
 ['Royal','💜','#3b0764','#c084fc'],['Carbon','🖤','#111827','#9ca3af'],['Sunset','🌅','#7c2d12','#fbbf24'],
 ['Neon','💚','#052e2b','#2dd4bf'],['Ruby','♦️','#4c0519','#fb7185'],['Sapphire','💎','#172554','#60a5fa'],
 ['Tiger','🐯','#431407','#fb923c'],['Dragon','🐉','#052e16','#facc15'],['Lightning','⚡','#1e293b','#fde047'],
 ['Rose','🌹','#500724','#fda4af'],['Midnight','🌙','#020617','#818cf8']];
const models=['X1','X2','Pro','Max','Ultra','Air','Plus','Prime','Elite','Nova','Pulse','Echo','Vibe','Core','Flex'];
const featureSets={
 nosim:['Obstacle sensors','Vibration warnings','Voice assistant','Music','SOS','USB-C charging'],
 sim:['Obstacle sensors','SIM calls + texts','GPS live tracking','Voice assistant','Music','SOS'],
 advanced:['Camera AI','Obstacle sensors','SIM calls + texts','GPS','Fingerprint','Voice assistant','Music','SOS']};
const products=[];
for(let i=0;i<300;i++){
 const theme=themes[i%themes.length];
 const type=i%3===0?'nosim':i%3===1?'sim':'advanced';
 const base=type==='nosim'?49.99:type==='sim'?59.99:69.99;
 const price=+(base+((i*7)%5)).toFixed(2);
 products.push({
  id:i+1,type,theme:theme[0],emoji:theme[1],
  name:`Flame ${theme[0]} ${models[i%models.length]} Smart Cane ${theme[1]} — ${type==='nosim'?'No SIM, Wi-Fi + Hotspot':type==='sim'?'SIM Calls, Texts + GPS Tracking':'Advanced Camera AI + Fingerprint'}`,
  price,listPrice:+(price*1.45).toFixed(2),
  rating:+(4.2+((i*13)%8)/10).toFixed(1),reviews:120+((i*137)%4800),
  bought:100+((i*31)%900),stock:3+((i*17)%40),
  colors:{handle:theme[2],body:theme[2],accent:theme[3],tip:theme[2]},
  features:featureSets[type],
  material:['PETG','Carbon Fiber','Aluminum','Fiberglass'][i%4],
  length:i%5===0?'130 cm tall adult':'120 cm adult'
 });
}
let cart=JSON.parse(localStorage.getItem('flame_cart')||'[]');
let shown=48,current=null,editColors=null;
function money(n){return '$'+n.toFixed(2);}
function stars(r){const full=Math.round(r);return '★'.repeat(full)+'☆'.repeat(5-full);}
function caneSVG(c,cls=''){
 return `<svg class="${cls}" viewBox="0 0 200 520" xmlns="http://www.w3.org/2000/svg">
 <path d="M118 38a34 34 0 1 0 34 34" fill="none" stroke="${c.handle}" stroke-width="24" stroke-linecap="round"/>
 <rect x="104" y="62" width="28" height="390" rx="14" fill="${c.body}"/>
 <rect x="100" y="118" width="36" height="18" rx="8" fill="${c.accent}"/>
 <rect x="100" y="238" width="36" height="18" rx="8" fill="${c.accent}"/>
 <rect x="100" y="358" width="36" height="18" rx="8" fill="${c.accent}"/>
 <circle cx="118" cy="190" r="13" fill="#0ea5e9" stroke="${c.accent}" stroke-width="5"/>
 <circle cx="118" cy="88" r="9" fill="${c.accent}"/>
 <rect x="102" y="442" width="32" height="58" rx="14" fill="${c.tip}"/>
 <rect x="100" y="486" width="36" height="14" rx="7" fill="${c.accent}"/></svg>`;
}
$('heroArt').innerHTML=caneSVG({handle:'#11141c',body:'#1f2937',accent:'#ff6a00',tip:'#11141c'});
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600);}
function saveCart(){localStorage.setItem('flame_cart',JSON.stringify(cart));$('cartCount').textContent=cart.reduce((a,x)=>a+x.qty,0);}
function filtered(){
 const q=$('searchInput').value.toLowerCase();
 const cat=document.querySelector('input[name=cat]:checked').value;
 const maxP=+document.querySelector('input[name=price]:checked').value;
 const minR=+document.querySelector('input[name=rating]:checked').value;
 const feats=[...document.querySelectorAll('.feat:checked')].map(x=>x.value);
 let list=products.filter(p=>
   (cat==='all'||p.type===cat||(cat==='deal'&&p.price<60))&&p.price<=maxP&&p.rating>=minR&&
   feats.every(f=>p.features.join(' ').includes(f))&&
   (!q||p.name.toLowerCase().includes(q)||p.theme.toLowerCase().includes(q)));
 const sort=$('sortSel').value;
 if(sort==='low')list.sort((a,b)=>a.price-b.price);
 if(sort==='high')list.sort((a,b)=>b.price-a.price);
 if(sort==='rating')list.sort((a,b)=>b.rating-a.rating);
 if(sort==='reviews')list.sort((a,b)=>b.reviews-a.reviews);
 return list;
}
function render(){
 const list=filtered();
 $('resultCount').innerHTML=`<strong>${list.length}</strong> results for <strong>"smart cane"</strong>`;
 $('productGrid').innerHTML=list.slice(0,shown).map(p=>`
 <article class="card">
   ${p.price<55?'<span class="badge">Limited time deal</span>':p.type==='advanced'?'<span class="badge" style="background:#e77600">Advanced</span>':'<span class="badge" style="background:#007600">Flame Fast</span>'}
   <div class="img" onclick="openProduct(${p.id})">${caneSVG(p.colors)}</div>
   <h3 onclick="openProduct(${p.id})">${p.name}</h3>
   <div><span class="stars">${stars(p.rating)}</span> <span class="rating-num">${p.rating} (${p.reviews.toLocaleString()})</span></div>
   <p class="tags">${p.bought}+ bought in past month</p>
   <div><span class="price"><sup>$</sup>${Math.floor(p.price)}<sup>${String(Math.round(p.price%1*100)).padStart(2,'0')}</sup></span>
   <span class="list-price">List: ${money(p.listPrice)}</span></div>
   <p class="delivery">FREE delivery <b>Tomorrow</b><br>Or fastest delivery Today</p>
   <p class="tags">${p.features.slice(0,4).join(' · ')}</p>
   <button class="btn orange" onclick="addToCart(${p.id})">Add to Cart</button>
 </article>`).join('')||'<p>No canes match. Try clearing filters.</p>';
 $('loadMore').style.display=list.length>shown?'block':'none';
}
document.querySelectorAll('.filters input').forEach(el=>el.onchange=()=>{shown=48;render();});
$('sortSel').onchange=render;
$('searchBtn').onclick=()=>{shown=48;render();$('results').scrollIntoView({behavior:'smooth'});};
$('searchInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('searchBtn').click();});
$('loadMore').onclick=()=>{shown+=48;render();};
window.filterCat=function(cat){
 if(cat==='deal'){document.querySelector('input[name=cat][value=all]').checked=true;
   document.querySelector('input[name=price][value="65"]').checked=true;}
 else document.querySelector(`input[name=cat][value=${cat}]`).checked=true;
 shown=48;goHome();render();$('results').scrollIntoView({behavior:'smooth'});
};
window.priceFilter=function(p){document.querySelector(`input[name=price][value="${p}"]`).checked=true;shown=48;render();$('results').scrollIntoView({behavior:'smooth'});};
function showView(v){
 $('homeView').hidden=v!=='home';$('productView').hidden=v!=='product';
 $('builderView').hidden=v!=='builder';$('cartView').hidden=v!=='cart';scrollTo(0,0);
}
window.goHome=function(e){if(e)e.preventDefault();showView('home');};
window.addToCart=function(id,qty=1,colors=null,name=null,price=null){
 const p=products.find(x=>x.id===id);
 const item={key:Date.now()+Math.random(),id,name:name||p.name,price:price??p.price,qty,colors:colors||p.colors};
 cart.push(item);saveCart();toast('Added to Cart ✓');
};
function essay(p){
 return `<p>The ${p.name} was designed for one simple reason: independence should feel powerful, not complicated. A traditional cane tells you what your hand can feel. This cane adds a second layer of awareness. Ultrasonic sensors watch the path ahead many times every second, and the handle vibrates instantly when something is too close — before you reach it, before you trip, before a small obstacle becomes a big problem. ${p.type==='advanced'?'The mini camera in the exact middle of the cane then identifies what the sensors found, speaking words like person, chair, door, bicycle or stairs, so you do not just know something is there, you know what it is.':''}</p>
 <p>Voice is at the center of the experience. Ask for directions to a saved place, set a reminder, play music, check the time, or start a conversation with the built-in assistant. ${p.type==='nosim'?'This No-SIM model connects through home Wi-Fi or a phone hotspot for online features, while safety warnings, reminders and music keep working offline. That keeps the price lower with no monthly plan.':'The built-in SIM gives the cane its own connection for calls, texts, live location and online voice features away from Wi-Fi, so family can check the map and the cane can call for help on its own.'} GPS guidance works outdoors with saved places like home and school, and the companion tracking page shows the last updated location.</p>
 <p>Every part was chosen to fit inside the cane: battery, charging board, wires, speaker, microphone, sensors${p.type==='advanced'?', camera and fingerprint reader':''}. There is no outside box and no hanging cable. USB-C charging is hidden under a snap cover, the tip is replaceable, and the sections twist-lock together by hand with strong collars, so assembly and repair do not need tools. The ${p.theme} theme is not just decoration — high-contrast accent rings make the cane easier to see, and you can edit every color on this page before adding it to your cart.</p>
 <p>Honesty matters as much as features. GPS works outdoors, not perfectly indoors. Camera AI aims for at least 90 out of 100 correct in outdoor tests, and sensors plus vibration always warn first so safety never depends on one guess. Battery life is tested in real use rather than promised on a box. That is the philosophy behind all 300 designs in this store: real help, clear limits, and a cane that looks as strong as it feels. Choose the ${p.theme} if you want ${p.type==='advanced'?'the most advanced protection we offer':p.type==='sim'?'connected safety with calls and live tracking':'essential smart safety at the lowest price'} — then make it yours with your own colors.</p>`;
}
window.openProduct=function(id){
 current=products.find(p=>p.id===id);editColors={...current.colors};
 const p=current;
 $('productView').innerHTML=`<div class="product">
 <p class="crumb"><button onclick="goHome()">Home</button> › Smart Canes › ${p.theme} › ${p.type==='nosim'?'No SIM':p.type==='sim'?'SIM':'Advanced'}</p>
 <div class="p-layout">
  <div class="thumbs">${[0,1,2,3].map(i=>`<button onclick="thumb(${i})">${caneSVG(p.colors)}</button>`).join('')}</div>
  <div class="p-img" id="pImg">${caneSVG(editColors)}</div>
  <div class="p-info">
   <h1>${p.name}</h1><a href="#">Visit the Flame Cane Store</a>
   <p><span class="stars">${stars(p.rating)}</span> <span class="rating-num">${p.rating} · ${p.reviews.toLocaleString()} ratings</span> · ${p.bought}+ bought in past month</p>
   <hr><p><span class="discount">-${Math.round((1-p.price/p.listPrice)*100)}%</span> <span class="p-price">${money(p.price)}</span></p>
   <p>List Price: <span class="list-price">${money(p.listPrice)}</span><br>FREE Returns · FREE delivery Tomorrow</p>
   <p><label><input type="checkbox" id="coupon"> Apply $5 coupon</label></p>
   <h3>Edit this cane — change its colors</h3>
   <div class="color-row">${['handle','body','accent','tip'].map(k=>`<label>${k}<input type="color" value="${editColors[k]}" oninput="editColor('${k}',this.value)"></label>`).join('')}</div>
   <p>Style: <strong>${p.theme} ${p.emoji}</strong> · Material: <strong>${p.material}</strong> · Size: <strong>${p.length}</strong></p>
   <h3>About this item</h3><ul>${p.features.map(f=>`<li>${f}</li>`).join('')}
   <li>Everything inside the cane — battery, wires, speaker, USB-C charging</li>
   <li>Hand assembly: push, twist, lock. No tools.</li>
   <li>Replaceable tip and snap-on covers</li></ul>
  </div>
  <div class="buy-box">
   <p class="p-price">${money(p.price)}</p>
   <p>FREE delivery <strong>Tomorrow</strong><br>Order within <strong>6 hrs 12 mins</strong></p>
   <p>Deliver to Jersey City 07302</p>
   <p class="${p.stock>5?'in-stock':'out'}">${p.stock>5?'In Stock':'Only '+p.stock+' left in stock — order soon'}</p>
   <label>Quantity <select class="qty" id="qty">${[1,2,3,4,5].map(n=>`<option>${n}</option>`).join('')}</select></label>
   <button class="btn orange" onclick="addToCart(${p.id},+document.getElementById('qty').value,editColors)">Add to Cart</button>
   <button class="btn buy" onclick="buyNow(${p.id})">Buy Now</button>
   <p>Ships from Flame Cane Store<br>Sold by Flame Cane<br>Returns: 30-day refund/replacement<br>Payment: Secure transaction</p>
   <label><input type="checkbox"> Add gift options</label>
   <button class="btn light" onclick="toast('Added to your List ❤️')">Add to List</button>
  </div>
 </div>
 <div class="section"><h2>Product information</h2>
  <table class="specs">
   <tr><td>Brand</td><td>Flame Cane</td></tr><tr><td>Theme</td><td>${p.theme} ${p.emoji}</td></tr>
   <tr><td>Model type</td><td>${p.type==='nosim'?'No SIM — Wi-Fi / hotspot':p.type==='sim'?'SIM built in':'Advanced'}</td></tr>
   <tr><td>Material</td><td>${p.material}</td></tr><tr><td>Length</td><td>${p.length}</td></tr>
   <tr><td>Weight</td><td>About 520 g shell + electronics</td></tr>
   <tr><td>Charging</td><td>USB-C, inside the cane</td></tr>
   <tr><td>Camera</td><td>${p.type==='advanced'?'Mini camera, exact middle':'No camera on this model'}</td></tr>
   <tr><td>SIM plan</td><td>${p.type==='nosim'?'None needed':'About $8/month, adult account'}</td></tr>
   <tr><td>Warranty</td><td>1-year limited warranty</td></tr>
  </table></div>
 <div class="section"><h2>Product description</h2><div class="essay">${essay(p)}</div></div>
 <div class="section"><h2>Customer reviews</h2>
  <p><span class="stars">${stars(p.rating)}</span> <strong>${p.rating} out of 5</strong> · ${p.reviews.toLocaleString()} global ratings</p>
  ${[['Maria G.',5,'The vibration warning stopped me before a chair I would have hit. Voice directions to home just work.'],
     ['James T.',5,'Looks amazing, feels strong, and my family can see my location. Battery easily lasts my school day.'],
     ['Priya S.',4,'Setup was easy and colors are beautiful. GPS is outdoor-only like they honestly said.']]
     .map(r=>`<div class="review"><strong>👤 ${r[0]}</strong> <span class="stars">${stars(r[1])}</span>
     <p><strong>Verified Purchase</strong></p><p>${r[2]}</p><button class="btn light" onclick="toast('Thanks for your feedback')">Helpful</button></div>`).join('')}
 </div>
 <div class="section"><h2>Questions & answers</h2>
  <p><strong>Q: Does it need Wi-Fi?</strong><br>A: Safety works offline. ${p.type==='nosim'?'Online voice uses Wi-Fi or phone hotspot.':'SIM data works away from Wi-Fi.'}</p>
  <p><strong>Q: Can I change colors after buying?</strong><br>A: Edit colors here before cart, or build a fully custom cane.</p>
 </div></div>`;
 showView('product');
};
window.thumb=function(i){toast(['Front view','Side view','Handle close-up','Tip close-up'][i]);};
window.editColor=function(k,v){editColors[k]=v;$('pImg').innerHTML=caneSVG(editColors);};
window.buyNow=function(id){addToCart(id,1,editColors);openCart();};

// Builder
let build={colors:{handle:'#11141c',body:'#1f2937',accent:'#ff6a00',tip:'#11141c'},material:0,length:0,features:new Set(['sensors','voice','music'])};
const materials=[['PETG printed shell',0],['Fiberglass',6],['Aluminum',12],['Carbon Fiber',24]];
const lengths=[['120 cm adult',0],['130 cm tall adult',4],['110 cm short adult',0]];
const buildFeatures=[['sensors','Obstacle sensors + vibration',18],['voice','Voice assistant',8],['music','Music player',5],
 ['gps','GPS + saved places',9],['sim','SIM calls, texts + live tracking',21],['camera','Camera AI obstacle ID',14],
 ['fingerprint','Fingerprint lock',8],['sos','SOS button',3],['bluetooth','Bluetooth headphones support',4],['reflective','Reflective night ring',2]];
function buildPrice(){
 return 19.99+materials[build.material][1]+lengths[build.length][1]+
  buildFeatures.filter(f=>build.features.has(f[0])).reduce((a,f)=>a+f[2],0);
}
window.openBuilder=function(){
 $('builderView').innerHTML=`<div class="page">
 <p class="crumb"><button onclick="goHome()">Home</button> › Build Your Own Cane</p>
 <h1>🛠 Build Your Own Cane</h1><p>Design colors, choose material, pick features. Price updates live.</p>
 <div class="builder-grid">
  <div class="builder-preview" id="buildPreview">${caneSVG(build.colors)}</div>
  <div>
   <div class="field"><h3>1. Design your colors</h3><div class="color-row">
   ${['handle','body','accent','tip'].map(k=>`<label>${k}<input type="color" value="${build.colors[k]}" oninput="buildColor('${k}',this.value)"></label>`).join('')}
   </div></div>
   <div class="field"><h3>2. Material made out of</h3>
   <select onchange="build.material=+this.value;updateBuild()">${materials.map((m,i)=>`<option value="${i}" ${i===build.material?'selected':''}>${m[0]} ${m[1]?'+'+money(m[1]):'included'}</option>`).join('')}</select></div>
   <div class="field"><h3>3. Length</h3>
   <select onchange="build.length=+this.value;updateBuild()">${lengths.map((m,i)=>`<option value="${i}" ${i===build.length?'selected':''}>${m[0]} ${m[1]?'+'+money(m[1]):''}</option>`).join('')}</select></div>
   <div class="field"><h3>4. Features</h3>
   ${buildFeatures.map(f=>`<label><input type="checkbox" ${build.features.has(f[0])?'checked':''} onchange="toggleFeature('${f[0]}',this.checked)"> ${f[1]} <strong>+${money(f[2])}</strong></label>`).join('')}
   </div>
   <div class="field"><h3>5. Name your cane</h3><input type="text" id="buildName" placeholder="Example: My Inferno Cane"></div>
   <div class="price-box">Your price: <strong class="p-price" id="buildPrice">${money(buildPrice())}</strong>
   <p id="buildSummary"></p>
   <button class="btn orange" onclick="addCustom()">Add custom cane to Cart</button>
   <button class="btn buy" onclick="addCustom();openCart()">Buy Now</button></div>
  </div>
 </div></div>`;
 showView('builder');updateBuild();
};
window.buildColor=function(k,v){build.colors[k]=v;$('buildPreview').innerHTML=caneSVG(build.colors);};
window.toggleFeature=function(id,on){on?build.features.add(id):build.features.delete(id);updateBuild();};
window.updateBuild=function(){
 $('buildPrice').textContent=money(buildPrice());
 $('buildSummary').textContent=`${materials[build.material][0]} · ${lengths[build.length][0]} · ${build.features.size} features`;
};
window.addCustom=function(){
 const name=($('buildName').value.trim()||'My Custom Cane')+' — Custom Built';
 cart.push({key:Date.now(),id:0,name,price:buildPrice(),qty:1,colors:{...build.colors}});
 saveCart();toast('Custom cane added to Cart ✓');
};

// Cart / checkout
window.openCart=function(){
 const subtotal=cart.reduce((a,x)=>a+x.price*x.qty,0);
 $('cartView').innerHTML=`<div class="page">
 <h1>Shopping Cart</h1>
 ${cart.length?cart.map((x,i)=>`<div class="cart-item">
   <div class="img">${caneSVG(x.colors)}</div>
   <div><h3>${x.name}</h3><p class="in-stock">In Stock</p><p>FREE delivery Tomorrow · Gift options available</p>
   <label>Qty <select class="qty" onchange="cartQty(${i},+this.value)">${[1,2,3,4,5].map(n=>`<option ${n===x.qty?'selected':''}>${n}</option>`).join('')}</select></label>
   <button class="btn light" onclick="cartRemove(${i})">Delete</button>
   <button class="btn light" onclick="toast('Saved for later')">Save for later</button></div>
   <strong>${money(x.price*x.qty)}</strong></div>`).join(''):
   '<p>Your Flame Cane cart is empty.</p><button class="btn orange" onclick="goHome()">Shop 300 canes</button>'}
 <div class="price-box"><p>Subtotal (${cart.reduce((a,x)=>a+x.qty,0)} items): <strong>${money(subtotal)}</strong></p>
 <p>Shipping: FREE · Tax calculated at checkout</p>
 <button class="btn orange" ${cart.length?'':'disabled'} onclick="checkout()">Proceed to checkout</button></div>
 <div id="checkoutBox"></div></div>`;
 showView('cart');
};
window.cartQty=function(i,q){cart[i].qty=q;saveCart();openCart();};
window.cartRemove=function(i){cart.splice(i,1);saveCart();openCart();};
window.checkout=function(){
 $('checkoutBox').innerHTML=`<div class="section"><h2>Checkout</h2>
 <div class="field"><h3>1. Shipping address</h3><input type="text" placeholder="Name"><input type="text" placeholder="Address, Jersey City, NJ"></div>
 <div class="field"><h3>2. Payment method</h3><label><input type="radio" name="pay" checked> Flame Card ending in 1234</label>
 <label><input type="radio" name="pay"> Gift card</label></div>
 <div class="field"><h3>3. Review items and shipping</h3><p>FREE delivery Tomorrow · 30-day returns</p></div>
 <button class="btn buy" onclick="placeOrder()">Place your order</button></div>`;
 $('checkoutBox').scrollIntoView({behavior:'smooth'});
};
window.placeOrder=function(){
 cart=[];saveCart();
 $('cartView').innerHTML=`<div class="page"><h1>✅ Order placed, thanks!</h1>
 <p>Confirmation will be sent to your email. Delivery estimate: Tomorrow.</p>
 <button class="btn orange" onclick="goHome()">Continue shopping</button></div>`;
};
saveCart();render();
