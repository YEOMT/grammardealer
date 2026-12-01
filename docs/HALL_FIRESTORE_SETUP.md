# Spark 명예의 전당 연결

기존 `dsgames-fecef` 프로젝트의 Spark 익명 인증만 재사용한다. AWS, Functions, RTDB, Blaze, 새 사이트, 서비스 계정은 필요하지 않다. GitHub Pages 주소는 그대로다. **이 작업에서는 Rules·사이트를 배포하거나 Firebase 설정을 변경하지 않았다.**

## 데이터와 읽기 정책

- `syntaxAtlasHall/board` 한 문서에 최대50명의 map/order를 둔다. `syntaxAtlasHall/cut` 한 문서는 마지막 순위와 revision/count만 가진다. 공용 record는 UID, 닉네임, 완료 전투 수, 최고 데미지, 순서 번호뿐이다. 문장·runId·세이브·탈락자 이력은 저장하지 않는다.
- 로비 명예의 전당 open당 board를 한 번 읽는다. 실시간 구독/새로고침 자동 반복은 없다. 종료된 개인 최고 개선 후보만 cut을 읽고 진입 가능할 때 transaction으로 최신 상태를 재비교한다. Rules가 읽는 `getAfter` 검증도 Firestore 사용량에 영향을 줄 수 있다.
- 진행도 우선이다. 같은 미완주 진행도는 데미지와 무관하게 기존 순서를 유지하고, 50전투 클리어끼리만 데미지를 비교한다. 완전 동점은 기존 닉네임/기록/순서도 바꾸지 않는다.

## 배포 전 필수 조건

1. [실행 보고서](FIRESTORE_HALL_0.16.1_REPORT.md)의 실제 Rules Emulator 성공을 확인한다. 실패/NOT RUN이면 쓰기를 열지 않는다.
2. 기존 프로젝트에 `(default)` Firestore가 있는지와 실제 기존 Rules를 확인한다. 다른 앱의 Rules를 무단 덮어쓰지 않는다. 필요한 namespace 규칙을 통합하되 기존 광범위한 allow가 `syntaxAtlasHall`에 우회 권한을 주는지도 검토한다. 같은 match의 deny는 다른 allow를 취소하지 못한다.
3. 프로젝트 전체에 영향을 줄 Rules 배포와 사이트 연결은 사용자 승인을 받은 후 수행한다. 루트 설정은 Firestore 전용이지만 `firebase deploy`를 임의 실행하지 않는다. Functions/Blaze/새 유료 리소스는 만들지 않는다.
4. 연결 승인 전에는 `.env.local` 및 repository variable의 `VITE_HALL_FIRESTORE_ENABLED`를 false/빈 값으로 유지한다. 승인된 Rules 적용 뒤 기존 공개 웹 설정 네 값과 이 플래그만 설정한다. GitHub Actions build는 repository variables를 읽도록 준비했으며 실제 variables/Pages 설정을 변경하지 않았다.

## 로컬 Rules 검사

프로젝트의 기존 Node24와 별도 로컬 Java21/Firestore Emulator를 쓴다. 검사는 `demo-syntax-atlas`와 loopback만 허용한다. 실제 `dsgames-fecef`에 QA 기록을 보내지 않는다.

`FIRESTORE_EMULATOR_HOST=127.0.0.1:8080`, `FIREBASE_TEST_TOOLS_ROOT`를 별도 테스트 도구 폴더로 설정한 뒤 `node tests/firestore-hall-rules.mjs`를 실행한다. SDK/Rules 테스트 도구는 프로젝트 의존성·lockfile과 별개로 준비한다. 현재 실행 경로·명령·버전은 보고서의 재현 절차를 참고한다.

Rules는 초기화도 자기1행+정확한 cut의 원자적 생성만 허용한다. 정상 51위 탈락 외에는 외부 행 변경/삭제·cut 조작·51행·문장 필드·잘못된 정렬을 거부한다. board/cut 문서 자체 삭제는 어떤 익명 사용자도 할 수 없다.

## 남는 한계

익명 UID는 제출자 구분이며 한 사람을 증명하지 않는다. 초기화/브라우저 변경은 다른 UID가 될 수 있다. 점수와 진행도는 검증된 형식의 클라이언트 주장으로, Rules는 실제 전투를 재생하지 않는다.

단일 board는 쓰기가 집중될 수 있다. 트랜잭션 경합·오프라인·무료 할당량 초과는 대기열에 남고 게임을 막지 않는다. Spark가 무제한 트래픽을 보장하는 것은 아니다. [무료 Firestore 할당량](https://firebase.google.com/docs/firestore/pricing), [Rules 원자적 검증](https://firebase.google.com/docs/firestore/security/rules-conditions), [Rules 한도](https://firebase.google.com/docs/rules/rules-behavior)를 참고한다. 공용 규칙을 바꿀 때는 기존 기록을 자동 재채점하지 않고 별도 검토한다.
