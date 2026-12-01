const failure=(code,message)=>Object.assign(Error(message),{code});
export function firebaseAnonymousConfig(env=import.meta.env??{}){
 return {apiKey:env.VITE_FIREBASE_API_KEY,authDomain:env.VITE_FIREBASE_AUTH_DOMAIN,projectId:env.VITE_FIREBASE_PROJECT_ID,appId:env.VITE_FIREBASE_APP_ID};
}

/** Firebase supplies the existing anonymous identity only; no paid Firebase backend. */
export function createFirebaseAnonymousAuth({config=firebaseAnonymousConfig(),loadSdk=()=>Promise.all([import('firebase/app'),import('firebase/auth')])}={}){
 const configured=Boolean(config.apiKey&&config.projectId&&config.appId);let ready=null,login=null;
 async function sdk(){
  if(!configured)throw failure('UNCONFIGURED','익명 인증이 연결되어 있지 않습니다.');
  if(!ready)ready=loadSdk().then(async([appApi,authApi])=>{
   // Keep the same app name and local persistence, so UID-bound outbox entries survive migration.
   const name='syntax-atlas-hall',existing=appApi.getApps().find(app=>app.name===name);
   if(existing&&existing.options.projectId!==config.projectId)throw failure('AUTH_CHANGED','다른 프로젝트의 익명 인증입니다.');
   const app=existing??appApi.initializeApp(config,name),auth=authApi.getAuth(app);
   await authApi.setPersistence(auth,authApi.browserLocalPersistence);await auth.authStateReady();
   return {app,auth,authApi};
  }).catch(error=>{ready=null;throw error;});
  return ready;
 }
 async function user(shouldContinue=()=>true){
  if(!shouldContinue())throw failure('hall/cancelled','현재 장면에서는 전송하지 않습니다.');
  const s=await sdk();
  if(!shouldContinue())throw failure('hall/cancelled','현재 장면에서는 전송하지 않습니다.');
  if(!s.auth.currentUser){
   if(!login)login=s.authApi.signInAnonymously(s.auth).finally(()=>{login=null;});
   await login;
  }
  const current=s.auth.currentUser;
  if(!current?.uid||!current.isAnonymous)throw failure('hall/unauthenticated','익명 인증을 확인하지 못했습니다.');
  return {current,auth:s.auth,app:s.app};
 }
 return {configured,
  async getUid({shouldContinue}={}){return(await user(shouldContinue)).current.uid;},
  async getClient({expectedUid,shouldContinue}={}){
   const {current,app}=await user(shouldContinue);
   if(expectedUid&&current.uid!==expectedUid)throw failure('AUTH_CHANGED','기록에 연결된 익명 인증이 달라졌습니다.');
   if(shouldContinue&&!shouldContinue())throw failure('hall/cancelled','현재 장면에서는 전송하지 않습니다.');
   return {uid:current.uid,app};
  },
  async getSession({expectedUid,forceRefresh=false}={}){
   const {current,auth}=await user();
   if(expectedUid&&current.uid!==expectedUid)throw failure('AUTH_CHANGED','기록에 연결된 익명 인증이 달라졌습니다.');
   const token=await current.getIdToken(forceRefresh);
   if(auth.currentUser?.uid!==current.uid||!auth.currentUser?.isAnonymous)throw failure('AUTH_CHANGED','전송 중 익명 인증이 달라졌습니다.');
   return {uid:current.uid,token};
  },
 };
}
