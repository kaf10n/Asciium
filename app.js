import {originals,starter,categories,recommended,styleFor,styleName,ranked} from './selection.js';
import {cover,clearCovers} from './covers.js';
import {groups,catalogue,records} from './catalog.js';
import {nocturnes} from './nocturnes.js';
import {destination} from './search.js';
import {names,resize,run} from './scene.js';
import {personal,store} from './media.js';
const $=q=>document.querySelector(q);
const studio=$('#studio'), key='asciium.v1',system=matchMedia('(prefers-color-scheme: light)');
const defaults={scene:starter,pins:[],added:[],framing:'auto',look:'auto',styles:{},speed:100,brightness:100,contrast:100,density:100,
  appearance:'dark',palette:'native',ink:'#ffa06b',showClock:true,showSearch:true,
  seconds:false,twelve:false,greeting:'',engine:'Google',rotation:'off',favs:[],
  paused:matchMedia('(prefers-reduced-motion: reduce)').matches};
const limits={speed:[25,200],brightness:[25,125],contrast:[50,150],density:[50,150]};
for(const [id,[min,max]] of Object.entries(limits)){
  $('#sliders').insertAdjacentHTML('beforeend','<label for="'+id+'">'+id.toUpperCase()+'<output id="'+id+'Val"></output></label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="5">');
}
function validate(data){
  const out=structuredClone(defaults);
  for(const [id,v] of Object.entries(data)){
    if(!Object.hasOwn(defaults,id)||typeof v!==typeof defaults[id])continue;
    const el=$('#'+id);
    if(el?.options&&![...el.options].some(o=>o.value===v))continue;
    if(limits[id]&&(v<limits[id][0]||v>limits[id][1]))continue;
    if(id==='styles'){
      for(const [index,style] of Object.entries(v||{})){
        if(Number.isInteger(+index)&&String(+index)===index&&names[+index]&&(index>=11&&index<18&&style==='classic'||['auto','original','ascii','dense','binary','dots'].includes(style)))out.styles[index]=style;
      }
      continue;
    }
    if(id==='scene'&&(!Number.isInteger(v)||!names[v]))continue;
    if(id==='ink'&&!/^#[\da-f]{6}$/i.test(v))continue;
    if(id==='greeting'&&v.length>32)continue;
    if(id==='added'){if(Array.isArray(v))out.added=[...new Set(v.filter(n=>n>=18&&records.has(n)))];continue}
    if(id==='pins'){if(Array.isArray(v))out.pins=[...new Set(v.filter(n=>Number.isInteger(n)&&names[n]&&n!==9))];continue}
    if(id==='favs'){if(Array.isArray(v))out.favs=[...new Set(v.filter(i=>Number.isInteger(i)&&names[i]))];continue}
    out[id]=v;
  }
  if(out.scene>=18&&!out.added.includes(out.scene))out.scene=starter;
  out.favs=out.favs.filter(i=>i<18||out.added.includes(i));
  if(!data.styles && out.look==='original')out.look='auto';
  return out;
}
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
function clock(){
  const now=new Date();
  $('time').textContent=now.toLocaleTimeString(s.twelve?'en-US':'en-GB',
    {hour:'2-digit',minute:'2-digit',second:s.seconds?'2-digit':undefined,hour12:s.twelve});
  $('#date').textContent=now.toLocaleDateString('en-GB',{weekday:'short',month:'short',day:'numeric'});
}
setInterval(clock,1000);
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
  $('#tip').textContent=!$('#list').childElementCount?'No matches. Try All or turn off Favourites.':
    s.rotation==='fav'&&!s.favs.length?'Star a scene to start rotation.':'Select a scene to keep it. Stars save favourites.';
}
function apply(){
  for(const [id,v] of Object.entries(s)){
    const el=$('#'+id);
    if(!el||!['INPUT','SELECT'].includes(el.tagName))continue;
    if(el.type==='checkbox')el.checked=v;else if(el.value!==String(v))el.value=v;
    if(limits[id])$('#'+id+'Val').textContent=id==='speed'?(v/100).toFixed(2)+'×':v+'%';
  }
  $('#clock').hidden=!s.showClock;$('#greet').textContent=s.greeting;
  $('form').hidden=!s.showSearch;$('#query').setAttribute('aria-label','Search '+s.engine+' or type a URL');
  $('#send').title='Search with '+s.engine;
  $('#pause').textContent=s.paused?'Play':'Pause';
  $('#name').textContent=numberOf(s.scene)+' / '+names[s.scene];
  $('#current').textContent=names[s.scene];$('#remove').hidden=!personal.ready;
  const select=$('#look');
  select.querySelector('[value=original]').textContent=s.scene>=11&&s.scene<18?'Pixel art':'Original';
  select.querySelector('[value=classic]').hidden=s.scene<11||s.scene>=18;
  select.value=s.styles[s.scene]||(s.look==='classic'?'auto':s.look);
  $('#recommendation').textContent='Recommended · '+recommended(s.scene)+'  /  Saved per scene';
  const look=display().look;
  const adjustable=s.scene>=18?(look==='dots'||records.get(s.scene).square&&['original','ascii','dense','binary'].includes(look)):s.scene<8&&(['ascii','binary','dense'].includes(look)||[0,1,3,5,6].includes(s.scene))||(s.scene>=8&&(s.scene<10||look!=="original"))||look==='dots'||(look==='original'&&[2,4,7].includes(s.scene));
  $('#density').hidden=$('label[for=density]').hidden=!adjustable;
  $('#framing').parentElement.hidden=[8,9].includes(s.scene);
  $('#tint').hidden=s.palette!=='custom';
  studio.classList.toggle('light',s.appearance==='light'||s.appearance==='system'&&system.matches);
  document.body.classList.toggle('coast',s.scene===10);
  clock();list();render();
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(s));$('#saved').textContent='Saved locally'}
  catch{$('#saved').textContent='Session only'}
  apply();
}
function notice(msg){$('#notice').textContent=msg}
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
function discover(reset=false){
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
  const pages=Math.max(1,Math.ceil(result.length/pageSize));
  page=Math.max(0,Math.min(page,pages-1));
  $('#count').textContent=result.length+' '+(result.length===1?'piece':'pieces');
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
  if(!pinned){$('#group').value='';$('#artSearch').value=''}
  discover(!pinned);
  if([...$('#matches').children].some(el=>+el.dataset.id===id))chooseArt(id);
};
$('#dropArt').onclick=()=>{
  const id=selected;if(id===null||id<18)return;
  s.added=s.added.filter(i=>i!==id);s.favs=s.favs.filter(i=>i!==id);
  if(s.scene===id)s.scene=starter;
  preview=-1;save();discover();
};

function tab(id){
  if(id==='discover')discover();
  peek(-1);
  for(const b of document.querySelectorAll('[data-tab]')){
    const selected=b.dataset.tab===id;
    b.classList.toggle('active',selected);$('#'+b.dataset.tab).hidden=!selected;
  }
  if(!studio.open)studio.showModal();
  studio.scrollTop=0;$('#open').setAttribute('aria-expanded','true');notice('');
}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>tab(b.dataset.tab);
$('#open').onclick=()=>tab('gallery');$('#name').onclick=()=>tab('gallery');
$('#close').onclick=$('#done').onclick=()=>studio.close();
studio.onclose=()=>{peek(-1);$('#open').setAttribute('aria-expanded','false')};
studio.onclick=e=>{
  const r=studio.getBoundingClientRect();
  if(e.target===studio&&(e.clientX<r.left||e.clientY<r.top))studio.close();
};
studio.oninput=e=>{
  const el=e.target;if(!Object.hasOwn(defaults,el.id))return;
  if(el.id==='look'){s.styles[s.scene]=el.value;save();return}
  s[el.id]=el.type==='checkbox'?el.checked:el.type==='range'?el.valueAsNumber:el.value;save();
};
$('#filter').onclick=()=>{onlyFav=!onlyFav;list()};
$('#pause').onclick=()=>{s.paused=!s.paused;save()};
$('#reset').onclick=()=>{
  if((s.favs.length||s.added.length||s.pins.length)&&!confirm('Reset settings, pins, added scenes and favourites?'))return;
  s=structuredClone(defaults);onlyFav=false;category='All';save();discover(true);notice('Settings reset.');
};
const query = $('#query');
function refreshQuery() {
  $('#clear').hidden = !query.value;
  $('#send').disabled = !query.value.trim();
  $('#keyHint').hidden = !!query.value;
}
query.oninput = refreshQuery;
$('#clear').onclick = () => {
  query.value = '';
  refreshQuery();
  query.focus();
};
query.onkeydown = e => {
  if (e.key !== 'Escape' || e.isComposing) return;
  if (query.value) $('#clear').click();
  else query.blur();
};
$('form').onsubmit = event => {
  event.preventDefault();
  const target = destination(query.value, s.engine);
  if (target) location.assign(target);
};
addEventListener('pageshow',refreshQuery);
$('#full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{tab('prefs');notice('Fullscreen is unavailable in this browser.')}
};
document.onkeydown=e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||studio.open||e.target.matches('input,select,textarea'))return;
  const hot={s:()=>tab('edit'),f:()=>$('#full').click(),'/':()=>$('#query').focus(),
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
    const f=e.target.files[0];if(f.size>65536)throw Error();
    const data=JSON.parse(await f.text());
    if(data.asciium!==2||!data.settings||typeof data.settings!=='object')throw Error();
    const next=validate(data.settings);
    if(!confirm('Replace settings, pins, added scenes and favourites with this file?'))return;
    s=next;if(s.scene===9&&!personal.ready)s.scene=starter;save();notice('Settings restored.');
  }catch{notice('Choose an Asciium settings JSON file.')}
  finally{e.target.value=''}
};
$('#media').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    if(personal.ready&&!confirm('Replace your personal scene?'))return;
    await personal.load(f);listKey='';s.scene=9;save();
    try{await store('put',f);notice('Personal scene saved locally.')}
    catch{notice('Storage unavailable. Media will last for this tab only.')}
  }catch(err){notice(err.message)}
  finally{e.target.value=''}
};
$('#remove').onclick=async()=>{
  if(!confirm('Remove the personal scene from this browser?'))return;
  try{await store('delete')}catch{notice('Could not clear local storage.');return}
  personal.clear();s.favs=s.favs.filter(i=>i!==9);if(s.scene===9)s.scene=starter;save();notice('Personal scene removed.');
};
system.onchange=apply;
addEventListener('resize',()=>{resize();render()});
document.onvisibilitychange=()=>render();
resize();
async function start(){
  if(s.scene!==9)apply();
  try{const file=await store('get');if(file)await personal.load(file)}catch{}
  if(s.scene===9&&!personal.ready)s.scene=starter;
  if(s.rotation==='all'||s.rotation==='fav'&&s.favs.some(i=>available().includes(i)))step(1,s.rotation==='fav');
  else if(personal.ready||!listKey)apply();
}
start();
