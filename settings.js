import {web} from './search.js';
export const limits={speed:[25,200],brightness:[25,125],contrast:[50,150],density:[50,150]};
const options={
  clockStyle:["matrix","swiss","led"],
  searchStyle:["studio","glass","terminal","compact"],
  placement:["upper","centre","lower"],
  framing:['auto','fit','fill'],look:['auto','original','ascii','dense','binary','dots','classic'],
  appearance:['dark','light','system'],palette:['native','mono','amber','ice','custom'],
  rotation:['off','all','fav','daily']
};
const object=x=>x!==null && typeof x==='object' && Object.getPrototypeOf(x)===Object.prototype;
function requireValid(ok){if(!ok)throw Error('Invalid settings')}
export function shortcut(label,address){
  requireValid(typeof label==='string'&&typeof address==='string');
  const name=label.trim(),url=web(address.trim());
  requireValid(name&&name.length<=24&&!/[\x00-\x1f\x7f]/.test(name));
  requireValid(url&&url.length<=1024);
  return {name,url};
}
export function validateSettings(data,defaults,names){
  requireValid(object(data));
  const out=structuredClone(defaults);
  const validId=n=>Number.isInteger(n)&&n>=0&&n<names.length&&!!names[n];
  for(const [key,v] of Object.entries(data)){
    // Older profiles selected a provider. Only the browser decides now.
    if(key==='engine'){
      requireValid(['Google','DuckDuckGo','Bing'].includes(v));
      continue;
    }
    requireValid(Object.hasOwn(defaults,key)&&typeof v===typeof defaults[key]);
    // Keep the row when loading older nine-position layouts or backups.
    if(key==='placement' && /^(upper|centre|lower)-(left|right)$/.test(v)){
      out.placement=v.split('-')[0];
      continue;
    }
    if(key==='clockStyle'&&['vesper','thorn','relic','dial'].includes(v)){
      out.clockStyle='matrix';
      continue;
    }
    if(Object.hasOwn(options,key))requireValid(options[key].includes(v));
    if(Object.hasOwn(limits,key)){
      const [min,max]=limits[key];
      requireValid(Number.isInteger(v)&&v>=min&&v<=max&&v%5===0);
    }
    if(key==='ink')requireValid(/^#[0-9a-f]{6}$/i.test(v));
    if(key==='greeting')requireValid(v.length<=32&&!/[\u0000-\u001f\u007f]/.test(v));
    if(key==='shortcuts'){
      requireValid(Array.isArray(v)&&v.length<=6);
      out.shortcuts=v.map(item=>shortcut(item?.name,item?.url));
      continue;
    }
    if(key==='scene')requireValid(validId(v));
    if(key==='styles'){
      requireValid(object(v));
      for(const [index,style] of Object.entries(v)){
        const id=Number(index);
        requireValid(String(id)===index&&validId(id)&&options.look.includes(style));
        if(style==='classic')requireValid(id>=11&&id<18);
        out.styles[id]=style;
      }
      continue;
    }
    if(['added','favs','pins'].includes(key)){
      requireValid(Array.isArray(v)&&v.length<=names.length&&v.every(validId));
      if(key==='pins')requireValid(!v.includes(9));
      if(key==='added')requireValid(v.every(id=>id>=18));
      out[key]=[...new Set(v)];
      continue;
    }
    out[key]=v;
  }
  requireValid(out.scene<18||out.added.includes(out.scene));
  requireValid(out.favs.every(id=>id<18||out.added.includes(id)));
  if(!data.styles&&out.look==='original')out.look='auto';
  return out;
}

export async function readBackup(file,defaults,names){
  requireValid(file&&file.size>0&&file.size<=65536);
  const data=JSON.parse(await file.text());
  requireValid(object(data)&&Object.keys(data).length===2&&data.asciium===2);
  requireValid(object(data.settings)&&Object.hasOwn(data.settings,'scene'));
  return validateSettings(data.settings,defaults,names);
}
