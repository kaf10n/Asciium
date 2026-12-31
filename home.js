import {searchDefault} from './search.js';
import {drawInscription} from './inscription.js';
// Matrix digits use five-bit scanlines. All clock faces are local.
const digits=[
  [14,17,17,17,17,17,14], [4,12,4,4,4,4,14],
  [14,17,1,2,4,8,31], [30,1,1,14,1,1,30],
  [2,6,10,18,31,2,2], [31,16,16,30,1,1,30],
  [14,16,16,30,17,17,14], [31,1,2,4,8,8,8],
  [14,17,17,14,17,17,14], [14,17,17,15,1,1,14]
];
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
export function readout(now,twelve,seconds){
  const h=now.getHours();
  return {
    digits:pad(twelve?h%12||12:h)+':'+pad(now.getMinutes())+(seconds?':'+pad(now.getSeconds()):''),
    period:twelve?(h>=12?'PM':'AM'):'',
    weekday:now.toLocaleDateString('en-GB',{weekday:'long'}),
    date:now.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})
  };
}
let last='',timer;
export function clock(s){
  clearTimeout(timer);
  if(document.hidden||!s.showClock)return;
  const now=new Date(),interval=s.seconds?1000:60000;
  timer=setTimeout(()=>clock(s),interval-now.getTime()%interval+12);
  const face=readout(now,s.twelve,s.seconds),key=s.clockStyle+JSON.stringify(face);
  if(key===last)return;
  last=key;
  if(s.clockStyle==='led')led(face.digits);
  else if(s.clockStyle==='matrix')matrix(face.digits);
  else if(s.clockStyle==='dial')dial(now,s.seconds);
  else if(s.clockStyle!=='swiss')drawInscription($('inscription'),s.clockStyle,face.digits);
  $('numerals').textContent=face.digits;
  $('period').textContent=face.period;
  $('day').textContent=face.weekday;
  $('date').textContent=face.date;
  $('spokenTime').textContent=face.digits+' '+face.period;
  $('time').dateTime=[pad(now.getHours()),pad(now.getMinutes()),pad(now.getSeconds())].join(':');
}

function matrix(value){
  let dots='',separators='',x=0;
  const dot=(x,y)=>'M'+x+' '+y+'h4v4h-4Z';
  for(const ch of value){
    if(ch===':'){
      separators+=dot(x+1,10)+dot(x+1,25);
      x+=12;continue;
    }
    digits[+ch].forEach((bits,y)=>{
      for(let j=0;j<5;j++)if(bits&(16>>j))dots+=dot(x+j*5,y*5);
    });
    x+=30;
  }
  $('face').setAttribute('viewBox','0 0 '+(x-6)+' 34');
  $('pixels').setAttribute('d',dots);
  $('separators').setAttribute('d',separators);
}

// Segment order runs clockwise from the top, with the centre bar last.
const segments=[63,6,91,79,102,109,125,7,127,111];
function led(value){
  let path='',colon='',x=0;
  for(const ch of value){
    if(ch===':'){
      colon+='M'+(x+2)+' 9h4v4h-4Z M'+(x+2)+' 22h4v4h-4Z ';
      x+=12;continue;
    }
    const mask=segments[Number(ch)];
    const h=y=>'M'+(x+2.5)+' '+y+'l2 -2h11l2 2 -2 2h-11Z ';
    const v=(dx,y)=>'M'+(x+dx)+' '+y+'l2 2v9l-2 2 -2 -2v-9Z ';
    [h(2),v(18,3),v(18,19),h(33),v(2,19),v(2,3),h(17.5)].forEach((part,i)=>{
      if(mask&(1<<i))path+=part;
    });
    x+=25;
  }
  $('face').setAttribute('viewBox','0 0 '+(x-5)+' 35');
  $('pixels').setAttribute('d',path);
  $('separators').setAttribute('d',colon);
}
export function angles(now,seconds){
  const sec=seconds?now.getSeconds():0,min=now.getMinutes()+sec/60;
  return {hours:(now.getHours()%12)*30+min/2,minutes:min*6,sweep:sec*6};
}
function dial(now,seconds){
  if(!$('ticks').hasAttribute('d')){
    let ticks='';
    for(let i=0;i<60;i++){
      const t=i*Math.PI/30,point=r=>[r*Math.sin(t),-r*Math.cos(t)].map(x=>x.toFixed(2)).join(' ');
      ticks+='M'+point(28)+'L'+point(i%5?27:23);
    }
    $('ticks').setAttribute('d',ticks);
  }
  $('sweep').style.display=seconds?'':'none';
  for(const [id,angle] of Object.entries(angles(now,seconds))){
    $(id).setAttribute('transform','rotate('+angle+')');
  }
}

export function matchThemes(text,items){
  const query=text.trim().toLowerCase().replace(/\s+/g,' ');
  if(!query)return items.slice(0,4);
  const words=query.split(' ');
  // Preserve pinned and featured order within each relevance tier.
  const tiers=[[],[],[],[]];
  for(const item of items){
    const name=item.name.toLowerCase();
    if(name===query)tiers[0].push(item);
    else if(name.startsWith(query))tiers[1].push(item);
    else if(words.every(q=>name.includes(q)))tiers[2].push(item);
    else{
      const search=[name,item.slug,item.group,...item.tags].join(' ').toLowerCase();
      if(words.every(q=>search.includes(q)))tiers[3].push(item);
    }
  }
  return tiers.flat().slice(0,4);
}

export function connectSearch({items,choose,cover,clearCovers,display,web,destination}){
  const input=$('query'),switcher=$('source'),menu=$('sources'),results=$('results'),bar=$('center');
  let matches=[],active=-1;
  const isTheme=()=>input.value.trimStart().startsWith(':');
  const options=Array.from(menu.querySelectorAll('button'));
  function position(){
    const rect=bar.getBoundingClientRect();
    const above=rect.top>innerHeight-rect.bottom;
    bar.classList.toggle('above',above);
    bar.style.setProperty('--room',Math.max(50,(above?rect.top:innerHeight-rect.bottom)-20)+'px');
  }
  function close(){
    menu.hidden=results.hidden=true;
    switcher.setAttribute('aria-expanded','false');
    input.setAttribute('aria-expanded','false');
    input.removeAttribute('aria-activedescendant');
    clearCovers(results);matches=[];active=-1;
  }
  function mark(i){
    if(!matches.length)return;
    active=(i+matches.length)%matches.length;
    Array.from(results.children).forEach((b,k)=>b.setAttribute('aria-selected',k===active));
    const el=results.children[active];
    input.setAttribute('aria-activedescendant',el.id);
    el.scrollIntoView({block:'nearest'});
  }
  function apply(id){
    input.value='';refresh();input.blur();choose(id);
  }
  function suggest(){
    close();position();
    matches=matchThemes(input.value.trimStart().slice(1),items());
    results.hidden=false;
    input.setAttribute('aria-expanded','true');
    if(!matches.length){
      const empty=document.createElement('div');
      empty.className='empty';empty.textContent='No matching themes';
      results.append(empty);return;
    }
    for(const [i,item] of matches.entries()){
      const el=document.createElement('div');
      el.id='match-'+i;el.setAttribute('role','option');
      cover(el,display(item.id));
      const title=document.createElement('span');title.textContent=item.name;el.append(title);
      el.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault()};
      el.onclick=()=>apply(item.id);
      el.onpointermove=()=>{if(active!==i)mark(i)};
      results.append(el);
    }
    mark(0);
  }
  function refresh(){
    input.setCustomValidity('');
    const q=input.value.trim(),theme=isTheme();
    input.placeholder='Search or type a URL';
    input.setAttribute('aria-label',theme?'Find a theme':input.placeholder);
    options[0].setAttribute('aria-pressed',String(!theme));
    options[1].setAttribute('aria-pressed',String(theme));
    $('clear').hidden=!input.value;
    $('keyHint').hidden=!!input.value;
    $('send').disabled=!q;
    bar.classList.toggle('finding',theme);
    const action=theme?'Apply theme':web(q)?'Open address':'Search with your browser default';
    $('send').title=action;$('send').setAttribute('aria-label',action);
    if(theme&&document.activeElement===input)suggest();else close();
  }
  function openMenu(){
    close();position();menu.hidden=false;
    switcher.setAttribute('aria-expanded','true');
    options[isTheme()?1:0].focus();
  }
  // Keep the switcher in place between pointer down and click on the compact bar.
  switcher.onpointerdown=e=>{
    if(document.activeElement===input&&bar.dataset.style==='compact')e.preventDefault();
  };
  switcher.onclick=()=>menu.hidden?openMenu():close();
  switcher.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();openMenu()}};
  menu.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();close();switcher.focus();return}
    const delta={ArrowUp:-1,ArrowDown:1}[e.key];
    if(delta){e.preventDefault();options[(options.indexOf(e.target)+delta+options.length)%options.length].focus()}
  };
  function begin(){
    input.value=':';input.focus();refresh();
  }
  options.forEach(el=>el.onclick=()=>{
    close();
    if(el.id==='findTheme'){begin();return}
    if(isTheme())input.value='';
    input.focus();refresh();
  });
  $('search').onclick=e=>{if(e.target===$('search'))input.focus()};
  input.oninput=refresh;
  input.onfocus=refresh;
  $('clear').onclick=()=>{input.value='';input.focus();refresh()};
  input.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){
      e.preventDefault();
      if(input.value)$('clear').click();else input.blur();
    }else if(isTheme()&&(e.key==='ArrowDown'||e.key==='ArrowUp')){
      e.preventDefault();
      mark(active+(e.key==='ArrowDown'?1:-1));
    }
  };
  $('search').onsubmit=e=>{
    e.preventDefault();
    if(isTheme()){
      if(matches[active])apply(matches[active].id);
      else input.focus();
      return;
    }
    const target=destination(input.value);
    if(typeof target==='string')return location.assign(target);
    if(target){
      const submitted=input.value;
      searchDefault(target).catch(()=>{
        if(input.value!==submitted)return;
        input.setCustomValidity('Browser search unavailable. Use the address bar or try again.');
        input.reportValidity();
      });
      return;
    }
    if(input.value.trim()){
      input.setCustomValidity('Nothing was sent. Enter a single web address without login details, or remove links from your search.');
      input.reportValidity();
    }
  };
  document.addEventListener('pointerdown',e=>{if(!bar.contains(e.target))close()});
  document.addEventListener('focusin',e=>{
    if(!bar.contains(e.target)||(!menu.hidden&&!menu.contains(e.target)&&e.target!==switcher))close();
  });
  addEventListener('resize',position);
  addEventListener('pageshow',refresh);
  return {refresh,begin,close};
}
