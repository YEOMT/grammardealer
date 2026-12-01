# 0.16.0 몬스터·엔딩·명예의 전당 — 2026-12-01

기준 main `f89d9503e9d4af96296173c2068908e4c7593ade`(PR #42), 브랜치 `codex/monster-ending-hall-of-fame`. 시작 작업 트리는 깨끗했다. 기존 브랜치·원본 ZIP·과거 증거는 보존했다. [원본 명세](../spec/monster-ending-hall/SPEC.md)에 사용자의 후속 확정인 **제작자 YeomT**, **최종 지역 entry 및 48/49/50 전투 배경**, **Firebase 설정은 추후 제공**를 적용했다.

## 변경과 보존

- Stage 3–11의 43전투에 원본 몬스터 PNG **89개**, 최종 지역 배경 **4개**를 연결했다. 기존 Stage 1·2, 로비·음악은 교체하지 않았다. 원본 바이트/SHA-256과 [전수 매핑](MONSTER_ASSET_MAPPING.md)을 보존한다. Stage 10 `48_hit.png`는 실제 47번과 같은 캐릭터여서 명시 매핑했다. 골렘 2·1코어 hit는 미제공이므로 해당 idle을 유지한다.
- 골렘은 실제 확정 코어 상태와 IMPACT를 사용한다. idle/hit/코어별 공통 기하, 늦은 로드·이전 타이머 무효화를 적용했다. 34 표시명은 청동 투구 원숭이이며 내부 적 ID/과거 저장 필드는 그대로다.
- **47 보상 → 마지막 상점 → 최종 지역 entry → 파노라마 준비 → 48**의 기존 흐름을 유지하고, 48·49·50 배경은 각 `48_combat.png`·`49_combat.png`·`50_combat.png`다. 배경과 몬스터 때문에 Controller 명령을 기다리지 않는다.
- 최종50 완료를 기기에 원자적으로 보관한 뒤 엔딩/크레딧을 표시한다. 새로고침은 소유 프로필의 완료 결과로 복귀한다. 스킵·다시보기는 재정산하지 않는다. 기기 쓰기 실패 시 결과와 경고를 남기고 자동 엔딩을 시작하지 않는다. 네트워크는 저장 이후 비동기로 처리한다.
- 기존 엄격한 완료 Top20과 분리하여 실제 승수와 **같은 원정의 최고 finalPower·실제 제출 문장**으로 공용 Top50 후보를 만든다. 인증 전 영속 대기, 후보 통째 병합, 늦은 ACK 보호, UID 고정, 성공 후 개선 후보 전송을 구현했다. QA/디버그/연습 제외는 재접속에도 유지한다.
- Firebase 익명 인증/RTDB/Callable과 서버 최대50행 transaction 및 직접 쓰기 금지 rules를 준비했다. 실제 프로젝트는 **미연결**이다. 전체 점수를 서버에서 재계산하는 부정행위 방지 시스템이라고 주장하지 않는다. [연결/운영 경계](HALL_FIREBASE_SETUP.md).
- 로비의 수동 불러오기 아래 명예의 전당 버튼을 추가했다. 조회는 열기/새로고침 때만 한다. 작은 가로 화면의 버튼 겹침을 피하도록 기존 패널 내부 스크롤 흐름에 배치했다.

앱/package만 **0.16.0**, 원정·언어 **0.14.0**, 기존 playFeedbackPolicy/공용 비교 규칙 **syntax-atlas.0.15.0**을 유지한다. 문법·점수·카드·룬·HP·경제·상점 생성·RNG·저장 스키마를 변경하지 않았다. Firebase 웹 SDK 13.4.0, 별도 서버 Admin 14.5.1/Functions 7.4.0과 lockfile만 추가했다. main/Pages/오디오 배포 설정은 수정하지 않았다.

## 실제 검증

Node 24.19.0/npm 11.17.0와 기존 Playwright Chromium을 사용했다. 브라우저 검사는 사용자 데이터가 없는 격리 context/임시 프로필이다. 아래 지정 상태·표시 fixture·mock transport는 자연 플레이/공용 서버 성공이 아니다.

| 명령/검사 | 결과 | 범위 |
|---|---|---|
| `npm.cmd test` | PASS, 종료0, 2,052개 | 기존 전체 단위 회귀 포함 |
| `npm.cmd run validate:data` | PASS, 종료0, 3,668 checks | 172 lexemes/458 forms, language0.14.0 |
| `npm.cmd run build` | PASS, 종료0 | `/grammardealer/` production |
| `node --test tests/hall-of-fame.test.js tests/finale-records.test.js` | PASS, 종료0, 27개 | 순위·소유권·동시 transaction harness·재시도·기존 strict 완료 |
| `node tests/hall-storage-browser.mjs` | PASS, 종료0, 4흐름 | 실제 IDB 브라우저 종료/재시작, offline, stale ACK, atomic abort, 소유 프로필 복귀 |
| `node tests/monster-roster-browser.mjs` A/B/C 및 `--section=D` | PASS, 각각 종료0, 총4묶음 | PC/태블릿/모바일 지정 화면, 실제 언어/점수 골렘, 로드 실패, 최종 입장/배경 |
| `node tests/ending-hall-ui-browser.mjs` 및 YeomT `--section=A` | PASS, 각각 종료0 | 3흐름과 확정 제작자 재검사: 닫기/스킵/조회/목록/PC·패드·폰 버튼 |
| `node tests/ending-production-browser.mjs` | PASS, 종료0, 6개 확인 | 실제 production 마지막 공격·완료 저장·엔딩·reload/replay, 저장 실패 |
| 서버 lockfile `npm ci`와 Callable 모듈 import | PASS, 종료0 | 실행 환경 준비만 검증; 실제 Firebase 호출 아님 |

골렘은 지정 실물 정의 카드로 과거/현재/미래 문장을 제출하여 기존 부위 HP260씩 감소하고 3→2→1→0 표시 및 사망을 확인했다. 최종전 검사는 합법 지정 덱의 Controller 47–49 진행 결과에서 마지막 전투를 실제 UI로 조립/제출했다. **자연 50전투 완주나 승률 검증은 아니다.**

최초 전체 단위 결과는 **2,049 PASS / 2 FAIL**이었다. 실패는 기존 앱0.15.1 표시와 34번 옛 이름 기대였다. 새 앱0.16.0 및 사용자 지정 표시명으로 해당 두 기대만 갱신했고, 원정 버전/28장/적 데이터 불변 assertion은 유지했다. `scene-audio`의 자산 기대도 실제 공급에 맞춰 7→50 몬스터,22→115 고유 파일로 확장했다.

브라우저 초기 실패는 (1) 새 카드 비행 완료 전에 페이지를 찾은 검사 동기화, (2) Vite HMR 재로드, (3) localhost sandbox 접속 차단, (4) 저장 불가 편집 중 상태를 수동 slot fixture로 넣은 검사 준비였다. 실제 입력 잠금 해제와 기존 안전 저장 경계를 사용해 검사 도구를 바로잡았다. assertion/허용오차/게임 수치를 완화하지 않았고 첫 실패 로그는 로컬에 보존했다. 최종 상태는 위 표에서 별도로 기록한다.

## 대표 화면

입장·전투는 지정 상태, 크레딧은 표시 fixture, 완료 결과는 실제 production 지정 덱 마지막 공격이다.

![최종 지역 입장](media/monster-ending/final-entry.png)
![50전투 원본 배경과 몬스터](media/monster-ending/final-combat.png)
![확정 제작자 크레딧](media/monster-ending/credits-yeomt.png)
![로비 명예의 전당 버튼](media/monster-ending/lobby-hall.png)
![실제 production 지정 덱 완료 결과](media/monster-ending/assigned-result.png)

## 남은 범위와 인계

- Firebase 프로젝트ID/public config/플랜/인증·DB·Functions 설정: 사용자 추후 제공. **공용 인증·제출·조회·원격 동시 쓰기, Emulator: NOT RUN.** 공용 랭킹 완성·운영 중으로 표시하지 않는다.
- 실제 iOS/Android 터치·청취, 자연50전투, 모든 원본의 모든 기기 비교: **NOT RUN**. Chromium의 대표 화면/지정 상태 검증과 구분한다.
- 사용자 후속 지시대로 48/49/50 개별 BGM 및 엔딩 이미지/BGM은 추후 적용한다. 미제공 파일을 만들거나 기존 곡을 임의 지정하지 않았다.
- 밝은 최종 입장 배경 위 소개문 대비는 추가 폴리싱 여지가 있다. 기존 배치/글꼴은 유지했으며 제목·진입 버튼은 접근 가능하다.
- 기존 큰 JS 청크 경고(500kB 초과)는 남는다. 화면 범위 밖 번들 재구성은 하지 않았다.
- 원본 로그·중복/실패 캡처는 `.local-validation/monster-ending/` 및 `.local-validation/monster-assets/`에만 남기고 공개용 대표 화면5장만 포함한다. 이전 timing/reward-distribution 증거는 백업 후 복원했다.
- 개발 브랜치/PR로 인계하며 **main 병합·자동병합·Pages/Firebase 배포·플랜 변경 없음**. 공용 연결 준비 전 Draft로 상태를 명시한다.
