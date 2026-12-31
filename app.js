// Cane Tracking placeholder app. No backend yet: localStorage + public music/map embeds.
const $=id=>document.getElementById(id);
const store={
 get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},
 set(k,v){localStorage.setItem(k,JSON.stringify(v))}
};
let user=store.get('ct_session',null);
let authMode='signup';
let pendingSerial='';
let state=null;
let currentContact=0;
let songs=[],queue=[],currentSong=null;
let mapTimer=null,lastPos={lat:40.7178,lng:-74.0431},lastUpdate=new Date();

const defaultContacts=[
 {name:'Mom',phone:'+1 201-555-0101'},{name:'Dad',phone:'+1 201-555-0102'},
 {name:'Rehan',phone:'+1 201-555-0103'},{name:'School Office',phone:'+1 201-555-0104'}
];
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600);}
function userKey(){return 'ct_data_'+user;}
function loadState(){
 state=store.get(userKey(),null)||{devices:[],contacts:defaultContacts,sos:[],places:[],addedSongs:[],
  notifs:[{icon:'📍',title:'Device online',text:'Location sharing is ready',time:'now'},
          {icon:'🔋',title:'Battery 86%',text:'Enough for today',time:'5 min ago'},
          {icon:'🎵',title:'Music ready',text:'Songs can play in the cane',time:'12 min ago'}],
  chats:{}};
 saveState();
}
function saveState(){if(user&&state)store.set(userKey(),state);}
function show(view){
 $('authView').hidden=view!=='auth';$('addDeviceView').hidden=view!=='add';$('appView').hidden=view!=='app';
}
// Auth
$('authSwitch').onclick=()=>{
 authMode=authMode==='signup'?'login':'signup';
 $('authTitle').textContent=authMode==='signup'?'Make an account':'Log in';
 $('authBtn').textContent=authMode==='signup'?'Make account':'Log in';
 $('authSwitch').textContent=authMode==='signup'?'Already have an account? Log in':'New here? Make an account';
};
$('authBtn').onclick=()=>{
 const u=$('authUser').value.trim(),p=$('authPass').value;
 if(!u||!p){$('authError').textContent='Type a username and password.';return;}
 const users=store.get('ct_users',{});
 if(authMode==='signup'){
   if(users[u]){$('authError').textContent='That username is taken. Log in instead.';return;}
   users[u]=p;store.set('ct_users',users);
 }else if(users[u]!==p){$('authError').textContent='Wrong username or password.';return;}
 user=u;store.set('ct_session',user);loadState();
 if(state.devices.length)openApp();else show('add');
};
function logout(){user=null;localStorage.removeItem('ct_session');show('auth');}
$('logout1').onclick=logout;$('logout2').onclick=logout;

// Add device: only serial Owner=Test for now
function checkSerial(serial){
 if(serial.trim()==='Owner=Test'){
   pendingSerial=serial.trim();$('serialStep').hidden=true;$('nameStep').hidden=false;$('deviceNameInput').focus();
 }else $('serialError').textContent='Serial not found. For now the only test serial is Owner=Test.';
}
$('serialBtn').onclick=()=>checkSerial($('serialInput').value);
$('nameDeviceBtn').onclick=()=>{
 const name=$('deviceNameInput').value.trim()||'My Cane';
 state.devices.push({name,serial:pendingSerial});saveState();
 $('serialStep').hidden=false;$('nameStep').hidden=true;$('serialInput').value='';$('deviceNameInput').value='';
 openApp();toast(name+' added');
};
$('addDeviceBtn').onclick=()=>show('add');
let scanStream=null;
$('scanBtn').onclick=async()=>{
 $('scanModal').hidden=false;
 try{
   scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
   $('scanVideo').srcObject=scanStream;await $('scanVideo').play();
   if('BarcodeDetector' in window){
     const detector=new BarcodeDetector();
     const tick=async()=>{
       if(!scanStream)return;
       try{const codes=await detector.detect($('scanVideo'));
         if(codes.length){closeScan();$('serialInput').value=codes[0].rawValue;checkSerial(codes[0].rawValue);return;}
       }catch(e){}
       requestAnimationFrame(tick);
     };tick();
   }else $('scanStatus').textContent='Barcode scanning is not supported in this browser. Type the serial instead.';
 }catch(e){$('scanStatus').textContent='Camera blocked. Type the serial instead.';}
};
function closeScan(){$('scanModal').hidden=true;if(scanStream){scanStream.getTracks().forEach(t=>t.stop());scanStream=null;}}
$('closeScan').onclick=closeScan;

// App shell
function openApp(){
 show('app');$('sideUser').textContent='@'+user;
 const device=state.devices[state.devices.length-1];
 $('deviceTitle').textContent=device.name;$('pinName').textContent=device.name;
 $('deviceList').innerHTML=state.devices.map((d,i)=>`<button class="device-btn ${i===state.devices.length-1?'active':''}">🦯 ${d.name}<span>${d.serial} · online</span></button>`).join('');
 renderContacts();renderChatList();renderNotifs();renderSos();renderPlaces();loadMusic();startMap();
}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('active',x===b));
 document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.id==='tab-'+b.dataset.tab));
});

// Map: actual browser location, Google Maps embed, refresh every 5s
function updateMap(){
 $('mapFrame').src=`https://maps.google.com/maps?q=${lastPos.lat},${lastPos.lng}&z=16&output=embed`;
 lastUpdate=new Date();
 $('pinUpdated').textContent='Last updated '+lastUpdate.toLocaleTimeString([], {hour:'numeric',minute:'2-digit',second:'2-digit'});
}
function startMap(){
 updateMap();
 const locate=()=>{if(navigator.geolocation)navigator.geolocation.getCurrentPosition(
   p=>{lastPos={lat:p.coords.latitude,lng:p.coords.longitude};updateMap();},
   ()=>updateMap(),{enableHighAccuracy:true,timeout:4000});else updateMap();};
 locate();clearInterval(mapTimer);mapTimer=setInterval(locate,5000);
}

// Music via Deezer previews (same source as Flame music), JSONP to avoid CORS
function deezer(path){
 return new Promise(resolve=>{
   const cb='dz'+Math.random().toString(36).slice(2);
   const s=document.createElement('script');
   window[cb]=data=>{resolve(data);delete window[cb];s.remove();};
   s.src=`https://api.deezer.com/${path}${path.includes('?')?'&':'?'}output=jsonp&callback=${cb}`;
   s.onerror=()=>resolve(null);document.head.appendChild(s);
   setTimeout(()=>resolve(null),7000);
 });
}
const fallbackSongs=[
 {title:'Midnight Drive',artist:{name:'Neon Coast'},album:{cover_medium:''},preview:''},
 {title:'Golden Hour',artist:{name:'Sunset Club'},album:{cover_medium:''},preview:''},
 {title:'Electric Heart',artist:{name:'Voltage'},album:{cover_medium:''},preview:''},
 {title:'Ocean Eyes',artist:{name:'Blue Waves'},album:{cover_medium:''},preview:''}
];
async function loadMusic(){
 const chart=await deezer('chart/0/tracks?limit=30');
 songs=(chart&&chart.data&&chart.data.length)?chart.data:fallbackSongs;
 queue=[...songs];renderTrackSongs();renderMusicRows();
}
function songCard(s,i){
 return `<button class="card" onclick="playSong(${i})"><img src="${s.album?.cover_medium||''}" alt=""><strong>${s.title}</strong><span>${s.artist?.name||''}</span></button>`;
}
function renderMusicRows(){
 const genres=['Top songs','Pop','Hip-hop','Rock','Dance','Chill'];
 $('musicRows').innerHTML=genres.map((g,gi)=>{
   const start=(gi*5)%Math.max(1,songs.length);
   const row=[...songs.slice(start),...songs.slice(0,start)].slice(0,10);
   return `<div class="music-row"><h3>${g}</h3><div class="cards">${row.map(s=>songCard(s,songs.indexOf(s))).join('')}</div></div>`;
 }).join('')+(state.addedSongs.length?`<div class="music-row"><h3>Added by you</h3>${state.addedSongs.map(s=>`<div class="song-row"><div><strong>${s.title}</strong><span>${s.artist}</span></div><button class="play-dot" onclick="toast('Queued in the cane')">▶</button></div>`).join('')}</div>`:'');
}
function renderTrackSongs(){
 const two=[...songs].sort(()=>Math.random()-.5).slice(0,2);
 $('trackSongs').innerHTML=two.map(s=>`<div class="song-row"><img src="${s.album?.cover_medium||''}"><div><strong>${s.title}</strong><span>${s.artist?.name||''} · playing in the cane</span></div><button class="play-dot" onclick="playSong(${songs.indexOf(s)})">▶</button></div>`).join('');
}
$('shuffleSongs').onclick=renderTrackSongs;
$('musicSearchBtn').onclick=async()=>{
 const q=$('musicSearch').value.trim();if(!q)return;
 const res=await deezer('search?q='+encodeURIComponent(q)+'&limit=30');
 if(res&&res.data&&res.data.length){songs=res.data;queue=[...songs];renderMusicRows();renderTrackSongs();toast('Search results loaded');}
 else toast('No songs found');
};
window.playSong=function(i){
 currentSong=songs[i];if(!currentSong)return;
 $('player').hidden=false;$('playerArt').src=currentSong.album?.cover_medium||'';
 $('playerTitle').textContent=currentSong.title;$('playerArtist').textContent=currentSong.artist?.name||'';
 const audio=$('audio');
 if(currentSong.preview){audio.src=currentSong.preview;audio.play();$('playBtn').textContent='⏸';}
 else toast('Playing in the cane (no browser preview)');
 notify('🎵','Now playing in the cane',currentSong.title);
};
$('playBtn').onclick=()=>{const a=$('audio');if(a.paused){a.play();$('playBtn').textContent='⏸';}else{a.pause();$('playBtn').textContent='▶';}};
$('nextBtn').onclick=()=>playSong((songs.indexOf(currentSong)+1)%songs.length);
$('prevBtn').onclick=()=>playSong((songs.indexOf(currentSong)-1+songs.length)%songs.length);
$('audio').ontimeupdate=e=>{const a=e.target;$('seek').value=a.currentTime||0;
 $('timeText').textContent=`0:${String(Math.floor(a.currentTime||0)).padStart(2,'0')} / 0:30`;};
$('seek').oninput=e=>{$('audio').currentTime=e.target.value;};

// Notifications
function notify(icon,title,text){state.notifs.unshift({icon,title,text,time:'now'});saveState();renderNotifs();}
function renderNotifs(){
 $('notifList').innerHTML=state.notifs.length?state.notifs.map(n=>`<div class="notif"><span style="font-size:22px">${n.icon}</span><div><strong>${n.title}</strong><span>${n.text} · ${n.time}</span></div></div>`).join(''):'<p class="muted">No new notifications.</p>';
}
$('clearNotifs').onclick=()=>{state.notifs=[];saveState();renderNotifs();};

// Talk
function renderContacts(){
 $('callContacts').innerHTML=state.contacts.map((c,i)=>`<div class="contact-row"><div class="avatar">${c.name[0]}</div><div><strong>${c.name}</strong><span>${c.phone}</span></div><button class="btn red" onclick="callContact(${i})">📞 Call</button></div>`).join('');
}
window.callContact=function(i){
 const c=state.contacts[i];$('callScreen').hidden=false;
 $('callAvatar').textContent=c.name[0];$('callName').textContent=c.name;
 $('callStatus').textContent='Dialing '+c.phone+' from cane…';
 setTimeout(()=>{if(!$('callScreen').hidden)$('callStatus').textContent='Dialing… real call starts when the cane is built';},1800);
 notify('📞','Call started',c.name);
};
$('endCall').onclick=()=>{$('callScreen').hidden=true;toast('Call ended');};

// Text: WhatsApp-style
function chatMsgs(name){
 if(!state.chats[name])state.chats[name]=[
  {me:false,text:'Hi! Is the cane with you?',time:'9:41 AM'},
  {me:true,text:'Yes, tracking is on 📍',time:'9:42 AM'},
  {me:false,text:'Perfect, stay safe!',time:'9:42 AM'}];
 return state.chats[name];
}
function renderChatList(){
 $('chatList').innerHTML=state.contacts.map((c,i)=>{
   const msgs=chatMsgs(c.name),last=msgs[msgs.length-1];
   return `<div class="chat-contact ${i===currentContact?'active':''}" onclick="openChat(${i})"><div class="avatar">${c.name[0]}</div><div><strong>${c.name}</strong><span>${last?last.text:''}</span></div><span>${last?last.time:''}</span></div>`;
 }).join('');
 openChat(currentContact,false);
}
window.openChat=function(i,rerender=true){
 currentContact=i;const c=state.contacts[i];if(!c)return;
 $('chatAvatar').textContent=c.name[0];$('chatName').textContent=c.name;
 $('chatBody').innerHTML=chatMsgs(c.name).map(m=>`<div class="bubble ${m.me?'me':'them'}">${m.text}<small>${m.time} ${m.me?'✓✓':''}</small></div>`).join('');
 $('chatBody').scrollTop=1e9;
 if(rerender)renderChatList();
};
function sendChat(){
 const text=$('chatInput').value.trim();if(!text)return;
 const c=state.contacts[currentContact];
 const time=new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
 chatMsgs(c.name).push({me:true,text,time});$('chatInput').value='';saveState();renderChatList();
 setTimeout(()=>{chatMsgs(c.name).push({me:false,text:'Got it 👍',time});saveState();renderChatList();notify('💬','New message',c.name+': Got it');},1400);
}
$('chatSend').onclick=sendChat;
$('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter')sendChat();});

// Add forms
$('addSongForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
 state.addedSongs.push({title:f.get('title'),artist:f.get('artist')||'Unknown artist'});saveState();e.target.reset();renderMusicRows();toast('Song added to cane');notify('🎵','Song added',f.get('title'));};
$('addContactForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
 state.contacts.push({name:f.get('name'),phone:f.get('phone')});saveState();e.target.reset();renderContacts();renderChatList();toast('Contact added');};
$('addSosForm').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
 state.sos.push({name:f.get('name'),phone:f.get('phone')});saveState();e.target.reset();renderSos();toast('SOS number saved');};
function renderSos(){$('sosList').innerHTML=state.sos.map(s=>`<div class="place-item">🆘 <div><strong>${s.name}</strong><span>${s.phone}</span></div></div>`).join('');}

// Places: type once, live suggestions, select to finalize, name it
let chosenPlace=null,placeTimer=null;
$('placeSearch').addEventListener('input',e=>{
 clearTimeout(placeTimer);const q=e.target.value.trim();
 if(q.length<3){$('placeResults').innerHTML='';return;}
 placeTimer=setTimeout(async()=>{
   try{
     const res=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=6&q='+encodeURIComponent(q));
     const data=await res.json();
     $('placeResults').innerHTML=data.length?data.map((d,i)=>`<button data-i="${i}">📍 ${d.display_name}</button>`).join(''):'<p class="muted">No places found.</p>';
     [...$('placeResults').children].forEach(btn=>btn.onclick=()=>{
       chosenPlace=data[btn.dataset.i];
       $('chosenAddress').textContent='Selected: '+chosenPlace.display_name;
       $('placeChosen').hidden=false;$('placeResults').innerHTML='';$('placeName').focus();
     });
   }catch(err){$('placeResults').innerHTML='<p class="muted">Place search unavailable right now.</p>';}
 },450);
});
$('savePlace').onclick=()=>{
 if(!chosenPlace)return;
 const name=$('placeName').value.trim()||'Saved place';
 state.places.push({name,address:chosenPlace.display_name,lat:chosenPlace.lat,lng:chosenPlace.lon});
 saveState();renderPlaces();$('placeChosen').hidden=true;$('placeSearch').value='';$('placeName').value='';chosenPlace=null;
 toast(name+' saved for navigation');notify('📍','Place saved',name);
};
function renderPlaces(){
 $('placeList').innerHTML=state.places.map(p=>`<div class="place-item">📍<div><strong>${p.name}</strong><span>${p.address}</span></div><button class="mini" onclick="toast('Cane will navigate to ${p.name}')">Navigate</button></div>`).join('');
}

// Boot
if(user){loadState();if(state.devices.length)openApp();else show('add');}else show('auth');
