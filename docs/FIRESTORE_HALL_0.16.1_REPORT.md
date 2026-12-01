# Spark Firestore Top50 · 0.16.1

기준: 2026-12-01 작업 시작 최신 main `40ab87d9bcd20bb6f9c7432ba29734768d8a0a75`. 브랜치: `codex/v0.16.1-firestore-hall-top50`. 사용자 후속 지시대로 AWS안을 중단했고, 해당 미커밋 작업은 로컬 stash와 원래 검증 폴더에 보존했다. 이 PR에는 AWS 코드/설정이 없다.

## 구현

- Firebase Spark 익명 Auth + Firestore만 사용하는 새 transport. 기존 Firebase app 이름과 영속 UID를 유지한다. Functions/RTDB/별도 서버는 production에서 사용하지 않는다.
- 로비 명예의 전당 open당 공개 board1회 조회. realtime 구독·새로고침 반복 없음. 전투 중 시작/복귀/online 이벤트가 랭킹 요청을 만들지 않는다.
- 실제 DEFEAT/CONTENT_COMPLETE 때 개인 최고와 종료 후보를 IDB에 먼저 저장한다. 결과/엔딩은 네트워크를 기다리지 않는다. 엄격한 개인 최고 개선 후보만 작은 cut을 확인하며, 진입 가능할 때 최신 board/cut을 트랜잭션에서 다시 읽는다.
- 공용 행은 UID/닉네임/완료 전투 수/최고 데미지/접수 순서뿐이다. 문장·runId·세이브·전체 개인 기록을 올리지 않는다. 원문과 기존 개인 완주 Top20은 로컬에 유지한다.
- `syntaxAtlasHall/board`의 최대50행과 별도 작은 `cut` 문서만 사용한다. 진행도 우선, 같은 미완주 진행도는 동점 유지, 최종 클리어끼리만 데미지 우선이다. 동일 UID의 최고 하나와 완전 동점의 기존 기록을 보존한다.
- 기존 큐는 삭제하지 않는다. 종료 근거 없는 옛 정책의 pending/등록 상태는 로컬 보관으로 구분하고 자동 업로드하지 않는다.

## Rules 검증과 확인한 수정

Rules는 자기 행 신규/엄격 개선 외 변경을 금지한다. 50행이 찼을 때 신규 후보가 기존 꼴찌보다 엄격히 우수한 경우에만 그 꼴찌 하나를 제거할 수 있다. 다른 행과 상대 순서는 그대로여야 하고, 삽입한 자기 행의 양옆 순서도 확인한다. board/cut revision 및 `getAfter`의 결합으로 두 문서의 단독/부분 갱신을 거부한다. 문서 삭제·다른 경로 생성·51행·문장 필드·비인증/다른 로그인 제공자도 거부한다.

실제 에뮬레이터에서 두 문제를 발견해 교정했다.

1. 경쟁자가 같은 revision을 읽은 뒤 한쪽이 커밋하면, 다른 정상 후보가 Rules의 오래된 revision 거부로 `permission-denied`를 받았다. 같은 후보를 최신 revision에서 다시 비교하면 허용됨을 barrier 진단으로 확인했다. 이제 새 트랜잭션에서 **실제 revision 증가를 관측한 경우에만** 다시 비교한다. 최대3개 트랜잭션이고 각 SDK 시도는1회다. 변화 없는 상태의 권한 오류는 그대로 실패하며 쓰기를 완화하지 않는다.
2. RE2 `\s`가 NBSP/전각 공백을 허용하지만 JS는 빈 이름으로 거부해 공유 board 읽기를 막을 수 있었다. JS와 같은 Unicode 공백 집합을 Rules에 명시했다. 단순 `trim()`은 해결하지 못함도 확인했다. 실제 NBSP/전각 공백/BOM 거부와 이모지 길이 경계 등을 검증했다.

## 실제 실행

환경: Node24.19.0/npm11.17.0, 기존 Playwright1.51.1 Chromium. 별도 로컬 도구는 Temurin21.0.13.1+2 JRE, 공식 Firestore Emulator1.22.0 JAR, rules-unit-testing6.0.0, 기존 firebase13.4.0 SDK다. 시스템 PATH/게임 의존성 버전을 바꾸지 않았다.

| 검사 | 실제 결과 | 범위 |
| --- | --- | --- |
| `npm.cmd test` 최종 재실행 | **PASS, exit0, 2072/2072** | 동시 제출 수정과2개 단위검사를 포함한 최종본. fail/skip0 |
| `npm.cmd run build` | **PASS, exit0** | production 빌드. 일부500kB 초과 청크 경고는 남음 |
| `node tests/firestore-hall-rules.mjs` | **PASS, exit0, 6/6** | 실제 Rules Emulator. 50/51행, 컷 동점, 두 UID·동일 UID 동시 제출, 변조/삭제, 원자성 |
| `node --test tests/firestore-hall-transport.test.js` | **PASS, exit0, 9/9** | 공개필드 제한, 일회성 읽기, 최신 비교, 권한 오류/경합, UID/장면 guard |
| `node --test tests/firestore-hall-contract.test.js` | **PASS, exit0, 3/3** | 정렬·동점·50위·최소 스키마 |
| `node --test tests/hall-of-fame.test.js tests/firestore-hall-lifecycle.test.js` | **PASS, exit0, 20/20** | 기존 자격/원정 정합성/IDB 큐와 새 종료 정책 |
| `node tests/ending-hall-ui-browser.mjs --section=B` | **PASS, exit0** | 표시 fixture. 창당 읽기1회, 재시도 추가 읽기0, 원문/새로고침 제거, 문자 안전성 |
| `node tests/hall-storage-browser.mjs` | **PASS, exit0, 4/4** | 실제 격리 IDB 재시작, 오프라인 큐, 늦은 ACK, 완료 archive |
| `node tests/firestore-hall-app-browser.mjs` | **PASS, exit0, 4/4** | 실제 앱/Controller/첫 전투, transport만 mock |

요청한 검수6항목은 각각 확인했다. 51번째 기록과 컷 동점은 Rules C, 2명 동시 제출은 Rules F, 중복 제출은 Rules B 및 transport/IDB 검사에서 확인했다. 오프라인 종료는 실제 Chromium을 offline으로 만든 뒤 정상6턴 패배→결과→IDB 저장으로 확인했다. 전투 중에는 실제 카드 자원 행동과 online/pageshow/visibility 이벤트에 auth/cut/submit/list **모두0회**였다. 늦은 cut 응답 뒤 새 전투에서도 submit0이었다. 브라우저의 랭킹 transport는 격리 mock이므로 이를 실제 공용 서버 플레이로 주장하지 않는다.

원본 로그는 `.local-validation/firestore-hall-v0161/`의 `final-unit`, `final-unit-after-race`, `ui`, `ui-rerun`, `storage`, `app`, `app-rerun`에 보존했다. Rules는 `.local-validation/firestore-hall-rules-result.json`/`firestore-hall-rules-final.log`. 대표 화면은 `ui-rerun/hall-phone.png`(844×390)이며 실제 열어 표/닫기/잘림을 확인했다. 로컬 증거와 프로필은 commit하지 않는다.

실패한 준비 과정도 구분했다. Firebase CLI 전체 설치는 디스크 ENOSPC로 실패하여 공식 JAR 직접 실행으로 전환했다. 이번에 만든 중복 ZIP/JDK만 정리하고 기존 사용자 파일/캐시는 삭제하지 않았다. 한국어 JVM locale의 Emulator 오류 메시지 bundle 예외는 검사 프로세스에만 en_US를 적용해 해결했다. 첫 UI 탐색 중 context 소멸과 실습 완료 프로필 설정 누락은 별도 실패 로그를 남긴 뒤 올바른 테스트 준비로 재실행했다. 실패 assertion을 삭제하거나 허용치를 완화하지 않았다.

기존 검사 기대값의 변경 이유: 서비스 fixture를 진행 중 BATTLE에서 실제 종료 DEFEAT로 바꾸고 cut mock을 추가했다. 공개 문장/새로고침 기대는 사용자의 비업로드·open당1회 정책으로 교체했으며 기존 XSS·저장·중복·UID 검사를 보존했다. 앱 표시값만0.16.1로 갱신했다.

## 재현과 배포 경계

로컬 도구 경로는 프로젝트 루트 기준이다. 아래 명령은 실제 Firebase 프로젝트를 대상으로 하지 않는다.

```powershell
& '../.local-tools/jdk-21.0.13.1+2-jre/bin/java.exe' -Duser.language=en -Duser.country=US -Xmx512m -jar '../.local-tools/firebase-emulators/cloud-firestore-emulator-v1.22.0.jar' --host 127.0.0.1 --port 8080 --project_id demo-syntax-atlas --single_project_mode true --single_project_mode_error true --rules firebase/firestore.rules
# 별도 셸
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8080'
$env:FIREBASE_TEST_TOOLS_ROOT=(Resolve-Path '../.local-tools/firebase-emulator-tools').Path
$env:NODE_PATH=(Resolve-Path node_modules).Path
& '../.local-tools/node-v24.19.0-win-x64/node.exe' tests/firestore-hall-rules.mjs
```

**실제 프로젝트 Firestore/Rules 연결·공개 제출·실기기·자연50전투는 NOT RUN.** 기본 연결 플래그는 false다. 실제 프로젝트에 이미 있는 다른 앱의 Rules를 확인하지 않았으므로 통째 덮어쓸 수 없다. 기존 broad allow의 우회 여부까지 검토하고 사용자 승인 후 namespace Rules와 연결값을 적용해야 한다. [연결 절차](HALL_FIRESTORE_SETUP.md).

익명 인증은 점수를 증명하지 않고, UID는 한 실제 사람을 보장하지 않는다. 단일 board 경합과 Spark 무료 할당량 제한은 남으며 실패 시 로컬 후보를 보존한다. main 병합·Rules/Pages 배포·플랜 변경·새 사이트/유료 자원 생성은 하지 않았다. 게임 규칙·HP·룬·언어·에셋·BGM·IDB 구조는 무변경, lockfile은 앱 버전 두 곳만 변경했다.
