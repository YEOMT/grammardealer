import {el,button,modal} from './dom.js';
import {describeBoss} from './bossGuideModel.js';

export {describeBoss} from './bossGuideModel.js';
const statusContexts=new WeakMap();

/** Update just the status view; never replace the persistent monster/background. */
export function updateBossStatus(host,enemy,options={}){
 if(!host)return null;
 const model=describeBoss(enemy,options);
 if(!model){statusContexts.delete(host);host.replaceChildren();host.hidden=true;return null;}
 statusContexts.set(host,{enemy,options});
 host.hidden=!model.statusLines.length;host.dataset.bossMechanic=model.mechanicId;
 host.replaceChildren(...model.statusLines.map(text=>el('span',{class:'boss-status-line',text})));
 return model;
}
/** Consume an already resolved presentation event, preserving rune/turn context. */
export function syncBossStatus(host,{bossMechanic,enemyHp,turnEnd}={}){
 const context=statusContexts.get(host);if(!context)return null;
 const enemy={...context.enemy,...(bossMechanic?{bossMechanic}:{}),...(Number.isFinite(enemyHp)?{hp:enemyHp}:{})};
 let options=context.options;
 if(turnEnd&&enemy.bossMechanic?.id==='LIBRARY_REGENERATION'){
  const run=options.run??{};
  options={...options,run:{...run,combat:{...run.combat,enemyState:enemy,libraryTurnEnds:[turnEnd]}}};
 }
 return updateBossStatus(host,enemy,options);
}
export function bossStatusView(enemy,options={}){
 if(!describeBoss(enemy,options))return null;
 const node=el('div',{class:'boss-status-compact',role:'status','aria-live':'polite',dataset:{presentation:'boss-status'}});
 updateBossStatus(node,enemy,options);return node;
}

function content(model){
 const mechanism=s=>el('section',{class:'boss-guide-mechanism'},el('h3',{text:s.title}),...s.paragraphs.map(text=>el('p',{text})));
 return el('section',{class:'boss-guide',dataset:{bossMechanic:model.mechanicId,preview:String(model.preview)}},
  ...model.sections.slice(0,2).map(mechanism),
  model.statusLines.length&&el('section',{class:'boss-guide-current'},el('h3',{text:'현재 상태·과제'}),...model.statusLines.map(text=>el('p',{text}))),
  model.examples.length&&el('section',{class:'boss-guide-examples'},...model.examples.map(e=>el('div',{class:'boss-guide-example'},el('strong',{text:e.label}),el('p',{class:'boss-guide-pattern',text:e.pattern}),e.text&&el('blockquote',{text:e.text})))),
  ...model.sections.slice(2).map(mechanism),
  model.cautions.length&&el('section',{class:'boss-guide-cautions'},...model.cautions.map(text=>el('p',{text}))));
}

/** Preparation and combat use the same read-only model and modal. */
export function openBossGuide(enemy,options={}){
 const model=describeBoss(enemy,options);if(!model)return null;
 const view=modal(model.name+' · 공략',content(model),{size:'grammar'});
 view.dialog.classList.add('boss-guide-dialog');
 // Only the explanation scrolls; confirmation remains reachable on short screens.
 view.dialog.append(el('footer',{class:'dialog-actions boss-guide-actions'},button('확인',()=>view.close(),'primary')));
 // Optional retained-view integration: only explicitly supplied committed state.
 view.update=(nextEnemy,nextOptions=options)=>{const next=describeBoss(nextEnemy,nextOptions);if(!next)return;view.content.replaceChildren(content(next));};
 return view;
}
