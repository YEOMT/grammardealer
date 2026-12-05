# v0.18.2 Portrait & Intuitive UI — 구현·검증

2026-12-05 (Asia/Seoul). 기준 `origin/main@81b8ba5982727fc685152a63977e808cb47ba7e1`, v0.18.1 병합본과 작업 시작 트리 동일·미커밋 변경 없음. 브랜치 `codex/v0.18.2-portrait-intuitive-ui`.

## 구현

- 강제 가로 안내/방향 잠금을 제거하고 실제 가용 폭·높이로 세로 레이아웃을 선택한다. manifest의 기존 ID/경로/아이콘/standalone은 유지하고 orientation만 any로 변경했다. 키보드 표시 중에는 선택된 세로 레이아웃을 유지한다.
- 중앙 몬스터·HP, 가로 자원/룬 행, 5/6열·기본3행 조합대, 5/6장 손패와 하단 턴 넘기기/더미/공격을 배치했다. 320×480은2행이며 최대24단어는 내부 스크롤로 접근한다. 긴 단어는 실제 폰트 폭에 따라 시각적2칸을 쓸 수 있고 물리 카드 수/순서는 그대로다.
- 카드 탭 편집에서 형태·앞뒤 이동·회수·맞교환에 접근한다. 버리기 선택 모드에서 공격/턴 넘기기를 막고 취소로 복구한다. 실물 ID, 기존 Controller 명령, 쉼표 anchor와 단일 INSERT 바를 재사용한다.
- 실제13보스의 공통 읽기 전용 공략창과 짧은 상태를 연결했다. 과거 예견/세 실/두 실 정책을 구분한다. 준비 조회에서 미정 과제/RNG를 생성하지 않는다. Surface/Deep 확정 이벤트는 표시만 갱신한다. FINAL BOSS - 1/2/3 표기를 통일했다.
- 상점은 실제 가격 버튼·현재 골드·정책에 맞는 연마 후 카드 미리보기, 보상은 실제 획득 총액을 보여준다. 운영 카드 효과/상한과 거래 확인·취소는 보존한다.
- 세로 점수는 기존 지역 안내 행의 내용을 잠시 가리고 같은 자리에 실제 ScoreEvent.after와 현재 효과를 표시한다. 카드/HP/룬을 가리지 않으며 평상시 빈 점수 행은 없다. 로비·입장·준비·상점·보상·팝업·결과·엔딩의 세로 접근을 추가했다.

주요 파일: `deviceLayout.js`, `visualViewport.js`, `immersive.js`, `orientation.js`; `combat.js`, `cards.js`, `boardLayout.js`, `viewport.js`, `monsterArt.js`; `bossGuideModel.js`, `bossGuide.js`; `shop.js`, `progression.js`, `transactionFeedback.js`; `scoreOverlay.js`, `guidedCoach.js` 및 세로 전용 CSS. `src/main.js`는 CSS imports만 추가했다.

## 보존 근거

`src/game/`, `src/data/`, `src/services/`에 변경 없음. 문법·점수·룬·HP·덱·보상·상점 경제·RNG·50전투·저장·Firestore·BGM·에셋 정책을 수정하지 않았다. `src/engine/presentation.js`는 확정 상태를 읽는 보스 표시 호출만 추가했다. 앱/패키지는0.18.2이며 원정/언어/채점/연마/저장 계약은 승격하지 않는다. lockfile은 앱 루트 버전만 바뀌었고 의존성 업데이트는 없다.

## 실제 명령·결과

Node24.19.0/npm11.17.0 및 Playwright1.51.1의 기존 로컬 환경을 재사용했다. 모든 아래 실행 종료 코드는0이다. 테스트별 합계를 더해 고유 검사 수로 주장하지 않는다.

| 명령 | 결과 | 근거/범위 |
|---|---|---|
| `npm.cmd test` | PASS 2,133 / 실패0·skip0 | 마지막 입력 보완 후 `unit-final-input` |
| `npm.cmd run validate:data` | PASS 3,668 | `validate-final`; 언어 정책0.14.0 유지 |
| `npm.cmd run build` | PASS 227 modules | `build-final`; 기존500kB 초과 chunk 경고는 남음 |
| `node tests/portrait-combat0182-browser.mjs` | PASS 6개 세로 크기 | 각0/1/5/6/10/15/18/24장, 중앙정렬·내부스크롤·24번째 편집·긴 단어·취소·룬 순서·회전·다중 터치 |
| `node tests/portrait-input0182-browser.mjs` | PASS 5항목 | 실제 해금된 지정 상태에서24단어 쉼표/INSERT/실제 순서/anchor/몬스터DOM/메뉴 |
| `node tests/v0171-battle-browser.mjs` | PASS 11개 기존 화면 | PC1920/1440/1280, 태블릿1366/1180/1024, 모바일844/932/667 및 낮은 높이 |
| `node tests/boss-guide0182-browser.mjs` | PASS 30항목 | 13보스×PC/세로, 준비/전투 공략·normal버튼없음·Deep 실제 해제 결과; 상태 불변 |
| `node tests/portrait-flows0182-browser.mjs` | PASS 20항목 | 세로 로비·키 입력·준비·상점·운영7종 실제 연마/취소/중복·보상·팝업·결과·엔딩 |
| `node tests/polish-feedback0181-browser.mjs` | PASS 6항목 | 기존/신규 WORD 정책의 실제 연마0→1→2→3, 카드/골드/취소/중복/RNG |
| `node tests/play-feedback015-browser.mjs --section=E-shop-polish-success-and-failure --no-captures` | PASS | 기존PC 실제 구매·연마·취소·중복 |
| `node tests/immersive-tutorial017-browser.mjs --portrait` | PASS 36항목 | 360×600/390×690 실제 실습·두 공격·교환·턴 넘기기·형태 선택·28장/RNG복원 |
| `node tests/immersive-tutorial017-browser.mjs --interrupts` | PASS 3흐름 | 구저장 불러오기·재시작·취소·무보상skip·나가기 |
| `node tests/portrait-heat0182-browser.mjs` | PASS 2묶음 | 표시 전용100/800/12000/300 및 별도 실제 연마 카드+2룬 공격·회전·정산1회 |
| `node tests/v0171-production-browser.mjs` | PASS | `SB_PRODUCTION_PORTRAIT=1`; `/grammardealer/` 실빌드, 신규 프로필·실습·skip·턴·카드 편집/회수·메뉴·PC·22룬/manifest자산; 전투 중 랭킹 요청0건 |

로컬 로그/결과는 `.local-validation/v0182/`에 개별 실행 ID로 보존했다. 기존 `docs/evidence-0.1.1/timing.json`과 `reward-distribution.json`은 실행 결과를 별도로 보관한 뒤 원본을 복원했다. 주요 결과 디렉터리는 `unit-final-input`, `validate-final`, `build-final`, `portrait-combat-final-input`, `landscape-regression`, `boss-browser-r2`, `flows-browser-11`, `shop-word-browser`, `old-shop-browser`, `tutorial-final`, `legacy-save`, `heat-final`, `production`이다.

브라우저는 `SB_BASE_URL=http://127.0.0.1:5194/` 및 기존 로컬 Chromium 경로를 사용했다. production은 `vite preview --host 127.0.0.1 --port 5196 --strictPort --base /grammardealer/`와 `SB_PRODUCTION_URL=http://127.0.0.1:5196/grammardealer/`에서 실행했다. 검사는 격리된 프로필/지정 상태를 사용하며 사용자 저장을 삭제하지 않았다.

## 실측·시각 검수

| 가시 화면 | 열/보이는 손패 | 조합대 가시 높이 | 일반 카드 높이 | 하단 행동 끝 |
|---|---:|---:|---:|---:|
| 320×480 | 5/5 | 99px·2행 | 46px | 475px |
| 360×600 | 5/5 | 173px·3행 | 54px | 595px |
| 390×690 | 5/5 | 173px·3행 | 54px | 685px |
| 412×740 | 5/5 | 173px·3행 | 54px | 735px |
| 430×760 | 6/6 | 173px·3행 | 54px | 755px |
| 768×1024 | 6/6 | 173px·3행 | 54px | 1019px |

모든 카드 수에서 조합대/하단 행동 위치가 동일했다. 짧은 보스 화면도360×600은3행,320×480은2행을 유지하도록 손패/룬 내부를 압축했다. 기존 PC1280×720 손패102px·조합대98px, 태블릿1024×768 손패96px·조합대86px, 가로844×390 손패76px·조합대64px를 유지했다. 전체 실측은 [METRICS JSON](PORTRAIT_INTUITIVE_UI_0.18.2_METRICS.json).

캡처를 실제로 열어 카드 단어·행 정렬·장착4룬·보스 상태·하단 버튼과 팝업 경계를 확인했다. 대비가 낮았던 밝은 최종 배경의 HP/보스 상태에는 기존 지역 패널색을 적용했다. 시안 SVG의 가상 카드/숫자는 production 데이터로 쓰지 않았다.

- 조합대 [1행](screenshots/v0.18.2/board-one-row.png) / [2행](screenshots/v0.18.2/board-two-rows.png) / [3행](screenshots/v0.18.2/board-three-rows.png) / [24단어 내부 스크롤](screenshots/v0.18.2/board-24-words.png), [손패6장](screenshots/v0.18.2/hand-six.png).
- [4룬·Deep 실제 봉인 지정 상태](screenshots/v0.18.2/deep-four-runes.png), [Deep 공략](screenshots/v0.18.2/deep-guide.png), [직조자 공략](screenshots/v0.18.2/fate-guide.png).
- [로비](screenshots/v0.18.2/portrait-lobby.png), [준비](screenshots/v0.18.2/portrait-preparation.png), [상점](screenshots/v0.18.2/portrait-shop.png), [보상](screenshots/v0.18.2/portrait-reward.png), [production 실제 카드 편집](screenshots/v0.18.2/card-editor.png).
- 상점 연마 [변경 전: 보존한 v0.18.1 화면](screenshots/v0.18.2/shop-before-v0181.png) / [이번 실행 변경 후](screenshots/v0.18.2/shop-after.png). [12000 표시 전용 fixture](screenshots/v0.18.2/heat-display-fixture.png)는 자연 플레이 성과가 아니다.

## 재현한 실패와 수정

- 실습4단계에서 형태 선택 gate가 회수용 editor까지 막았다. 기존 허용 명령을 그대로 적용하면서 editor 열기와 실제 형태 변경 gate를 구분했다. 실제 실습 완료로 재검증했다.
- 좁은 손패의 `fast` 상세 아이콘이 중앙 탭을 가로챘다. 세로 전용 아이콘 위치/최소 폭을 제한한 뒤 실제 중앙 탭을 재검증했다.
- 세로 카드 스크롤 뒤 브라우저가 호환 click을 생략하는 경로를 실제 CDP 입력으로 확인했다. 실제 pointerup에서 최종 좌표·이동량·취소·다중 터치를 확인하고 명령을1회 처리하며 뒤따른 호환 click을 억제한다. 가짜 click/전역 debounce는 없다.
- 기존 min-width/grid-row 상속으로 손패가3장으로 줄거나 더미가 빠졌던 초기 통합 실패를 수정했다. 자동 스크롤 중 실제 INSERT 위치도 재계산한다.
- Stage7 보스 QA 첫 실행은 지정 fixture의 dustSupplyTrace 누락이었다. 실제 기존 supply helper를 사용해 fixture만 보완했다.
- 상점의 새 터치 검사는7개 원정을 인위적으로 연속 주입한 통합 harness에서 스크롤0을 기록했다. 원인은 확정하지 않았다. 독립된 실제 상점 페이지의 동일 CDP 제스처/상태 불변 assertion은 약137~145px 스크롤로 통과했다. 연속 주입 실패(`flows-browser-10`)는 보존하며 실기기 또는 자연 경로에서 재현된 게임 오류로 주장하지 않는다.

## 기대값 변경·미검증

강제 가로 gate/manifest landscape 기대값은 이번 양방향 플레이 계약으로 교체했다. 상점 산술식 기대는 실제 후연마 카드·현재 잔액·비용 버튼으로, 지역/상점 문구는 확정 명칭으로 변경했다. 기존 피해·거래·보스·덱·RNG·저장 assertion을 완화하지 않았다.

**NOT RUN:** 실제 iPhone/iPad/Android의 터치·키보드·주소창·설치형 실행·청취, 자연50전투 완주, 전체 브라우저 전수 검사, 공용 Firestore 쓰기/배포. 브라우저 기하/터치 에뮬레이션과 로컬 production 성공을 실기기 PASS로 대체하지 않는다. 극소 화면의 작은 보조 글자/터치 영역과 미세 시각 취향은 사용자 피드백으로 후속 조정할 수 있다. 기존 큰 JS chunk 경고는 유지했다.

main 병합·자동병합·Pages 설정·공개 배포는 실행하지 않았다. 개발 브랜치/PR로 검토를 요청한다.
