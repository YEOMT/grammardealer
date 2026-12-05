import {createScoreHeat,scoreHeatVisual} from '../engine/scoreHeat.js';
import {scoreFeedback} from '../engine/scoreFeedback.js';
import {runeFxBudget} from './runeFX.js';
import {runeFxProfile} from './runeFxProfiles.js';

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
/** Read actual visible geometry. Reserves no layout row and never moves game controls. */
export function scoreOverlayGeometry(root){
 const doc=root.ownerDocument,win=doc.defaultView,v=win.visualViewport,app=doc.querySelector('#app')?.getBoundingClientRect(),board=root.querySelector('.combat-sentence')?.getBoundingClientRect(),legacy=root.querySelector('[data-presentation="score"]')?.getBoundingClientRect();
 const b=board??legacy;if(!b)return null;
 const left=Math.max(v?.offsetLeft??0,app?.left??0)+6,right=Math.min((v?.offsetLeft??0)+(v?.width??win.innerWidth),app?.right??win.innerWidth)-6,top=Math.max(v?.offsetTop??0,app?.top??0)+4;
 const header=root.querySelector('.game-header')?.getBoundingClientRect(),safeTop=Math.max(top,header?.bottom??top)+4;
 // Portrait borrows only the bonus half of the combined bonus/rune strip.
 // Actual rune art and the first card row remain unobscured; no row is added.
 const guide=doc.documentElement?.dataset.portrait==='true'&&root.querySelector('.battle-target-guide')?.getBoundingClientRect();
 if(guide?.height){const x=clamp(guide.left+guide.width/2,left+10,right-10),y=guide.bottom-17;
  return {x,y,rowTop:b.top,left,right,top:guide.top,bottom:guide.bottom,maxWidth:guide.width-16,maxHeight:Math.max(18,y-guide.top-2),labelMax:guide.width-12,portrait:true};
 }
 // Landscape's rune/HP HUD now flanks the stage. Keep the current score and
 // its label in the real central gap, immediately above the visible board.
 if(doc.documentElement?.dataset.handheld==='true'){
  const runes=root.querySelector('.enemy-tactics')?.getBoundingClientRect(),hp=root.querySelector('.enemy-info')?.getBoundingClientRect();
  const centerLeft=Math.max(left,runes?.right??left)+4,centerRight=Math.min(right,hp?.left??right)-4,x=b.left+b.width/2;
  const width=Math.max(60,2*Math.min(x-centerLeft,centerRight-x));
  return {x,y:b.top-24,rowTop:b.top,left:centerLeft,right:centerRight,top:safeTop,bottom:b.top-2,maxWidth:width,maxHeight:60,labelMax:Math.min(260,width),landscape:true};
 }
 const visible=[...root.querySelectorAll('.combat-sentence .word-card')].map(n=>n.getBoundingClientRect()).filter(r=>r.width&&r.bottom>b.top&&r.top<b.bottom);
 const rowTop=visible.length?Math.max(b.top,Math.min(...visible.map(r=>r.top))):b.top+12;
 const y=clamp(Math.min(rowTop-6,b.top+18),safeTop+22,(v?.offsetTop??0)+(v?.height??win.innerHeight)-28),x=clamp(b.left+b.width/2,left+10,right-10);
 return {x,y,rowTop,left,right,top:safeTop,maxWidth:Math.max(40,Math.min(b.width-12,2*Math.min(x-left,right-x))),maxHeight:Math.max(22,y-safeTop),labelMax:Math.max(60,Math.min(520,b.width-12,right-left))};
}

/** Input-transparent overlay above clipping panels, below native dialogs. */
export function createScoreOverlay(root){
 const doc=root.ownerDocument,win=doc.defaultView,heat=createScoreHeat();let host=null,number=null,label=null,settings={},geometry=null,value=0,observer=null;
 const animations=new Set(),particles=new Set();
 const staticMode=()=>settings.effectsOff||settings.reducedMotion||win.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const stopEffects=()=>{for(const a of animations)a.cancel();animations.clear();for(const n of particles)n.remove();particles.clear();};
 const animate=(node,frames,duration=300,remove=false)=>{
  if(!node?.animate||staticMode()){if(remove){node?.remove();particles.delete(node);}return;}
  const a=node.animate(frames,{duration:Math.max(70,duration/(settings.speed??1)),easing:'ease-out'});animations.add(a);a.finished.catch(()=>{}).finally(()=>{animations.delete(a);a.cancel();if(remove){particles.delete(node);node.remove();}});return a;
 };
 function fit(){
  if(!host||!geometry)return;
  const style=win.getComputedStyle(host),base=parseFloat(style.getPropertyValue('--heat-base'))||46,natural=base*scoreHeatVisual(value).scale;
  const height=Math.min(natural,geometry.maxHeight*.9);number.style.fontSize=height+'px';
  // Actual font width, independent of transient WAAPI pulse.
  const measured=number.scrollWidth;if(measured>geometry.maxWidth*.9)number.style.fontSize=(height*geometry.maxWidth*.9/measured)+'px';
  host.style.setProperty('--heat-number-height',number.offsetHeight+'px');host.style.setProperty('--heat-number-width',number.offsetWidth+'px');
 }
 function position(){if(!host)return;if(!root.isConnected){clear();return;}geometry=scoreOverlayGeometry(root);if(!geometry)return;
  const parent=doc.fullscreenElement??doc.body;if(host.parentNode!==parent)parent.append(host);
  host.style.setProperty('--heat-label-max',geometry.labelMax+'px');
  if(geometry.portrait){
   // The current effect can wrap to two lines in the narrower combined strip.
   // Measure it rather than reserving a fixed one-line allowance or clipping it.
   geometry.y=geometry.bottom-label.getBoundingClientRect().height-3;
   geometry.maxHeight=Math.max(12,(geometry.y-geometry.top-3)/1.08);
  }
  if(geometry.landscape){geometry.y=geometry.bottom-label.getBoundingClientRect().height-3;geometry.maxHeight=Math.max(12,Math.min(60,(geometry.y-geometry.top-3)/1.08));}
  Object.assign(host.style,{left:geometry.x+'px',top:geometry.y+'px'});host.dataset.anchor=geometry.portrait?'portrait-guide':'row-top';fit();
 }
 function viewport(){stopEffects();position();}
 function hide(){if(doc.hidden)stopEffects();}
 function tier(next){value=next;const p=scoreHeatVisual(value);host.dataset.tier=String(p.tier);host.dataset.flame=String(p.flame);host.dataset.whiteHot=String(p.whiteHot);host.style.setProperty('--heat-scale',p.scale);host.style.setProperty('--heat-glow',`${4+p.tier}px`);host.style.setProperty('--heat-color',p.color);host.style.setProperty('--heat-neon',p.glow);number.textContent=String(value);fit();}
 function embers(state){
  if(staticMode()||state.delta<=0||(!state.burst&&state.value<1000))return;
  const room=Math.max(0,runeFxBudget(doc)-doc.querySelectorAll('.combo-particle,.rune-fx-node').length),count=Math.min(room,doc.documentElement.dataset.portable==='true'?2:state.tier>=8?5:3),r=number.getBoundingClientRect();
  for(let i=0;i<count;i++){const n=doc.createElement('i');n.className='combo-particle score-heat-ember';n.setAttribute('aria-hidden','true');n.style.pointerEvents='none';n.style.background=scoreHeatVisual(state.value).glow;n.style.left=(r.left+r.width*(i+1)/(count+1))+'px';n.style.top=(r.bottom-4)+'px';(doc.fullscreenElement??doc.body).append(n);particles.add(n);animate(n,[{opacity:.9,transform:'translateY(0) scale(1)'},{opacity:0,transform:`translate(${i%2?6:-6}px,-${12+state.tier*2}px) scale(.2)`}],380,true);}
 }
 function clear(){heat.reset();stopEffects();observer?.disconnect();observer=null;host?.remove();host=number=label=null;geometry=null;root.classList.remove('has-score-overlay');doc.removeEventListener('fullscreenchange',viewport);doc.removeEventListener('atlas:viewport',viewport);doc.removeEventListener('visibilitychange',hide);win.removeEventListener('resize',viewport);}
 return {
  get number(){return number;},get label(){return label;},
  begin(id,options={}){if(host&&!heat.begin(id))return;clear();heat.begin(id);settings=options;
   host=doc.createElement('div');host.className='score-overlay';host.setAttribute('aria-hidden','true');host.inert=true;host.dataset.attackId=id;host.dataset.static=String(!!staticMode());host.dataset.bursts='0';host.style.setProperty('--heat-duration',(800/(options.speed??1))+'ms');
   number=doc.createElement('strong');number.className='score-overlay-number';label=doc.createElement('span');label.className='score-overlay-label';host.append(number,label);(doc.fullscreenElement??doc.body).append(host);root.classList.add('has-score-overlay');
   doc.addEventListener('fullscreenchange',viewport);doc.addEventListener('atlas:viewport',viewport);doc.addEventListener('visibilitychange',hide);win.addEventListener('resize',viewport);position();tier(0);
   if(win.ResizeObserver){observer=new win.ResizeObserver(position);for(const n of [root.querySelector('.combat-sentence'),root.querySelector('.enemy-area')])if(n)observer.observe(n);}
  },
  text(name,next){if(!host)return;if(name==='score')tier(Number(next));if(name==='label'){label.textContent=String(next);position();}},
  score(event){if(!host)return;const state=heat.apply(event);if(state.duplicate)return;const feedback=scoreFeedback(event);host.dataset.feedback=feedback.kind;tier(state.value);number.style.removeProperty('color');number.style.removeProperty('text-shadow');
   const resonance=feedback.kind==='rune'?runeFxProfile(event.sourceId,event):null;
   if(state.burst&&!staticMode()){host.dataset.bursts=String(Number(host.dataset.bursts)+1);animate(number,[{filter:'brightness(1)',scale:'1'},{filter:`brightness(1.35)${resonance?` drop-shadow(0 0 8px ${resonance.color})`:''}`,scale:'1.1',offset:.35},{filter:'brightness(1)',scale:'1'}]);}
   else if(resonance)animate(number,[{filter:`drop-shadow(0 0 9px ${resonance.color})`},{filter:'drop-shadow(0 0 0px transparent)'}],220);
   embers(state);
  },
  restoreHeat(){if(host)delete host.dataset.feedback;number?.style.removeProperty('color');number?.style.removeProperty('text-shadow');},
  pause(paused){if(host)host.dataset.paused=String(paused);for(const a of animations)paused?a.pause():a.play();},
  position,clear,
 };
}
