import {equippedRuneNode,runeFxBudget} from './runeFX.js';
import {runeFxProfile} from './runeFxProfiles.js';
import {scoreFeedback} from '../engine/scoreFeedback.js';
import {comboFeel,meaningfulComboEvent,runeFeel} from '../engine/comboFeel.js';

/** Bounded WAAPI overlays. Only physical evidence IDs from the committed score event are read. */
export function createScoreEffects(root,display=()=>({})){
 let settings={},seen=new Set(),animations=new Set(),particles=new Set();
 const pool=[];
 const release=n=>{particles.delete(n);n.remove();if(pool.length<48&&!pool.includes(n))pool.push(n);};
 const animate=(node,frames,options)=>{
  if(!node?.animate||settings.effectsOff||settings.reducedMotion)return;
  const timing={duration:280,easing:'ease-out',...options};timing.duration/=settings.speed??1;if(timing.delay)timing.delay/=settings.speed??1;
  const a=node.animate(frames,timing);animations.add(a);
  a.finished.catch(()=>{}).finally(()=>{animations.delete(a);a.cancel();});return a;
 };
 const clear=()=>{for(const a of animations)a.cancel();animations.clear();for(const n of particles)n.remove();particles.clear();root.querySelectorAll('.evidence-static,.combo-static').forEach(n=>n.classList.remove('evidence-static','combo-static'));root.querySelectorAll('[data-feedback]').forEach(n=>{delete n.dataset.feedback;delete n.dataset.comboTier;n.style.removeProperty('color');n.style.removeProperty('text-shadow');});};
 return {
  begin(options){clear();seen.clear();settings=options;},
  score(event,count){
   if(seen.has(event.eventId))return;
   seen.add(event.eventId);const feedback=scoreFeedback(event),meaningful=meaningfulComboEvent(event);const feel=comboFeel(count),weight=event.sourceType==='RUNE'?runeFeel(event.runeRarity??equippedRuneNode(root,event)?.dataset.rarity,event.runeLevel):1;
   const score=display().score??root.querySelector('[data-presentation="score"]'),label=display().label??root.querySelector('[data-presentation="label"]');
   const rune=equippedRuneNode(root,event),color=feedback.kind==='rune'?(runeFxProfile(event.sourceId,event)?.color??getComputedStyle(rune??root).getPropertyValue('--rune-color').trim())||feedback.color:feedback.color;
   for(const n of [score,label])if(n){n.classList.remove('combo-static');n.dataset.feedback=feedback.kind;n.style.color=color;n.style.textShadow='';}
   if(feedback.delta<=0){
    if(feedback.delta<0){animate(score,[{transform:'scale(1)'},{transform:feedback.kind==='defense'?'scale(.94)':'translateY(2px) scale(.93)',offset:.45},{transform:'scale(1)'}],{duration:350});}
    return;
   }
   const pulse=feedback.kind==='card'?1.045:feedback.kind==='rune'?Math.min(1.18,1.11+.02*weight+feel.tier*.006):Math.min(1.12,1.07+feel.tier*.01);
   for(const n of [score,label])if(n){n.dataset.combo=String(count);n.dataset.comboTier=String(feel.tier);n.style.setProperty('--combo-glow',`${(meaningful?feel.glow*weight:3)}px`);n.style.textShadow=`0 0 ${meaningful?feel.glow*weight:3}px ${color}`;n.classList.add('combo-static');animate(n,[{transform:'scale(1)'},{transform:`scale(${pulse})`,offset:.4},{transform:'scale(1)'}],{duration:280});}
   let hidden=0;const ids=[...new Set(event.highlightCardIds??[])];
   ids.forEach((id,i)=>{
    const card=[...root.querySelectorAll('.combat-sentence [data-card-id]')].find(n=>n.dataset.cardId===id);
    if(!card||card.hidden){hidden++;return;}
    const visual=card.querySelector('.card-motion')??card;visual.classList.add('evidence-static');
    animate(visual,[{transform:'translateY(0) scale(1) rotate(0)'},{transform:'translateY(1px) scale(.97)',offset:.18},{transform:`translateY(${meaningful?-4:-2}px) scale(${meaningful?1.045:1.02}) rotate(${meaningful?(i%2?1.2:-1.2):0}deg)`,offset:.46},{transform:'translateY(1px) scale(.99) rotate(0)',offset:.72},{transform:'translateY(0) scale(1) rotate(0)'}],{delay:Math.min(90,i*18)});
   });
   const summary=root.querySelector('[data-presentation="sentence-summary"]');if(hidden&&summary){summary.classList.add('evidence-static');summary.dataset.evidenceCount=String(hidden);}
   // Only a positive, committed physical WORD contribution can produce polish feedback.
   if(event.phase==='CARD_BASE'&&event.polishLevel>0&&event.polishBonus>0&&event.after>event.before){
    const level=Math.min(3,event.polishLevel),target=score?.getBoundingClientRect();
    for(const id of ids){const card=[...root.querySelectorAll('.combat-sentence [data-card-id]')].find(n=>n.dataset.cardId===id);if(!card)continue;
     const badge=card.querySelector('.polish-badge'),visual=card.querySelector('.card-motion')??card;
     animate(visual,[{filter:'brightness(1)'},{filter:`brightness(${1.2+level*.12})`,boxShadow:`0 0 ${6+level*3}px #e8c579`,offset:.4},{filter:'brightness(1)'}],{duration:240});
     animate(badge,[{filter:'brightness(1)'},{filter:'brightness(1.8)',textShadow:'0 0 6px #f5d78d',offset:.4},{filter:'brightness(1)'}],{duration:260});
     if(!target||settings.effectsOff||settings.reducedMotion)continue;
     const from=card.getBoundingClientRect(),limit=runeFxBudget(root.ownerDocument),available=Math.min(level,Math.max(0,limit-document.querySelectorAll('.combo-particle,.rune-fx-node').length));
     for(let i=0;i<available;i++){const n=pool.pop()??document.createElement('i');n.className='combo-particle polish-score-particle';n.dataset.cardId=id;n.setAttribute('aria-hidden','true');n.style.left=(from.left+from.width/2)+'px';n.style.top=(from.top+6)+'px';n.style.background='#ead091';(document.fullscreenElement??document.body).append(n);particles.add(n);
      const dx=target.left+target.width/2-from.left-from.width/2,dy=target.top+target.height/2-from.top-6,a=animate(n,[{opacity:.8,transform:'translate(0,0) scale(1)'},{opacity:0,transform:`translate(${dx+i*3}px,${dy}px) scale(.3)`}],{duration:260});if(a)a.finished.catch(()=>{}).finally(()=>release(n));else release(n);
     }
    }
   }
   if(!meaningful||settings.effectsOff||settings.reducedMotion||!score)return;
   const limit=runeFxBudget(root.ownerDocument),rect=score.getBoundingClientRect();
   const available=Math.min(feel.particles,Math.max(0,limit-document.querySelectorAll('.combo-particle,.rune-fx-node').length));
   for(let i=0;i<available;i++){
    const n=pool.pop()??document.createElement('i');n.className='combo-particle';n.setAttribute('aria-hidden','true');n.style.left=`${rect.left+rect.width/2}px`;n.style.top=`${rect.top+rect.height/2}px`;
    // Deterministic geometry avoids touching either game or presentation RNG.
    const angle=(i*137.5+count*31)*Math.PI/180,distance=18+feel.tier*5+(i%3)*4;
    (document.fullscreenElement??document.body).append(n);particles.add(n);
    const a=animate(n,[{transform:'translate(0,0) scale(1)',opacity:.8},{transform:`translate(${Math.cos(angle)*distance}px,${Math.sin(angle)*distance}px) scale(.2)`,opacity:0}],{duration:300});
    if(a)a.finished.catch(()=>{}).finally(()=>release(n));else release(n);
   }
  },
  clearEvidence(){root.querySelectorAll('.evidence-static').forEach(n=>n.classList.remove('evidence-static'));},
  pause(paused){for(const a of animations)paused?a.pause():a.play();},
  clear,
 };
}
