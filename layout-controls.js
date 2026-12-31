import {shortcut} from './settings.js';
const $=id=>document.getElementById(id);
export function outside(rect,x,y){
  return x<rect.left||x>=rect.right||y<rect.top||y>=rect.bottom;
}
export function tabIndexFor(key,i,n){
  return {Home:0,End:n-1,ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n}[key];
}
export function moveShortcut(items,i,j,editing){
  if(i<0||j<0||i>=items.length||j>=items.length)return editing;
  [items[i],items[j]]=[items[j],items[i]];
  return editing===i?j:editing===j?i:editing;
}
export function layoutControls(get,save,ask,refreshContrast){
  const home=$('home'),dock=$('dock'),links=$('links'),form=$('linkForm');
  let editing=-1,last='';
  function preview(){
    const panel=$('studio');
    if(panel.open&&(!$('edit').hidden||!$('prefs').hidden)){
      const small=innerWidth<=850;
      const w=small?innerWidth:innerWidth-panel.offsetWidth;
      const h=small?innerHeight-panel.offsetHeight:innerHeight;
      const scale=Math.min(w/innerWidth,h/innerHeight);
      home.style.transform='translate('+((w-innerWidth*scale)/2)+'px,'+((h-innerHeight*scale)/2)+'px) scale('+scale+')';
    }else home.style.transform='';
  }
  function space(){
    const header=document.querySelector('header');
    const start=(header.offsetTop+header.offsetHeight+14)+'px';
    if(dock.style.getPropertyValue('--start')===start)return;
    dock.style.setProperty('--start',start);
    if(get().placement==='upper')refreshContrast();
  }
  const nav=$('studio').querySelector('nav'),picked=$('picked');
  const sizes=new ResizeObserver(entries=>{
    for(const entry of entries){
      if(entry.target===nav){
        if(nav.offsetHeight)$('studio').style.setProperty('--nav-height',nav.offsetHeight+'px');
      }else if(entry.target===picked){
        if(picked.offsetHeight)$('studio').style.setProperty('--picked-height',picked.offsetHeight+'px');
      }else space();
    }
  });
  sizes.observe(document.querySelector('header'));
  sizes.observe(nav);
  sizes.observe(picked);
  addEventListener('resize',()=>{preview();space()});
  const radios=Array.from($('positions').querySelectorAll('input'));
  for(const input of radios)input.onchange=()=>{get().placement=input.value;save()};
  $('studioSearch').onchange=e=>{get().showSearch=e.target.checked;save()};
  function cancel(){
    form.reset();editing=-1;$('cancelEdit').hidden=true;
    $('linkSave').textContent='Add';info();
  }
  function info(){
    const count=get().shortcuts.length;
    form.hidden=count>=6&&editing===-1;
    $('linkInfo').textContent=count===6?'6/6 shortcuts saved. Edit or remove a shortcut to make changes.':count+' / 6 saved locally. Settings exports include URLs.';
  }
  $('cancelEdit').onclick=cancel;
  function action(row,name,text,fn){
    const button=document.createElement('button');
    button.type='button';button.textContent=text;button.title=name;
    button.setAttribute('aria-label',name);button.onclick=fn;row.append(button);return button;
  }
  function move(i,delta){
    const items=get().shortcuts,j=i+delta;
    if(j<0||j>=items.length)return;
    editing=moveShortcut(items,i,j,editing);
    save();
    const row=$('entries').children[j];
    const next=row.querySelector(delta<0?'.up':'.down');
    (next.disabled?row.querySelector('.move:not(:disabled)'):next).focus();
    $('linkInfo').textContent=items[j].name+' moved to position '+(j+1)+' of '+items.length+'.'+(items.length===6?' 6/6 shortcuts saved.':'');
  }
  function draw(items){
    links.replaceChildren();$('entries').replaceChildren();
    items.forEach(({name,url},i)=>{
      const a=document.createElement('a');
      a.href=url;a.rel='noreferrer noopener';a.textContent=name;a.title=name+' / '+url;links.append(a);
      const row=document.createElement('div'),title=document.createElement('span');
      title.textContent=name;title.title=url;row.append(title);
      for(const [delta,direction,symbol] of [[-1,'up','↑'],[1,'down','↓']]){
        const control=action(row,'Move '+name+' '+direction,symbol,()=>move(i,delta));
        control.className='move '+direction;
        control.disabled=i+delta<0||i+delta>=items.length;
      }
      action(row,'Edit '+name,'Edit',()=>{
        editing=i;info();form.hidden=false;$('cancelEdit').hidden=false;
        $('linkName').value=name;$('linkUrl').value=url;$('linkSave').textContent='Save';
        $('linkName').focus();
      });
      action(row,'Remove '+name,'Remove',async()=>{
        if(!await ask('Remove '+name+' from shortcuts?','Remove'))return;
        get().shortcuts.splice(i,1);
        if(editing===i)cancel();
        else if(editing>i)editing--;
        save();$('linkName').focus();
      });
      $('entries').append(row);
    });
    info();
  }
  form.onsubmit=e=>{
    e.preventDefault();
    const items=get().shortcuts;
    if(editing<0&&items.length>=6)return;
    let entry;
    try{entry=shortcut($('linkName').value,$('linkUrl').value)}
    catch{$('linkInfo').textContent='Enter a name and an HTTP or HTTPS address without login details.';return}
    if(items.some((v,i)=>i!==editing&&v.url===entry.url)){
      $('linkInfo').textContent='This address is already saved.';return;
    }
    if(editing<0)items.push(entry);else items[editing]=entry;
    cancel();save();if(!form.hidden)$('linkName').focus();
  };
  function update(){
    const s=get(),key=JSON.stringify(s.shortcuts);
    for(const input of radios)input.checked=input.value===s.placement;
    dock.dataset.place=s.placement;
    $('studioSearch').checked=s.showSearch;
    $('manage').hidden=!s.showShortcuts;
    links.hidden=!s.showShortcuts||!s.shortcuts.length;
    dock.hidden=links.hidden&&!s.showSearch;
    if(last!==key){draw(s.shortcuts);last=key}
  }
  return {update,cancel,preview};
}
