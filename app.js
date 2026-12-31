import {layoutControls,outside,tabIndexFor} from './layout-controls.js';
import {clock,updateGreeting,clockSamples,connectSearch} from './home.js';
import {validateSettings,readBackup,limits} from './settings.js';
import {dailyScene,originals,starter,categories,recommended,styleFor,styleName,ranked} from './selection.js';
import {cover,clearCovers} from './covers.js';
import {groups,catalogue,records} from './catalog.js';
import {nocturnes} from './nocturnes.js';
import {destination,web} from './search.js';
import {names,resize,run,refreshContrast} from './scene.js';
import {personal,store} from './media.js';
const $=q=>document.querySelector(q);
const studio=$('#studio'), key='asciium.v1',system=matchMedia('(prefers-color-scheme: light)');
const defaults={scene:starter,pins:[],added:[],framing:'auto',look:'auto',styles:{},speed:100,brightness:100,contrast:100,density:100,
  appearance:'dark',palette:'native',ink:'#ffa06b',showClock:true,showSearch:true,
  clockStyle:'matrix',searchStyle:'studio',placement:'lower',showShortcuts:false,shortcuts:[],
  quickRender:false,seconds:false,twelve:false,showGreeting:true,greeting:'',rotation:'off',favs:[],
  paused:matchMedia('(prefers-reduced-motion: reduce)').matches};
for(const [id,[min,max]] of Object.entries(limits)){
  const row=document.createElement('div'),label=document.createElement('label'),out=document.createElement('button');
  row.className='adjustment';
  out.type='button';out.title='Reset '+id;
  out.onclick=()=>{s[id]=defaults[id];save()};
  label.htmlFor=id;label.textContent=id.toUpperCase();out.id=id+'Val';row.append(label,out);
  const input=document.createElement('input');
  Object.assign(input,{type:'range',id,min,max,step:5});
  $('#sliders').append(row,input);
  input.ondblclick=()=>out.click();
}
const validate=data=>validateSettings(data,defaults,names);
function load(){try{return validate(JSON.parse(localStorage.getItem(key)||'{}'))}catch{return structuredClone(defaults)}}
let s=load(),onlyFav=false,category='All',preview=-1;
function display(id=s.scene){return styleFor(s,id)}
function render(id=s.scene){document.body.dataset.scene=String(id);document.body.dataset.extra=String(id>=18);run(display(id),$('#fps'))}
function peek(id){
  if(preview===id)return;
  preview=id;
  render(id<0?s.scene:id);
}
for(const label of ['All','Pixel art','Halftone','ASCII','Dark fantasy','Cottage','Space']){
  button(label,()=>{category=label;list()},$('#categories'));
}

function button(label,click,parent){
  const b=document.createElement('button');b.textContent=label;b.onclick=click;parent.append(b);return b;
}
// Preserve the old Personal storage ID when adding more built-in scenes.
const order=[0,1,2,3,4,5,6,7,8,10,...nocturnes.map((_,i)=>11+i),9];
function topic(id){
  if(id>=18){const item=records.get(id);if(item.group==='cosmos')return 'Space';if(/cabin|cottage/.test(item.slug))return 'Cottage';return ''}
  if(id===2)return 'Cottage';
  if(id>=3&&id<=7)return 'Space';
  return nocturnes[id-11]?.[1];
}
const numberOf=id=>id>=18?"AM":String(order.indexOf(id)+1).padStart(2,'0');
function available(){return [...order.filter(i=>i!==9||personal.ready),...s.added]}
function step(dir,fav=false){
  const pool=available().filter(i=>!fav||s.favs.includes(i));
  if(!pool.length)return;
  s.scene=pool[(pool.indexOf(s.scene)+dir+pool.length)%pool.length];save();
}
let listKey='';
function list(){
  const next=JSON.stringify([category,onlyFav,s.pins,s.styles,s.look,s.palette,s.ink,s.density,s.brightness,s.contrast,s.added,s.favs,s.scene,s.rotation,personal.ready]);
  if(next===listKey)return;
  listKey=next;
  peek(-1);
  const focus=document.activeElement?.dataset?.item;
  for(const b of $('#categories').children)b.setAttribute('aria-pressed',b.textContent===category);
  clearCovers($('#list'));
  $('#filter').textContent=onlyFav?'★ Favourites':'☆ Favourites';
  $('#filter').setAttribute('aria-pressed',onlyFav);
  for(const i of ranked(available(),s.pins)){
    const style=styleName(s,i);
    const liked=s.favs.includes(i);
    if((onlyFav&&!liked)||(category!=='All'&&category!==(style.includes('ASCII')||style==='Binary'?'ASCII':style)&&category!==topic(i)))continue;
    const row=document.createElement('div');
    row.className='tile'+(s.scene===i?' selected':'');
    const item=button('',()=>{preview=-1;s.scene=i;save()},row);
    item.dataset.item='scene'+i;
    item.setAttribute('aria-pressed',s.scene===i);
    cover(item,display(i));
    const title=document.createElement('span');
    title.textContent=names[i];item.append(title);
    const label=document.createElement('small');
    label.textContent=numberOf(i)+' / '+style;item.append(label);
    const star=button(liked?'★':'☆',()=>{s.favs=liked?s.favs.filter(n=>n!==i):[...s.favs,i];save()},row);
    star.dataset.item='star'+i;
    star.className=liked?'liked':'';star.setAttribute('aria-label','Favourite '+names[i]);star.setAttribute('aria-pressed',liked);
    row.onpointerenter=e=>{if(e.pointerType==='mouse'&&s.scene!==i)peek(i)};
    row.onpointerleave=()=>peek(-1);
    $('#list').append(row);
    if(focus===item.dataset.item)item.focus({preventScroll:true});
    if(focus===star.dataset.item)star.focus({preventScroll:true});
  }
  const filtered=category!=='All'||onlyFav;
  const count=$('#list').childElementCount;
  $('#libraryInfo').hidden=!filtered;
  $('#libraryCount').textContent=count+' '+(count===1?'scene':'scenes');
  $('#tip').textContent=!$('#list').childElementCount?'No matches. Try All or turn off Favourites.':
    ['fav','daily'].includes(s.rotation)&&!s.favs.length?'Star a scene to start rotation.':'Select a scene to keep it. Stars save favourites.';
}
function apply(){
  for(const [id,v] of Object.entries(s)){
    const el=$('#'+id);
    if(!el||!['INPUT','SELECT'].includes(el.tagName))continue;
    if(el.type==='checkbox')el.checked=v;else if(el.value!==String(v))el.value=v;
    if(limits[id]){
      const [min,max]=limits[id];
      el.style.setProperty('--fill',100*(v-min)/(max-min)+'%');
      const out=$('#'+id+'Val');
      out.textContent=id==='speed'?(v/100).toFixed(2)+'×':v+'%';
      out.setAttribute('aria-label','Reset '+id+' to default. Current value '+out.textContent);
      el.setAttribute('aria-valuetext',out.textContent);
    }
  }
  for(const input of document.querySelectorAll('#homeOptions input')){
    input.checked=s[input.name]===input.value;
  }
  $('#quickKey').hidden=!s.quickRender;
  $('#clock').dataset.style=s.clockStyle;
  $('#center').dataset.style=s.searchStyle;
  layout.update();
  $('#clock').hidden=!s.showClock;
  $('#greeting').disabled=!s.showGreeting;
  $('#center').hidden=!s.showSearch;search.refresh();
  const label=s.paused?'Play':'Pause';
  $('#pause').classList.toggle('paused',s.paused);
  $('#pause').setAttribute('aria-label',label);$('#pause').title=label+' (Space)';
  $('#track').textContent=numberOf(s.scene);$('#title').textContent=names[s.scene];
  $('#name').title=names[s.scene]+' · Open Library';
  $('#current').textContent=names[s.scene];$('#remove').hidden=!personal.ready;
  const select=$('#look');
  select.querySelector('[value=original]').textContent=s.scene>=11&&s.scene<18?'Pixel art':'Original';
  select.querySelector('[value=classic]').hidden=s.scene<11||s.scene>=18;
  select.value=s.styles[s.scene]||(s.look==='classic'?'auto':s.look);
  select.querySelector('[value=auto]').textContent='Auto · '+recommended(s.scene);
  const look=display().look;
  const adjustable=s.scene>=18?(look==='dots'||records.get(s.scene).square&&['original','ascii','dense','binary'].includes(look)):s.scene<8&&(['ascii','binary','dense'].includes(look)||[0,1,3,5,6].includes(s.scene))||(s.scene>=8&&(s.scene<10||look!=="original"))||look==='dots'||(look==='original'&&[2,4,7].includes(s.scene));
  $('#density').hidden=$('label[for=density]').parentElement.hidden=!adjustable;
  $('#framing').parentElement.hidden=[8,9].includes(s.scene);
  $('#tint').hidden=s.palette!=='custom';
  studio.classList.toggle('light',s.appearance==='light'||s.appearance==='system'&&system.matches);
  document.body.classList.toggle('coast',s.scene===10);
  clock(s);
  if(studio.open && !$('#gallery').hidden)list();
  render();
}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(s));$('#saved').textContent='Saved locally'}
  catch{$('#saved').textContent='Session only'}
}
function save(){
  persist();
  apply();
}
let noticeTimer;
function notice(msg,error=false){
  clearTimeout(noticeTimer);
  $('#noticeBar').hidden=!msg;
  $('#notice').textContent=msg;
  if(msg&&!error)noticeTimer=setTimeout(()=>notice(''),3600);
}
$('#dismiss').onclick=()=>{notice('');$('#done').focus()};
function ask(message,action){
  const dialog=$('#decision');
  if(dialog.open||!studio.open)return Promise.resolve(false);
  $('#question').textContent=message;
  $('#accept').textContent=action;
  dialog.returnValue='cancel';
  return new Promise(resolve=>{
    dialog.addEventListener('close',()=>resolve(dialog.returnValue==='yes'),{once:true});
    dialog.showModal();
  });
}
// Discover is an offline catalogue. Only explicitly added pieces participate in rotation.
const own=originals.map(id=>({id,name:names[id],group:'originals',slug:names[id].toLowerCase().replaceAll(' ','-'),tags:[topic(id)||'',categories[id],id===11||id===13?'knight':'']}));
const sorted=[...own,...catalogue].sort((a,b)=>a.name.localeCompare(b.name,'en'));
const byId=new Map(sorted.map(e=>[e.id,e]));
const pageSize=8;
let page=0,selected=null;
function inCollection(id){return id<18||s.added.includes(id)}
for(const [id,label] of Object.entries(groups)){
  const count=catalogue.filter(e=>e.group===id).length;
  $('#group').add(new Option(label+' ('+count+')',id));
}
function chooseArt(id){
  selected=id;
  peek(id);
  for(const item of $('#matches').children)item.setAttribute('aria-pressed',item.dataset.id===String(id));
  const member=inCollection(id);
  $('#picked').hidden=false;
  $('#pieceTitle').textContent=names[id];
  $('#pieceSource').textContent=(originals.includes(id)?'Asciium Original':'ASCII Magic · '+groups[records.get(id).group])+(member?' · In library':'');
  $('#applyArt').textContent=s.scene===id?'Applied':member?'Apply':'Add & apply';
  $('#applyArt').disabled=s.scene===id;
  $('#pinArt').textContent=s.pins.includes(id)?'Unpin':'Pin';
  $('#pinArt').setAttribute('aria-pressed',s.pins.includes(id));
  $('#dropArt').hidden=id<18||!member;
}
function discover(reset=false,keep=null){
  if(reset)page=0;
  selected=null;peek(-1);$('#picked').hidden=true;
  const group=$('#group').value,q=$('#artSearch').value.trim().toLowerCase();
  const parts=q.split(/\s+/);
  const hits=sorted.filter(e=>{
    if(group==='added'?!inCollection(e.id):group==='pinned'?!s.pins.includes(e.id):group==='magic'?e.group==='originals':group&&group!==e.group)return false;
    const words=[e.name,e.slug,e.group==='originals'?'Asciium Originals':'ASCII Magic',groups[e.group],...e.tags].join(' ').toLowerCase();
    return parts.every(part=>words.includes(part));
  });
  const result=ranked(hits.map(e=>e.id),s.pins).map(id=>byId.get(id));
  const index=keep===null?-1:result.findIndex(e=>e.id===keep);
  if(index>=0)page=Math.floor(index/pageSize);
  const pages=Math.max(1,Math.ceil(result.length/pageSize));
  page=Math.max(0,Math.min(page,pages-1));
  $('#count').textContent=result.length+' '+(result.length===1?'scene':'scenes');
  $('#pageNo').textContent=(page+1)+' / '+pages;
  $('#prevArt').disabled=page===0;$('#nextArt').disabled=page===pages-1;
  $('#nothing').hidden=!!result.length;
  clearCovers($('#matches'));
  $('#shelf').textContent=q?'Search results':group==='pinned'?'Pinned':group||page?'Discover':'Featured';
  for(const e of result.slice(page*pageSize,(page+1)*pageSize)){
    const item=button('',()=>chooseArt(e.id),$('#matches'));item.dataset.id=e.id;
    item.setAttribute('aria-pressed','false');item.title=e.name;
    cover(item,display(e.id));
    const label=document.createElement('span');label.textContent=e.name;item.append(label);
    const source=document.createElement('small');source.textContent=e.group==='originals'?'Asciium Original':'ASCII Magic';item.append(source);
    if(s.pins.includes(e.id)){
      const pin=document.createElement('b');pin.textContent='PIN';pin.setAttribute('aria-label','Pinned');item.append(pin);
    }else if(inCollection(e.id)){
      const added=document.createElement('b');added.textContent='✓';added.setAttribute('aria-label','In library');item.append(added);
    }
    item.onpointerenter=ev=>{if(ev.pointerType==='mouse')peek(e.id)};
    item.onpointerleave=()=>peek(selected??-1);
  }
  if(index>=0)chooseArt(keep);
}
$('#artSearch').oninput=()=>discover(true);
$('#group').onchange=()=>discover(true);
$('#prevArt').onclick=()=>{page--;discover()};
$('#nextArt').onclick=()=>{page++;discover()};
$('#applyArt').onclick=()=>{
  if(selected===null)return;
  const id=selected;
  if(!inCollection(id))s.added.unshift(id);
  preview=-1;s.scene=id;category='All';onlyFav=false;save();
  discover();chooseArt(id);
};
$('#pinArt').onclick=()=>{
  if(selected===null)return;
  const id=selected,pinned=s.pins.includes(id);
  s.pins=pinned?s.pins.filter(i=>i!==id):[id,...s.pins];save();
  discover(false,id);
  if(selected===null)($('#matches button')||$('#clearDiscover')).focus();
  else $('#pinArt').focus({preventScroll:true});
};
$('#dropArt').onclick=()=>{
  const id=selected;if(id===null||id<18)return;
  s.added=s.added.filter(i=>i!==id);s.favs=s.favs.filter(i=>i!==id);
  if(s.scene===id)s.scene=starter;
  preview=-1;save();discover();
};

const tabs=Array.from(studio.querySelectorAll('[role=tab]'));
function tab(id){
  search.close();
  if(id==='gallery')list();
  if(id==='discover')discover();
  peek(-1);
  for(const b of tabs){
    const selected=b.dataset.tab===id;
    b.tabIndex=selected?0:-1;
    b.setAttribute('aria-selected',String(selected));
    b.classList.toggle('active',selected);$('#'+b.dataset.tab).hidden=!selected;
  }
  if(!studio.open)studio.showModal();
  layout.preview();studio.scrollTop=0;$('#open').setAttribute('aria-expanded','true');
  $('#tab-'+id).focus({preventScroll:true});
}
for(const b of tabs)b.onclick=()=>tab(b.dataset.tab);
studio.querySelector('nav').onkeydown=e=>{
  const i=tabs.indexOf(e.target),n=tabs.length;
  if(i<0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const next=tabIndexFor(e.key,i,n);
  if(Number.isInteger(next)){e.preventDefault();tab(tabs[next].dataset.tab)}
};
$('#open').onclick=()=>tab('gallery');$('#name').onclick=()=>tab('gallery');
$('#close').onclick=$('#done').onclick=()=>studio.close();
studio.onclose=()=>{layout.preview();peek(-1);refreshContrast();$('#open').setAttribute('aria-expanded','false')};
studio.onclick=e=>{
  if(e.target!==studio)return;
  if(outside(studio.getBoundingClientRect(),e.clientX,e.clientY))studio.close();
};
studio.oninput=e=>{
  const el=e.target;
  if(el.type==='radio'&&el.closest('#homeOptions')){
    s[el.name]=el.value;save();return;
  }
  if(!Object.hasOwn(defaults,el.id))return;
  if(el.id==='greeting'){
    s.greeting=el.value;
    persist();updateGreeting(s);
    return;
  }
  if(el.id==='look'){s.styles[s.scene]=el.value;save();return}
  s[el.id]=el.type==='checkbox'?el.checked:el.type==='range'?el.valueAsNumber:el.value;save();
};
$('#clearLibrary').onclick=()=>{
  category='All';onlyFav=false;list();$('#categories button').focus();
};
$('#clearDiscover').onclick=()=>{
  $('#group').value='';$('#artSearch').value='';discover(true);$('#artSearch').focus();
};
$('#resetAdjustments').onclick=()=>{
  for(const id of Object.keys(limits))s[id]=defaults[id];
  save();notice('Adjustments reset.');
};
$('#filter').onclick=()=>{onlyFav=!onlyFav;list()};
$('#pause').onclick=()=>{s.paused=!s.paused;save()};
$('#reset').onclick=async()=>{
  if(!await ask('Reset settings, shortcuts, pins, added scenes and favourites?','Reset'))return;
  layout.cancel();s=structuredClone(defaults);onlyFav=false;category='All';save();discover(true);notice('Settings reset.');
};
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#expand').onclick=()=>$('#full').click();
document.onfullscreenchange=()=>{
  const label=document.fullscreenElement?'Exit fullscreen':'Fullscreen';
  $('#expand').title=label+' (F)';$('#expand').setAttribute('aria-label',label);
};
const layout=layoutControls(()=>s,save,ask,refreshContrast);
$('#layoutJump').onclick=()=>tab('edit');
const search=connectSearch({
  web,destination,display,cover,clearCovers,refreshContrast,
  items:()=>ranked(sorted.map(e=>e.id),s.pins).map(id=>byId.get(id)),
  choose:id=>{
    if(!inCollection(id))s.added.unshift(id);
    s.scene=id;category='All';onlyFav=false;preview=-1;save();
  }
});
$('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{tab('prefs');notice('Fullscreen is unavailable in this browser.',true)}
};
const home=$('#home');
let zenTimer;
function zen(enabled){
  clearTimeout(zenTimer);
  const hint=$('#zenHint');
  hint.textContent=enabled?'Double-click or press Esc to exit Zen':'';
  hint.classList.toggle('show',enabled);
  if(enabled)zenTimer=setTimeout(()=>hint.classList.remove('show'),2600);
  home.classList.toggle('zen',enabled);
  for(const el of home.querySelectorAll('header,#dock,footer'))el.inert=enabled;
}
home.addEventListener('dblclick',e=>{
  if(studio.open||e.button!==0||!(e.target===home||e.target.matches('canvas')))return;
  search.close();
  zen(!home.classList.contains('zen'));
});
document.onkeydown=e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||studio.open||e.target.matches('input,select,textarea'))return;
  if(!$('#sources').hidden||!$('#results').hidden)return;
  const key=e.key.toLowerCase();
  if(home.classList.contains('zen')){
    if(['escape','s','/',':','tab'].includes(key))zen(false);
    if(key==='escape'){e.preventDefault();return}
  }
  if(key==='a'&&s.quickRender&&!e.repeat&&!e.shiftKey&&!e.target.isContentEditable){
    if([8,9].includes(s.scene)||s.scene>=18&&!records.get(s.scene)?.square)return;
    e.preventDefault();
    s.styles[s.scene]=display().look==='dense'?'original':'dense';
    save();return;
  }
  const hot={s:()=>tab('edit'),f:()=>$('#full').click(),'/':()=>s.showSearch&&$('#query').focus(),':':()=>s.showSearch&&search.begin(),
    arrowleft:()=>step(-1),arrowright:()=>step(1),' ':()=>$('#pause').click()};
  if(e.key===' '&&e.target.matches('button'))return;
  const fn=hot[e.key.toLowerCase()];if(fn){e.preventDefault();fn()}
};
$('#export').onclick=()=>{
  const a=document.createElement('a');a.download='Asciium-settings.json';
  a.href=URL.createObjectURL(new Blob([JSON.stringify({asciium:2,settings:s},null,2)],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
$('#import').onchange=async e=>{
  try{
    const next=await readBackup(e.target.files[0],defaults,names);
    if(!await ask('Replace settings, pins, added scenes and favourites with this file?','Replace'))return;
    layout.cancel();s=next;if(s.scene===9&&!personal.ready)s.scene=starter;save();notice('Settings restored.');
  }catch{notice('Invalid or unsupported backup. Choose an Asciium JSON export up to 64 KB.',true)}
  finally{e.target.value=''}
};
$('#media').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    if(personal.ready&&!await ask('Replace your personal scene?','Replace'))return;
    await personal.load(f);listKey='';s.scene=9;save();
    try{await store('put',f);notice('Personal scene saved locally.')}
    catch{notice('Storage unavailable. Media will last for this tab only.',true)}
  }catch(err){notice(err.message,true)}
  finally{e.target.value=''}
};
$('#remove').onclick=async()=>{
  if(!await ask('Remove the personal scene from this browser?','Remove'))return;
  try{await store('delete')}catch{notice('Could not clear local storage.',true);return}
  personal.clear();s.favs=s.favs.filter(i=>i!==9);if(s.scene===9)s.scene=starter;save();notice('Personal scene removed.');
};
system.onchange=apply;
let resizeFrame;
addEventListener('resize',()=>{
  cancelAnimationFrame(resizeFrame);
  resizeFrame=requestAnimationFrame(()=>render(preview<0?s.scene:preview));
});
document.onvisibilitychange=()=>{clock(s);render()};
resize();
async function start(){
  clockSamples();
  if(s.scene!==9&&s.rotation!=='daily')apply();
  try{const file=await store('get');if(file)await personal.load(file)}catch{}
  if(s.scene===9&&!personal.ready)s.scene=starter;
  if(s.rotation==='daily'){
    s.scene=dailyScene(available().filter(i=>s.favs.includes(i)))??s.scene;
    apply();
  }else if(s.rotation==='all'||s.rotation==='fav'&&s.favs.some(i=>available().includes(i)))step(1,s.rotation==='fav');
  else if(personal.ready||document.body.dataset.scene===undefined)apply();
}
start();
