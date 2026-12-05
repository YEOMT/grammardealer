import test from 'node:test';
import assert from 'node:assert/strict';
import {polishFeedbackReceipt} from '../src/ui/transactionFeedback.js';
import {WORD_POLISH_POLICY} from '../src/data/wordPolishPolicy.js';

function fixture(policy,level=0){
 const before={runId:'receipt.qa',version:'0.14.0',wordPolishPolicy:policy,revision:4,cardInstances:{a:{instanceId:'a',cardDefId:'card.be',polishLevel:level}}};
 const after=structuredClone(before);after.revision++;after.cardInstances.a.polishLevel++;
 const scores=policy?[10,20,35,55]:[10,15,20,25];
 const result={ok:true,rewardEffect:{kind:'POLISH',cardInstanceId:'a',cardDefId:'card.be',beforeLevel:level,afterLevel:level+1,beforeScore:scores[level],afterScore:scores[level+1]}};
 return {before,after,result};
}
test('polish success presentation requires the actual committed copy and score pair for each policy',()=>{
 for(const policy of [undefined,WORD_POLISH_POLICY])for(const level of [0,1,2]){
  const {before,after,result}=fixture(policy,level),frozen=JSON.stringify([before,after,result]);
  const receipt=polishFeedbackReceipt(before,after,result);assert.ok(receipt);assert.equal(receipt.after.polish,level+1);assert.equal(JSON.stringify([before,after,result]),frozen);
 }
});
test('failed, cancelled, unchanged, mismatched or forged polish receipts have no success presentation',()=>{
 for(const mutate of [f=>f.result.ok=false,f=>f.after.revision=f.before.revision,f=>f.after.runId='another',f=>f.after.cardInstances.a.polishLevel=0,f=>f.result.rewardEffect.cardDefId='card.run',f=>f.result.rewardEffect.afterScore=999,f=>delete f.after.cardInstances.a]){
  const f=fixture(WORD_POLISH_POLICY);mutate(f);assert.equal(polishFeedbackReceipt(f.before,f.after,f.result),null);
 }
});
