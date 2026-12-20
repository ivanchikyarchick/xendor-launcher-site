// Міст між сторінкою і демо-лаунчером: імітація друзів, навігація, колір, прокрутка.
{
try{for(const k of Object.keys(localStorage))if(k.startsWith('xendor-friends'))localStorage.removeItem(k)}catch{}

/* ---------- сон поза екраном ---------- */
let asleep=false,parked=[];const raf=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>{if(!asleep)return raf(f);parked.push(f);return 0};
const sleep=on=>{asleep=on;if(!on){const p=parked;parked=[];p.forEach(f=>raf(f))}};

/* ---------- режим однієї вкладки: demo/index.html#tab ---------- */
const tabOnly=location.hash=='#tab';
if(tabOnly){
  const st=document.createElement('style');
  st.textContent=`:root{--rail:0px!important}.x-rail{width:0!important;padding:0!important;border:0!important;overflow:hidden!important;visibility:hidden}.x-titlebar-controls,.xnd-settings-nav-sidebar,.xnd-settings-close-btn{display:none!important}.xnd-settings-overlay{padding:0!important}.xnd-settings-modal{width:100%!important;max-width:none!important;height:100%!important;max-height:none!important;border-radius:0!important}.xnd-settings-body{display:block!important}.xnd-settings-content{height:100%!important}`;
  document.head.append(st);
  Object.defineProperty(window,'__xendorDemoZoom',{get:()=>Math.min(1.08,innerWidth/(innerWidth<600?620:1000)),set(){}});
}
const tint=document.createElement('style');document.head.append(tint);

/* ---------- друзі без сервера ---------- */
const now=Date.now();
const friends=[
  {code:'D1',username:'kopach_7',name:'kopach_7',online:true,lastSeen:now,presence:{status:'копаю тунель до Незеру',game:{profile:'Виживання з друзями',version:'1.21.1',loader:'fabric',loaderVersion:'0.16.9',modCount:5,mods:['Sodium','Lithium','Iris Shaders','Xaero\'s Minimap','Fabric API'],where:{kind:'server',name:'play.example.net'}}}},
  {code:'D2',username:'lisova_sova',name:'lisova_sova',online:true,lastSeen:now,presence:{game:{profile:'Техно-збірка',version:'1.20.1',loader:'forge',loaderVersion:'47.3.0',modCount:3,mods:['Create','JEI','Mekanism'],where:{kind:'world',name:'Завод у горах'}}}},
  {code:'D3',username:'redstone_ok',name:'redstone_ok',online:true,lastSeen:now,presence:{}},
  {code:'D4',username:'nether_taxi',name:'nether_taxi',online:false,lastSeen:now-3*36e5,presence:null}];
const groups=[{id:'G1',name:'Вечірній сервер',members:friends.slice(0,3)}];
const replies=['Заходь, я саме доробляю міст','О, привіт! Ти вже поставив Xendor?','Бери мою збірку, там шейдери','Зараз, тільки крипера обійду'];
let said=0;
class DemoSocket extends EventTarget{
  static CONNECTING=0;static OPEN=1;static CLOSING=2;static CLOSED=3;
  constructor(){super();this.readyState=0;this.me='Player_UA';this.groups=groups;this.friends=friends;setTimeout(()=>{if(this.readyState)return;this.readyState=1;this.onopen?.({})},150)}
  out(m,t=120){setTimeout(()=>{if(this.readyState==1)this.onmessage?.({data:JSON.stringify(m)})},t)}
  state(){this.out({t:'state',friends:this.friends,incoming:[],outgoing:[],username:this.me,groups:this.groups})}
  close(){if(this.readyState==3)return;this.readyState=3;setTimeout(()=>this.onclose?.({}),0)}
  send(raw){const m=JSON.parse(raw);
    if(m.t=='hello'){this.out({t:'welcome',code:'DEMO-0000',username:this.me});this.state();
      setTimeout(()=>this.out({t:'relay',from:'D1',kind:'chat',body:{text:'Привіт! Зайдеш сьогодні на сервер?',at:Date.now()}}),1200)}
    else if(m.t=='ping')this.out({t:'pong'});
    else if(m.t=='relay'){
      const f=this.friends.find(x=>x.code==m.to);
      if(!f?.online)return this.out({t:'error',error:'offline',to:m.to,kind:m.kind});
      if(m.kind=='chat')this.out({t:'relay',from:m.to,kind:'chat',body:{text:replies[said++%replies.length],at:Date.now()+1300}},1300);
      if(m.kind=='pack-req')this.out({t:'relay',from:m.to,kind:'pack-ans',body:{ok:false}},1500);
      if(m.kind=='share-req')this.out({t:'relay',from:m.to,kind:'share-ans',body:{ok:false}},1500);
      if(m.kind=='lan-req')this.out({t:'relay',from:m.to,kind:'lan-ans',body:{ok:false}},1500);
    }
    else if(m.username||m.name&&/claim|user|rename/.test(m.t)){this.me=m.username||m.name;this.state()}
  }
}
window.WebSocket=DemoSocket;

/* ---------- тиша й без стрибків фокуса, коли керує сторінка ---------- */
let quiet=0;const isQuiet=()=>performance.now()<quiet;
for(const P of [window.OscillatorNode,window.AudioBufferSourceNode]){if(!P)continue;
  const s=P.prototype.start,e=P.prototype.stop;
  P.prototype.start=function(...a){if(isQuiet()){this.__mute=true;return}return s.apply(this,a)};
  P.prototype.stop=function(...a){if(this.__mute)return;return e.apply(this,a)}}
const focus=HTMLElement.prototype.focus;
HTMLElement.prototype.focus=function(){if(!engaged)return;focus.call(this,{preventScroll:true})};

/* ---------- навігація ---------- */
const views=['play','profiles','catalog','friends'];
const $=s=>document.querySelector(s);
const closers=/^(Закрити|Close|Закрыть|Жабу|Баптауларды жабу)/;
const overlay=()=>$('.x-studio-overlay')?'skins':[...document.querySelectorAll('[role=dialog] button[title]')].some(b=>/налаштування|settings|настройки|Баптауларды/i.test(b.title)&&closers.test(b.title))?'settings':null;
function closeAll(){
  window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  for(const b of document.querySelectorAll('[role=dialog] button[title]'))if(closers.test(b.title))b.click();
}
let want='';
function after(v){want=v;let n=0;const iv=setInterval(()=>{if(want!=v||++n>30)return clearInterval(iv);quiet=performance.now()+600;
  const x=v=='memory'?[...document.querySelectorAll('.xnd-settings-nav-sidebar button')].find(e=>/Java/.test(e.textContent)):$('.x-fr-row:not([class*=group])')&&[...document.querySelectorAll('.x-fr-row')].find(e=>e.textContent.includes('kopach_7'));
  if(x){clearInterval(iv);x.click()}},100)}
function go(v){
  want='';if(v=='memory'){after(v);v='settings'}else if(tabOnly&&v=='friends')after(v);
  quiet=performance.now()+900;engaged=false;document.activeElement?.blur();
  const booting=$('.x-boot');if(booting)booting.click();
  const cur=view();if(cur==v)return;
  closeAll();
  setTimeout(()=>{quiet=performance.now()+900;
    const items=[...document.querySelectorAll('.x-rail-item')];
    const b=v=='settings'?$('.x-rail-settings'):v=='skins'?items[4]:items[views.indexOf(v)];b?.click()},booting?700:120);
}
const view=()=>overlay()??views[[...document.querySelectorAll('.x-rail-item')].findIndex(b=>b.classList.contains('is-active'))]??'play';

let turn=0;
function setAccent(name){const t=++turn;requestAnimationFrame(()=>{if(t!=turn)return;const back=view();go('settings');let n=0;const iv=setInterval(()=>{if(t!=turn)return clearInterval(iv);quiet=performance.now()+900;
  const b=[...document.querySelectorAll('[role=dialog] button')].find(x=>x.textContent.trim()==name);
  if(b||++n>25){clearInterval(iv);b?.click();if(back!='settings')setTimeout(()=>{if(t==turn){quiet=performance.now()+900;closeAll()}},150)}},100)})}

/* ---------- зв'язок зі сторінкою ---------- */
let engaged=false,last='',hooked=false;
const tell=m=>{if(parent!==window)parent.postMessage({xendor:1,...m},'*')};
addEventListener('message',e=>{if(e.source!==parent||e.data?.xendor!==1)return;
  if('sleep' in e.data)sleep(!!e.data.sleep);if(/^#[0-9a-f]{6}$/i.test(e.data.tint||''))tint.textContent=`:root{--accent:${e.data.tint}!important;--accent-hi:${e.data.tint}!important;--on-accent:#0A0A0B!important}`;if(e.data.go){turn++;go(e.data.go)}if(e.data.accent)setAccent(String(e.data.accent));if(e.data.rest)engaged=false;if('full' in e.data)document.documentElement.dataset.full=e.data.full?'1':''});
addEventListener('pointerdown',()=>{if(!engaged){engaged=true}tell({touch:1})},true);
addEventListener('wheel',e=>{if(engaged||parent===window||e.ctrlKey||document.documentElement.dataset.full)return;
  e.preventDefault();e.stopPropagation();tell({wheel:e.deltaY*(e.deltaMode==1?32:e.deltaMode==2?innerHeight:1)})},{capture:true,passive:false});
addEventListener('keydown',e=>{if(e.key=='Escape'&&e.isTrusted)tell({esc:1})});
// аватар малюємо самі, щоб не звертатися до чужого сервера
const face=(()=>{const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');
  ['hhhhhhhh','hhhhhhhh','hssssssh','ssssssss','sweSSews','sssnnsss','ssbbbbss','ssssssss'].forEach((r,y)=>[...r].forEach((k,x)=>{g.fillStyle={h:'#3b2a1c',s:'#c08a68',S:'#b47f5e',w:'#f4f4f6',e:'#3d6ea8',n:'#9c6549',b:'#5a3527'}[k];g.fillRect(x,y,1,1)}));return c.toDataURL()})();
let bootAt=0;
setInterval(()=>{
  const boot=$('.x-boot:not(.is-leaving)');if(boot&&parent!==window){bootAt||=performance.now();if(performance.now()-bootAt>500){quiet=performance.now()+600;boot.click()}}
  if(!hooked&&window.api){hooked=true;window.api.onGameStatus(s=>{if(s=='ready')tell({game:1})})}
  for(const i of document.querySelectorAll('input[type=password]:not([readonly])')){ // у демо паролі не вводять
    i.readOnly=true;i.placeholder='У демо пароль не потрібен';
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'demo');i.dispatchEvent(new Event('input',{bubbles:true}))}
  for(const i of document.querySelectorAll('img[src*="mc-heads.net"]')){i.src=face;i.style.imageRendering='pixelated'}
  if(!$('.x-rail-item'))return;
  const c=getComputedStyle(document.documentElement),s={view:view(),accent:c.getPropertyValue('--accent').trim(),on:c.getPropertyValue('--on-accent').trim(),boot:!!$('.x-boot')},k=JSON.stringify(s);
  if(k!=last){last=k;tell(s)}
},200);
}
