import {catalogue} from './catalog.js';
// Release order for all new installations. Local pins take precedence without
// changing anyone else's choices. Use core IDs and stable ASCII Magic slugs.
export const originals=[11,16,13,10,14,12,15,17,8];
const release=[11,0,16,1,13,2,10,'neon-city-rain'];
export const featured=release.map(x=>typeof x==='number'?x:catalogue.find(e=>e.slug===x).id);
export const starter=featured[0];
export const categories=['Pixel art','Pixel art','Halftone','Pixel art','ASCII','ASCII','ASCII','ASCII','ASCII','ASCII','Pixel art','Pixel art','ASCII','Pixel art','Pixel art','Pixel art','ASCII','ASCII'];
for(const e of catalogue)if(e.id>=18)categories[e.id]=e.square?'Halftone':'ASCII';
// Dense suits highly shaded scenes. Keep sparse lines, text and diagrams light.
const detailed=new Set([5,6,7,12,16,17]);
for(const e of catalogue){
  if(e.id>=18&&!e.square&&['landscapes','cosmos','demoscene','weather','solids'].includes(e.group))detailed.add(e.id);
}
export function recommended(id){return detailed.has(id)?'Dense ASCII':categories[id]}
export function styleFor(s,id){
  const choice=s.styles[id]||(s.look==='classic'?'auto':s.look);
  const look=choice==='auto'?({'Pixel art':'original','Halftone':'dots','ASCII':'ascii','Dense ASCII':'dense'})[recommended(id)]:choice;
  const boost=[1,1,1,1,1.10,1.09,1.14,1.20,1.15];
  return {...s,scene:id,look,brightness:s.brightness*(choice==='auto'?(boost[id]??1):1)};
}
export function styleName(s,id){
  const look=styleFor(s,id).look;
  if(look==='dots')return 'Halftone';
  if(look==='original')return [2,4,7].includes(id)||categories[id]==='Halftone'?'Halftone':id>=18?'Original':id===8||id===9?'ASCII':'Pixel art';
  return {dense:'Dense ASCII',classic:'Classic ASCII',binary:'Binary',ascii:'ASCII'}[look];
}

export function ranked(ids,pins){
  const valid=new Set(ids);
  return [...new Set([...pins,...featured,...originals,...valid])].filter(id=>valid.has(id));
}

// Count local calendar days, unaffected by daylight-saving changes.
export function dailyScene(pool,date=new Date()){
  const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
  return pool.length?pool[day%pool.length]:null;
}
