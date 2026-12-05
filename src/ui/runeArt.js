import {el} from './dom.js';
import {assetUrl} from '../services/assets.js';
import {RUNE_ART} from './runeArtManifest.js';
export {RUNE_ART};

// A historical definition is not promoted to the new art's name or rarity.
export function runeArtPath(definition){
 const art=RUNE_ART[definition?.id];
 return art&&art.nameKo===definition.nameKo&&art.rarity===definition.rarity?art.file:null;
}
const failedPaths=new Set();
/** A single decorative icon. Accessible names remain on the actual rune controls. */
export function runeArt(definition,{size='panel',className=''}={}){
 const path=runeArtPath(definition),node=el('span',{class:`rune-art rune-art-${size} ${className}`.trim(),dataset:{runeArtId:definition?.id??'',rarity:definition?.rarity??'COMMON'},'aria-hidden':'true',style:`--rune-color:${definition?.color??'#c8d3b8'}`});
 const fallback=()=>{node.dataset.fallback='true';node.replaceChildren(el('span',{class:'rune-art-fallback',text:'◆'}));};
 if(!path||failedPaths.has(path)){fallback();return node;}
 const img=el('img',{src:assetUrl('rune',{rune:path}),alt:'',width:120,height:120,decoding:'async',draggable:false,onerror:()=>{failedPaths.add(path);fallback();}});
 node.append(img);
 return node;
}
