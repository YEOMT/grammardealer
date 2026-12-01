# Firebase 구성 경계

현재 게임은 Spark 익명 Auth와 Firestore만 사용한다. 루트 `firebase.json`에는 Firestore Rules 및 로컬 Emulator 설정만 있다. Functions·RTDB·Hosting 배포 설정은 없다.

`functions/`, `database.rules.json`은 0.16.0 이력과 기존 회귀 검사용으로 보존한다. 실제 Firebase Functions를 배포하거나 Blaze로 바꾸는 절차가 아니다. 현재 Rules/연결은 [운영 문서](../docs/HALL_FIRESTORE_SETUP.md)를 따른다. Rules 변경과 실제 연결은 테스트 통과 및 별도 승인 후에만 적용한다.
