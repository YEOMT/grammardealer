import {SCORE_BALANCE} from './balance.js';
// Selected once by NEW_RUN. Missing means the original +5 policy, never an upgrade.
export const WORD_POLISH_POLICY='word-polish.0.18.1';
export const WORD_POLISH_BONUSES=Object.freeze([0,10,25,45]);
export function validateWordPolishId(policy){
  if(policy!==undefined&&policy!==WORD_POLISH_POLICY)throw Error('Unknown WORD polish policy');
  return policy;
}
export function wordPolishBonus(level=0,policy,legacyPerLevel=SCORE_BALANCE.polishPerLevel){
  validateWordPolishId(policy);
  if(!Number.isSafeInteger(level)||level<0||level>3)throw RangeError('Invalid WORD polish level');
  return policy===WORD_POLISH_POLICY?WORD_POLISH_BONUSES[level]:level*legacyPerLevel;
}
export function wordCardScore(baseScore=10,level=0,policy,legacyPerLevel=SCORE_BALANCE.polishPerLevel){
  if(!Number.isSafeInteger(baseScore)||baseScore<0)throw RangeError('Invalid WORD base score');
  const value=baseScore+wordPolishBonus(level,policy,legacyPerLevel);
  if(!Number.isSafeInteger(value))throw RangeError('Unsafe WORD score');
  return value;
}
export function validateWordPolishPolicy(run){
  const policy=validateWordPolishId(run.wordPolishPolicy);
  if(run.contentManifest?.wordPolishPolicy!==policy||(policy!==undefined&&run.version!=='0.14.0'))throw Error('Mismatched WORD polish policy');
  // These are run-local immutable receipts, not historical profile records.
  for(const receipt of [...(run.stats?.history??[]),run.stats?.lastAttack].filter(Boolean)){
    const recorded=receipt.versions?.balance;
    if(receipt.wordPolishPolicy!==policy||(recorded===WORD_POLISH_POLICY?policy!==WORD_POLISH_POLICY:policy===WORD_POLISH_POLICY&&receipt.accepted))throw Error('Mismatched attack WORD polish policy');
  }
  for(const snapshot of [run.finale?.bestAttackSnapshot,run.finale?.qaBestAttackSnapshot].filter(Boolean)){
    if((snapshot.scorePolicyVersion===WORD_POLISH_POLICY)!==(policy===WORD_POLISH_POLICY))throw Error('Mismatched best attack WORD polish policy');
  }
  return true;
}
