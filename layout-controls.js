import {shortcut} from './settings.js';
const $=id=>document.getElementById(id);
export function layoutControls(get,save){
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
    dock.style.setProperty('--start',(header.offsetTop+header.offsetHeight+14)+'px');
  }
  new ResizeObserver(space).observe(document.querySelector('header'));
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
    $('linkInfo').textContent=count+' / 6 saved locally. Settings exports include URLs.';
  }
  $('cancelEdit').onclick=cancel;
  function action(row,name,text,fn){
    const button=document.createElement('button');
    button.type='button';button.textContent=text;button.title=name;
    button.setAttribute('aria-label',name);button.onclick=fn;row.append(button);
  }
  function draw(items){
    links.replaceChildren();$('entries').replaceChildren();
    items.forEach(({name,url},i)=>{
      const a=document.createElement('a');
      a.href=url;a.rel='noreferrer noopener';a.textContent=name;a.title=name+' / '+url;links.append(a);
      const row=document.createElement('div'),title=document.createElement('span');
      title.textContent=name;title.title=url;row.append(title);
      action(row,'Edit '+name,'Edit',()=>{
        editing=i;form.hidden=false;$('cancelEdit').hidden=false;
        $('linkName').value=name;$('linkUrl').value=url;$('linkSave').textContent='Save';
        $('linkName').focus();
      });
      action(row,'Remove '+name,'Remove',()=>{
        if(!confirm('Remove '+name+' from shortcuts?'))return;
        get().shortcuts.splice(i,1);cancel();save();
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
    $('positionName').textContent=s.placement.replace('-',' ').replace(/^(upper|lower)$/,'$1 centre');
    $('studioSearch').checked=s.showSearch;
    $('manage').hidden=!s.showShortcuts;
    links.hidden=!s.showShortcuts||!s.shortcuts.length;
    dock.hidden=links.hidden&&!s.showSearch;
    if(last!==key){draw(s.shortcuts);last=key}
  }
  return {update,cancel,preview};
}
