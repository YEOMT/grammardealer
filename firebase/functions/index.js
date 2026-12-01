import {initializeApp} from 'firebase-admin/app';
import {getDatabase} from 'firebase-admin/database';
import {onCall,HttpsError} from 'firebase-functions/v2/https';
import {createHallSubmissionHandler} from './hallHandler.js';
initializeApp();
const submit=createHallSubmissionHandler({getReference:path=>getDatabase().ref(path)});
export const submitHallRecord=onCall({region:'asia-northeast3',maxInstances:2},async request=>{
 try{return await submit(request);}catch(error){
  if(['unauthenticated','invalid-argument','unavailable'].includes(error.code))throw new HttpsError(error.code,error.message);
  throw new HttpsError('internal','랭킹 등록 중 문제가 발생했습니다.');
 }
});
