import {searchDefault} from './search.js';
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
export function readout(now,twelve,seconds,locale='en-GB'){
  const h=now.getHours();
  return {
    digits:pad(twelve?h%12||12:h)+':'+pad(now.getMinutes())+(seconds?':'+pad(now.getSeconds()):''),
    period:twelve?(h>=12?'PM':'AM'):'',
    weekday:now.toLocaleDateString(locale,{weekday:'long'}),
    date:now.toLocaleDateString(locale,{day:'2-digit',month:'short',year:'numeric'})
  };
}
export function greetingFor(hour){
  if(hour<5)return 'Good night';
  if(hour<12)return 'Good morning';
  if(hour<17)return 'Good afternoon';
  return 'Good evening';
}
export function updateGreeting(s,now=new Date()){
  const automatic=greetingFor(now.getHours());
  const message=s.showClock&&s.showGreeting?(s.greeting.trim()||automatic):'';
  const greet=$('greet'),field=$('greeting');
  if(greet.textContent!==message)greet.textContent=message;
  if(field.placeholder!==automatic)field.placeholder=automatic;
}
let last='',timer;
export function clock(s){
  clearTimeout(timer);
  if(document.hidden)return;
  const now=new Date(),interval=s.seconds?1000:60000;
  updateGreeting(s,now);
  if(!s.showClock)return;
  timer=setTimeout(()=>clock(s),interval-now.getTime()%interval+12);
  const face=readout(now,s.twelve,s.seconds,navigator.language),key=s.clockStyle+JSON.stringify(face);
  if(key===last)return;
  last=key;
  paintFace($('face'),s.clockStyle,face.digits);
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
  return {box:'0 0 '+(x-6)+' 34',paths:[{d:dots},{d:separators,colon:true}]};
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
  return {box:'0 0 '+(x-5)+' 35',paths:[{d:path},{d:colon,colon:true}]};
}

// Fixed advances keep the date and AM/PM still when the digits change.
// Each digit occupies its own 28 by 42 unit design grid.
const swissDigits=[
 'M14 3c-7.4 0-11 6.7-11 18s3.6 18 11 18 11-6.7 11-18S21.4 3 14 3Z',
 'M6 11l10-8v35.6',
 'M4 12c.7-5.7 4.7-9 10.4-9 6.1 0 10.1 3.8 10.1 9.5 0 4.3-2.5 7.6-7 12L3.5 38.5H25',
 'M4 10c1.4-4.5 5.1-7 10.3-7 6 0 9.7 3.5 9.7 8.8 0 5.1-4 8.4-10 8.4h-2m2 0c7 0 11.1 3.3 11.1 9.2 0 5.6-4.4 9.6-11.2 9.6-5.8 0-9.8-3-11-8.1',
 'M20 38.6V3.4H18L2 28h24',
 'M24 3.5H6.7L4.6 20c2.1-2.5 5.4-4 9.4-4 6.4 0 11 4.6 11 11.3C25 34.2 20.5 39 13.8 39 8 39 4.2 36 3 31',
 'M23.7 9.3C22.2 5 19 3 14.8 3 6.4 3 3 11 3 22.8 3 33 7 39 14.4 39 20.6 39 25 34.1 25 27.5 25 21 20.5 16 14.4 16 8 16 3.6 20.7 3.6 27',
 'M3 3.5H25C17.2 14 11.3 25.6 9.3 38.6',
 'M14 20c-5.8 0-9.5-3.4-9.5-8.4S8.2 3 14 3s9.5 3.6 9.5 8.6S19.8 20 14 20Zm0 0c-6.8 0-11 3.7-11 9.4S7.2 39 14 39s11-3.8 11-9.6S20.8 20 14 20Z',
 'M4.3 32.7C5.8 37 9 39 13.2 39 21.6 39 25 31 25 19.2 25 9 21 3 13.6 3 7.4 3 3 7.9 3 14.5 3 21 7.5 26 13.6 26 20 26 24.4 21.3 24.4 15'
];

function swiss(value){
  let width=0;
  const paths=Array.from(value,ch=>{
    const x=width;
    width+=ch===':'?11:29;
    const d=ch===':'?'M5 12a2.1 2.1 0 1 0 .01 0M5 30a2.1 2.1 0 1 0 .01 0':swissDigits[+ch];
    return {x,d,colon:ch===':'};
  });
  return {box:'0 0 '+(width-1)+' 42',paths};
}

export function faceData(style,value){
  return {matrix,led,swiss}[style](value);
}

function paintFace(svg,style,value){
  const {box,paths}=faceData(style,value);
  svg.setAttribute('viewBox',box);
  svg.setAttribute('data-face',style);
  svg.replaceChildren(...paths.map(({x,d,colon})=>{
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',d);
    if(x)path.setAttribute('transform','translate('+x+' 0)');
    if(colon)path.classList.add('separator');
    return path;
  }));
}

export function clockSamples(){
  for(const input of document.querySelectorAll('input[name=clockStyle]')){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('aria-hidden','true');
    paintFace(svg,input.value,'10:28');
    input.nextElementSibling.prepend(svg);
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

export function connectSearch({refreshContrast,items,choose,cover,clearCovers,display,web,destination}){
  const input=$('query'),switcher=$('source'),menu=$('sources'),results=$('results'),bar=$('center');
  const status=$('searchStatus');
  let matches=[],active=-1,announcement;
  function emptyStatus(empty){
    clearTimeout(announcement);
    if(!empty)status.textContent='';
    else if(!status.textContent)announcement=setTimeout(()=>{status.textContent='No matching themes'},300);
  }
  const isTheme=()=>input.value.trimStart().startsWith(':');
  const options=Array.from(menu.querySelectorAll('button'));
  function position(){
    const rect=bar.getBoundingClientRect();
    const up=rect.top-document.querySelector('header').getBoundingClientRect().bottom;
    const down=document.querySelector('footer').getBoundingClientRect().top-rect.bottom;
    const above=up>down;
    bar.classList.toggle('above',above);
    bar.style.setProperty('--room',Math.max(48,Math.max(up,down)-16)+'px');
  }
  function close(keepStatus=false){
    if(!keepStatus)emptyStatus(false);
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
    close(true);position();
    matches=matchThemes(input.value.trimStart().slice(1),items());
    results.hidden=false;
    input.setAttribute('aria-expanded','true');
    emptyStatus(!matches.length);
    if(!matches.length){
      const empty=document.createElement('div');
      empty.setAttribute('role','option');empty.setAttribute('aria-disabled','true');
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
    if(bar.dataset.style==='compact'&&e.button===0)e.preventDefault();
  };
  switcher.onclick=()=>{if(menu.hidden)openMenu();else{close();switcher.focus()}};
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
  addEventListener('resize',()=>{if(!menu.hidden||!results.hidden)position()});
  bar.addEventListener('transitionend',e=>{
    if(e.target===bar&&e.propertyName==='max-width')refreshContrast();
  });
  addEventListener('pageshow',refresh);
  return {refresh,begin,close};
}
