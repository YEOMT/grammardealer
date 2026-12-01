import {compareHallRows,validateHallRow,validateHallCandidate,hallRulesetPath,HALL_CURRENT_RULESET} from '../../firebase/functions/hallContract.js';
// Public Firebase web configuration only. Admin credentials never belong in Vite or this file.
export function firebaseHallConfig(env=import.meta.env??{}){
 return {apiKey:env.VITE_FIREBASE_API_KEY,authDomain:env.VITE_FIREBASE_AUTH_DOMAIN,projectId:env.VITE_FIREBASE_PROJECT_ID,databaseURL:env.VITE_FIREBASE_DATABASE_URL,appId:env.VITE_FIREBASE_APP_ID,region:env.VITE_FIREBASE_FUNCTIONS_REGION||'asia-northeast3'};
}
export function createFirebaseHallTransport({config=firebaseHallConfig(),loadSdk=()=>Promise.all([import('firebase/app'),import('firebase/auth'),import('firebase/database'),import('firebase/functions')])}={}){
 const configured=Boolean(config.apiKey&&config.projectId&&config.appId&&config.databaseURL);let ready=null,login=null;
 async function sdk(){
  if(!configured)throw Object.assign(Error('공용 랭킹 미연결'),{code:'UNCONFIGURED'});
  if(!ready)ready=loadSdk().then(async([appApi,authApi,dbApi,fnApi])=>{
   const name='syntax-atlas-hall',app=appApi.getApps().find(a=>a.name===name)??appApi.initializeApp(config,name),auth=authApi.getAuth(app);
   await authApi.setPersistence(auth,authApi.browserLocalPersistence);await auth.authStateReady();
   return{auth,authApi,dbApi,db:dbApi.getDatabase(app),submit:fnApi.httpsCallable(fnApi.getFunctions(app,config.region),'submitHallRecord',{timeout:15000})};
  }).catch(e=>{ready=null;throw e;});return ready;
 }
 async function getUid(){const s=await sdk();if(s.auth.currentUser)return s.auth.currentUser.uid;if(!login)login=s.authApi.signInAnonymously(s.auth).then(r=>r.user.uid).finally(()=>{login=null;});return login;}
 return {configured,getUid,
  async submit(candidate,{expectedUid}={}){validateHallCandidate(candidate,{currentOnly:true});const uid=await getUid();if(expectedUid&&uid!==expectedUid)throw Object.assign(Error('기록에 연결된 익명 인증이 달라졌습니다.'),{code:'AUTH_CHANGED'});return(await(await sdk()).submit(candidate)).data;},
  async listTop({rulesetId=HALL_CURRENT_RULESET}={}){await getUid();const s=await sdk(),snapshot=await s.dbApi.get(s.dbApi.ref(s.db,`hallOfFame/v1/${hallRulesetPath(rulesetId)}`));const rows=Object.values(snapshot.val()??{});if(rows.length>50)throw Error('랭킹 저장 범위를 확인할 수 없습니다.');rows.forEach(validateHallRow);return rows.sort(compareHallRows);}
 };
}
