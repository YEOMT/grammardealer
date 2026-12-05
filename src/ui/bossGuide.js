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
 host.hidden=false;host.dataset.bossMechanic=model.mechanicId;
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

function content(model,onClose){
 return el('section',{class:'boss-guide',dataset:{bossMechanic:model.mechanicId,preview:String(model.preview)}},
  el('p',{class:'boss-guide-key',text:model.strategy}),
  el('section',{class:'boss-guide-current'},el('h3',{text:model.preview?'전투 안내':'현재 상태·과제'}),...model.statusLines.map(text=>el('p',{text}))),
  ...model.sections.map(s=>el('section',{class:'boss-guide-mechanism'},el('h3',{},el('span',{'aria-hidden':'true',text:'◇'}),' '+s.title),...s.paragraphs.map(text=>el('p',{text})))),
  model.actions.length&&el('section',{},el('h3',{text:'할 일'}),...model.actions.map(text=>el('p',{text}))),
  model.examples.length&&el('section',{class:'boss-guide-examples'},el('h3',{text:'구조와 예문'}),...model.examples.map(e=>el('div',{class:'boss-guide-example'},el('strong',{text:e.label}),el('p',{class:'boss-guide-pattern',text:e.pattern}),e.text&&el('blockquote',{text:e.text}))),el('small',{text:'문법 구조를 위한 예시입니다. 현재 보유 카드로 이 문장을 반드시 만들 수 있다는 뜻은 아닙니다.'})),
  model.cautions.length&&el('section',{class:'boss-guide-cautions'},el('h3',{text:'주의'}),...model.cautions.map(text=>el('p',{text}))),
  el('div',{class:'dialog-actions'},button('확인',onClose,'primary')));
}

/** Preparation and combat use the same read-only model and modal. */
export function openBossGuide(enemy,options={}){
 const model=describeBoss(enemy,options);if(!model)return null;
 let view;view=modal(model.name+' · 보스 공략',content(model,()=>view.close()),{size:'grammar'});
 view.dialog.classList.add('boss-guide-dialog');
 // Optional retained-view integration: only explicitly supplied committed state.
 view.update=(nextEnemy,nextOptions=options)=>{const next=describeBoss(nextEnemy,nextOptions);if(!next)return;view.content.replaceChildren(content(next,()=>view.close()));};
 return view;
}
