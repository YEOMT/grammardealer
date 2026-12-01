# 이전 0.16.0 운영안

이 문서는 역사적 Firebase Functions/RTDB 준비안이다. 0.16.1은 이를 사용하지 않고 **Spark 익명 인증 + Firestore**만 사용한다. 아래 Functions 배포/플랜 관련 절차를 실행하지 않는다. 현재 절차는 [HALL_FIRESTORE_SETUP.md](HALL_FIRESTORE_SETUP.md)를 따른다.

# 명예의 전당 연결과 운영 경계

이번 코드는 Firebase 익명 인증 + Realtime Database + Callable `submitHallRecord`를 준비한다. 프로젝트 연결값·플랜·배포가 확인되지 않은 상태에서는 **공용 랭킹 미연결**이며 로컬 저장·전송 대기·게임/엔딩은 계속 동작한다. 기존 기기 내 완주 Top20 계약을 완화하거나 대체하지 않는다.

## 기록과 저장

- 현재 공용 규칙은 `syntax-atlas.0.15.0` 하나다. 앱 외형 버전과 별개다. 구규칙의 실제 기록은 로컬에서 보존하지만 공용 후보로 자동 승격하지 않는다.
- 실제 `runId:N:VICTORY`의 연속 정산만 승수로 센다. 최종50은 `FINAL50_CLEAR`와 기존 엄격한 완료 기록 검증이 추가로 필요하다. 아직 공격 스냅샷이 없으면 0과 null을 저장하며 현재 덱/최근12개 기록으로 최고 문장을 재구성하지 않는다.
- 진행도·최고 finalPower·문장·공격 ID는 같은 원정에서 통째로 교체한다. 튜토리얼 활성/연습/샌드박스/QA/디버그 후보는 제외한다. 완료 QA는 재접속 표시용으로만 별도 보관할 수 있다.
- 기존 IndexedDB `slots` 안의 별도 `hall:*` 키를 사용한다. 수동 저장1~3/DB명/DB버전/원정 계약은 그대로다. 완료 원정·프로필·복귀 포인터·후보를 한 트랜잭션으로 저장하고 네트워크는 그 뒤에 실행한다. 복귀 포인터를 지워도 완료 원정 보관본은 남는다.
- 인증 전 후보도 영속 보관한다. UID가 붙은 대기는 새 인증 UID로 재배정하지 않는다. 같은 UID+규칙의 여러 프로필 후보는 전체 성적으로 비교한다. 늦은 응답은 새 후보의 requestKey와 다르면 삭제하지 않는다. 저장 불가 환경은 명시적인 세션 메모리 fallback이다.
- 성공 응답 중 더 좋은 후보가 대기하게 되면 새 후보를 이어서 전송한다. 통신 실패·형식 오류에는 자동 반복 타이머를 만들지 않으며 다음 온라인/표시 복귀/명시적 재시도 이벤트가 처리한다. 실제 전송 직전 UID도 다시 확인하여 인증 변경으로 다른 사용자에게 기록이 붙지 않게 한다.

## 실제 서버 저장 제한

`hallOfFame/v1/syntax-atlas_0_15_0`의 **저장 결과 자체를 최대50행**으로 유지한다. 조회에 limit만 거는 방식이 아니다. UID는 Callable 인증 컨텍스트에서만 가져오며 후보의 uid/acceptedAt 등 추가 필드는 거부한다. 클라이언트의 모든 DB 쓰기는 rules에서 금지한다.

수치·길이·규칙·필드 정합성을 검사하지만 서버에서 영어/점수를 재실행하는 부정행위 방지 시스템은 아니다. 인증 토큰을 가진 클라이언트가 주장하는 성적의 완전한 진실성을 보장한다고 설명하지 않는다.

`acceptedAt`은 함수가 한 번 읽은 서버 시각이며 트랜잭션 callback 밖에서 고정한다. 저장 중인 동일 성적 재전송/이름 변경은 기존 시각을 보존한다. 더 높은 승수 또는 같은 승수의 높은 위력만 새 시각을 받는다. 50위 밖의 별도 UID 이력/시각 원장은 저장하지 않는다. 점수만 개선되고 행을 임의 삭제하지 않는 현행 정책에서는 Top50 경계가 내려가지 않으므로 탈락한 동일 성적은 재전송으로 다시 진입할 수 없다. 아직 입상하지 않은 성적에 ‘보존된 서버 최초 입상 시각’을 약속하지 않는다. 향후 관리자 삭제/시즌 리셋 정책을 추가하면 이 보존 전제를 다시 설계해야 한다.

## 연결에 필요한 사용자 설정

1. 기존 Firebase 프로젝트, 실제 플랜, 웹 앱 public firebaseConfig를 확인한다. 서비스 계정 키를 웹 코드나 채팅에 넣지 않는다.
2. 익명 인증을 켜고 해당 프로젝트의 Realtime Database를 준비한다. 제공한 rules를 검토한다.
3. `.env.example`의 공개 웹 설정을 로컬 `.env.local` 또는 승인된 build 환경에 넣는다. 기본 함수 지역은 `asia-northeast3`이며 클라이언트 region과 서버 선언은 일치해야 한다.
4. 서버는 `firebase/functions/package-lock.json`의 Admin14.5.1/Functions7.4.0을 고정한다. `npm ci --prefix firebase/functions`로 준비할 수 있다. 함수 런타임은 Node22이며 기존 앱 로컬 Node24에서 import 검증했다.
5. **실제 배포는 별도 승인 후** 올바른 프로젝트를 명시하여 수행한다. 이번 작업에서 계정 생성·플랜 변경·결제·Firebase/Pages 배포를 실행하지 않는다. 연결되지 않은 설정을 공개 완료로 표시하지 않는다.

공식 문서: [모듈식 웹 SDK](https://firebase.google.com/docs/web/setup), [익명 인증](https://firebase.google.com/docs/auth/web/anonymous-auth), [Callable의 인증 컨텍스트](https://firebase.google.com/docs/functions/callable), [트랜잭션·웹 오프라인 경계](https://firebase.google.com/docs/database/web/read-and-write), [함수 준비·배포 요건](https://firebase.google.com/docs/functions/get-started), [Node 런타임](https://firebase.google.com/docs/functions/manage-functions#set_nodejs_version).

## 검증 범위

`tests/hall-of-fame.test.js`는 실제 기록 계약, 순수 트랜잭션과 인증 핸들러, 동시 요청/재시도용 직렬 transaction harness, 영속 저장소 경계, 서비스 재생성·지연 응답·UID 변경을 검사한다. 이는 실제 Firebase Emulator/공용 서버 동시 쓰기 성공이나 자연50전투 성공이 아니다. 실제 Firebase 프로젝트 연결·배포·원격 동시 제출은 환경이 준비되기 전까지 **NOT RUN**이다.
