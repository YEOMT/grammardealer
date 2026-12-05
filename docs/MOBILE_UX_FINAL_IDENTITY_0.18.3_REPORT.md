# v0.18.3 Mobile UX & Final Identity

2026-12-05. 작업 기준은 fetch한 `origin/main@13ad8f72f3a399a9baf36c2bdd7e0a343a76c0fd`(v0.18.2). 시작 작업 트리는 깨끗했고 기존 로컬 브랜치와 main의 소스 트리가 같았다. 작업 브랜치는 `codex/v0.18.3-mobile-ux-final-identity`다. 요구서와 참고 SVG는 `spec/v0.18.3/`에 보존했다.

**소스·로컬 검증을 위한 PR이며 저장소 이름 변경, main 병합, Pages 설정 변경 또는 공개 배포 기록이 아니다.** `/syntaxatlas/` 전환 순서는 [별도 전환 문서](SYNTAXATLAS_ADDRESS_TRANSITION.md)를 따른다.

## 변경과 실제 원인

- 세로 전투의 자원/몬스터/HP를 좌/중앙/우로 배치하고 보너스와 룬을 64px 한 줄로 합쳤다. 같은 몬스터 노드와 실제 룬 조작을 유지한다. 24단어, 5/6열·내부 스크롤은 그대로다.
- 손패는 조합대와 독립적으로 기본 6장, 극소 화면 또는 실제 글꼴 폭으로 긴 단어가 지나치게 작아지는 경우 5장이다. 원래 카드 인스턴스·순서·선택은 바꾸지 않는다.
- **NaN 재현:** 두 번째 페이지에서 첫 카드가 hidden이 된 뒤 computed width가 `calc(20% - 3.2px)`로 반환됐다. 기존 `parseFloat`가 NaN을 만들고 viewport 갱신이 page/size에 전파했다. 보이는 카드의 실측·유효한 이전 치수·유한한 기본값으로 계산하고 페이지 앵커를 보존했다.
- 조합대 본문은 즉시 회수, 형태 버튼은 형태 선택, `⋯`는 기존 앞뒤 이동/맞교환 편집이다. 한 형태만 있는 카드에는 작동하지 않는 형태 버튼을 만들지 않는다. 형태창의 반복 그룹 제목을 제거하고 실제 모든 form ID와 과거/p.p. 구분은 유지했다.
- **실제 터치 간섭 재현:** 360×600 튜토리얼의 fast 카드에서 ⓘ 22×22 영역과 영어 단어가 겹쳐 Chromium 터치 보정이 상세 버튼을 선택했다. ⓘ를 본문 밖의 기존 하단 조작 영역으로 분리했다. 강제 클릭이나 새 전역 입력 차단 없이 동일 튜토리얼을 재통과했다.
- 보스 13개 표시 상태를 대조해 기믹 없는 초원/유니버셜의 공략 버튼을 없애고 나머지 11종의 핵심 조건·실시간 과제·예외를 짧게 정리했다. 안내 읽기는 명령/RNG를 실행하지 않는다. 세로에서 목표 문법/공략 버튼이 룬에 가려지는 기존 flex-direction 상속도 명시적인 행 배치로 수정했다.
- 준비 몬스터는 PNG 전체가 아닌 기존 alpha 몸체 기준으로 일반 75%/보스 87.5% 높이를 목표로 한다. 가로 안전 폭·접지·비율 제한은 유지한다. 저장/취소→진행의 DOM·키보드 순서, 선택 모달의 스크롤 밖 하단 버튼, 헤더 중앙 정렬을 적용했다.
- 자동 fullscreen 요청은 원정 시작에서 제거했다. 별도 설치 버튼에서 7종 브라우저 안내를 고르고, 실제 trusted 클릭의 설치 이벤트는 한 번만 소비한다. 설치 요청 수락/설치 완료/standalone 실행을 구별한다. 수동 fullscreen 실패 안내는 유지했다.
- 앱/패키지는 `syntax-atlas@0.18.3`, 공식 주소 상수와 manifest는 `/syntaxatlas/`로 준비했다. 기존 문서의 옛 주소는 역사 기록으로 남겼다. 원정·언어·연마·저장 버전은 올리지 않았다.

## 검증 범위와 실행

기존 로컬 Node 24.19.0/npm 11.17.0, lockfile의 Playwright 1.51.1 Chromium을 사용했다. 새 의존성·브라우저 설치 없음. 원본 실행 로그와 첫 실패는 `.local-validation/v0183/`에 보존했으며 예전 Work 증거를 이번 결과로 재사용하지 않았다. 고정 출력의 기존 timing/reward-distribution 파일은 복원했다.

| 실제 명령/흐름 | 결과 | 근거·구분 |
|---|---|---|
| `npm.cmd test` | PASS, exit 0 | 2,139 tests, fail/skip 0 (`unit-final-b`) |
| `npm.cmd run validate:data` | PASS, exit 0 | 3,668 checks, 언어 정책 0.14.0 유지 |
| `npm.cmd run build` | PASS, exit 0 | production 생성. 기존 500kB 초과 청크 경고는 남음 |
| `node tests/portrait-cards0183-browser.mjs` | PASS, exit 0 | 7화면·22묶음, 390 양방향 회전 별도5묶음 |
| `node tests/portrait-combat0182-browser.mjs` | PASS, exit 0 | 320×480/360×600/390×690/412×740/430×760/768×1024, 24장·쉼표·드래그·페이지·룬·회전 |
| `node tests/combat-polish0181-browser.mjs` | PASS, exit 0 | PC/태블릿/가로11화면, 24장 단일/다중 형태 카드 높이 일치 추가 |
| `node tests/portrait-capacity0183-browser.mjs` | PASS, exit 0 | 손패0/1/6/14, 실제 옥 룬 Lv3 한도, 긴 단어/룬1~4, 구역 높이 고정 |
| `node tests/boss-guide0182-browser.mjs` | PASS, exit 0 | 30묶음, 13보스 준비/전투·무기믹/Deep 해방 후 갱신 |
| `node tests/common-flows0183-browser.mjs` | PASS, exit 0 | 준비 기하8상태+전환/선택8묶음, 실제 구매·취소·보상·Stage4/8 선택 |
| `node tests/portrait-flows0182-browser.mjs` | PASS, exit 0 | 기존 세로 흐름20검사 |
| `node tests/immersive-tutorial017-browser.mjs` | PASS, exit 0 | 가로/PC54, `--portrait`36, `--interrupts`3. 실제 두 공격과 덱/RNG/골드 복원 |
| `node tests/portrait-heat0182-browser.mjs` | PASS, exit 0 | 표시용100/800/12000/300 + 지정 실물 카드 공격/회전 + 실제 항구 보스 공격 |
| `node tests/install-guidance0183-browser.mjs` | PASS, exit 0 | 8묶음. 실제 trusted UI + 모의 설치 이벤트/표시 모드 |

PC/가로11화면: 1920×1080, 1440×900, 1280×720, 1366×1024, 1180×820, 1024×768, 1024×600, 932×430, 844×390, 844×310, 667×375. 개발 브라우저 검사는 `SB_BASE_URL=http://127.0.0.1:5194/`와 각 스크립트의 별도 출력 환경 변수를 사용했다. 기존 브라우저 전체 묶음/전체 E2E를 모두 실행했다는 의미는 아니다.

지정 실물 카드 일반 공격은 최종 위력1,095·정산1회, 항구 보스는 `I give you a book.` 위력220·HP750→530·장막 해제·턴6→5·IMPACT1회였다. 고점12,000 화면은 **표시 fixture**이며 자연 플레이 기록이 아니다. 실제 튜토리얼은 원래28장과 deck/shop RNG 복원, 보상에 필요한 reward RNG 진행, 골드5를 확인했다.

`node tests/public-identity0183-browser.mjs`: **PASS / exit 0** (`public-identity-final-r3`). `http://127.0.0.1:5196/syntaxatlas/`의 최종 빌드에서 다음을 실행했다.

- 등록된 장면/몬스터139 + 룬22 + 아이콘3 = **164개**의 HTTP 성공·원본 SHA256 일치·이미지 디코드. BGM11곡 PCM 디코드 성공은 실제 청취를 뜻하지 않는다.
- 기존/현재 정책 원정2개를 같은 origin의 이전 `/grammardealer/` 경로에서 기존 `LocalStore` serializer로 준비했다. 새 경로의 **실제 production 불러오기/재저장 UI**를 거친 전체 snapshot·RNG·정책·프로필 ID가 동일했다. 원시 IDB 조작이나 production 디버그 UI를 넣지 않았다. 이 검사는 공개 옛 사이트를 직접 실행하거나 사용자의 실제 저장을 옮긴 검사가 아니다.
- manifest ID/start_url/scope·아이콘·공식 주소 복사 확인. 전투 중 랭킹 요청0, pageerror0. `/src/main.js` 요청은 Vite의 HTML fallback200이며 개발 JS는 노출되지 않았다.
- 최초 저장 helper의 registry 인자 누락과 잘못된 HTTP404 기대는 **검사 도구 오류**였다. 게임 코드를 수정하지 않고 helper/본문 검사를 바로잡아 전체 재실행했다. 이전 실패 보고서도 로컬에 보존했다.

`SB_PRODUCTION_URL=http://127.0.0.1:5196/syntaxatlas/ node tests/v0171-production-browser.mjs`: 가로844×390 및 `SB_PRODUCTION_PORTRAIT=1` 세로390×690 **각 PASS / exit 0**. production 디버그/지정 상태 주입 없이 새 프로필 시작→실습 be 배치→실제 건너뛰기→턴 넘기기(6→5, 손패6→9)를 실행했다. 세로 본문 즉시 회수·불필요한 모달0·메뉴 접근도 확인했다. 추가 PC1280×720의 손패102px/조합대12열/본문64px 유지, 페이지 오류·실패 리소스·랭킹 요청 모두0이었다. 자연 원정 완주나 production 고점 공격 검사로 해석하지 않는다.

## 화면 실측

동일한 10단어/4룬/손패 14장 표시 프로브의 비교다. **14/10 상태는 페이지 오류 재현을 위한 지정 상태이며 합법 원정 화면이 아니다.** 별도로 정상 10/10 손패, 옥 룬에 따른 실제 14장 한도와 입력/카드 보존을 검사했다. 아래 몸체는 투명 PNG 전체 높이가 아니다. 수정 전 캡처의 원본 캔버스 좌표에 불변 alpha 합집합을 적용하고, 수정 후 `monsterView.visibleRect()` 실측과 같은 계산의 오차가 0.02px 미만임을 대조했다.

| 가시 화면 | 몬스터 몸체 높이 전→후 | 손패 카드 후(W×H) | 기본 페이지 후 |
|---|---:|---:|---:|
| 320×480 | 16→80px | 58.8×60px | 5 |
| 360×600 | 25→125px | 55×64px | 6 |
| 390×690 | 101→172.2px | 60×74px | 6 |
| 412×740 | 151→183.0px | 63.7×74px | 6 |
| 430×760 | 171→191.9px | 66.7×74px | 6 |

무대 DOM은 보너스 패널이 밖으로 이동했으므로 전후 전체 높이를 곧바로 비교하지 않는다. 예를 들어 390×690은 기존 무대(보너스 포함)215px→새 몬스터 전용188px이며 실제 몸체는 101→172.2px로 커졌다. 최종 페이지/인덱스는 5개 화면 모두 유한했다.

준비 화면의 실제 alpha 몸체 높이(일반/보스):

| 가시 화면 | 일반 전→후 | 보스 전→후 |
|---|---:|---:|
| 1920×1080 | 180→508.5px | 360→593.3px |
| 1024×768 | 164.5→274.5px | 329→320.3px |
| 390×690 | 89.8→155.3px | 179.5→181.1px |
| 844×390 | 74.3→130.5px | 148.5→152.3px |

기존 태블릿 보스는 이미 컸으므로 안전 비율 적용 후 약 9px 작아졌다. 모든 보스가 커졌다고 주장하지 않는다. 8개 지정 상태에서 전체 몸체·접지·버튼 가시성과 준비 읽기 전용 경계를 확인했다.

## 기대값 변경 이유

- 기믹 없는 보스의 공략을 요구하던 검사는 새 요구대로 미표시를 검증한다. 보스 13종의 확인 자체는 유지했다.
- 제거된 형태 그룹 제목 검사는 실제 form ID/라벨·선택 결과로 바꿨다. `time-canyon`, `sky-foundation`, `desert`, `snow`, `play-feedback015`의 옛 전체 browser 스크립트는 이번에 재실행하지 않았다(**NOT RUN**). 해당 형태 접근은 새 집중 검사에서 7개 화면·6종 실제 카드로 실행했다.
- 세로 카드 본문 즉시 회수/별도 형태 버튼, 한 줄 보너스·룬 배치, 새 manifest 경로에 맞춰 기존 UI 기대를 갱신했다. 점수/HP/턴/보상/RNG/덱 수의 기대값을 완화하지 않았다.
- 첫 실패 로그도 보존했다. 공략 호출부의 무기믹 버튼, flex 상속으로 인한 버튼 가림, fast의 실제 터치 간섭은 수정 후 동일 검사를 재실행했다. 단순 테스트 도구 문제로 분류하지 않았다.

## 보존 및 한계

`src/game/`, `src/data/`, 기존 `src/services/`, 원본 이미지/BGM, Firebase 인증·전송·Rules는 변경하지 않는다. package-lock은 패키지 이름/앱 버전 메타데이터만 변경하고 의존성은 유지한다. UI는 기존 Controller 명령을 호출하며 피해·턴·보상·카드·RNG를 다시 정산하지 않는다.

실제 iPhone/iPad/Android/삼성 인터넷/카카오톡/QR 진입·OS 설치·기기 청취는 **NOT RUN**이다. Chromium touch/display-mode/설치 이벤트 검사는 에뮬레이션이며 실기기 성공으로 해석하지 않는다. 자연 50전투 완주와 실 Firebase 인증/랭킹 쓰기는 **NOT RUN**이다. 화면 지정 상태, 표시용 고점, 실제 Controller 공격, production 일반 UI 실행은 별개로 기록한다.

최종 명칭 전환을 위한 실제 저장소 rename/새 공개 URL 배포는 명세의 승인 후 단계다. 이번 작업에서는 main·Pages·공개 사이트를 변경하지 않는다.

## 대표 화면

모든 아래 캡처를 실제로 열어 카드/버튼 잘림과 정보 밀도를 확인했다. 전투 전후 비교는 동일 지정 프로브이며, 정상 한도 화면은 별도로 표시한다.

| 화면 | 수정 전 | 수정 후 |
|---|---|---|
| 세로 전투390×690, 동일 페이지 오류 프로브 | [전](screenshots/v0.18.3/battle-before-390.png) | [후](screenshots/v0.18.3/battle-after-390.png) |
| 정상10/10 손패·6장 페이지 | — | [정상 한도](screenshots/v0.18.3/battle-legal-390.png) |
| 실제 production 조작 후, 지정 상태 주입 없음 | — | [세로 플레이](screenshots/v0.18.3/production-portrait.png) |
| 전투 준비390×690 | [전](screenshots/v0.18.3/preparation-before-390.png) | [후](screenshots/v0.18.3/preparation-after-390.png) |
| 실제 be 형태8개/p.p. 구분 | 이전 그룹 제목 반복은 코드 diff로 확인 | [형태창](screenshots/v0.18.3/forms-390.png) |
| Deep의 실제 현재 과제/확인 버튼 | — | [공략](screenshots/v0.18.3/deep-guide-390.png) |
| PC 전투/준비 보스 | — | [전투1280](screenshots/v0.18.3/battle-pc-1280.png), [준비1920](screenshots/v0.18.3/preparation-boss-1920.png) |
| Safari 설치 안내(Chromium 표시) | — | [안내](screenshots/v0.18.3/install-390.png) |

[몸체·페이지 실측](screenshots/v0.18.3/body-and-pager-comparison.json). 개발 중 임시 실패/중복 캡처/전체 로그는 로컬에 남기고 공개 문서에는 대표 자료만 포함했다.

[실행 명령·종료 코드·로그 해시](screenshots/v0.18.3/validation-summary.json). 변경 파일은 PR diff에 전부 표시된다. 핵심 구현은 `combat/cards/viewport/portraitBattle`, `progression/shop/dom/panoramaPreview`, `bossGuide*`, `immersive/installGuidance/installGuide`와 `scoreOverlay/guidedCoach`이며 게임 엔진 경계를 넘지 않는다.

소스 인계 판단: **검토 가능한 개발 브랜치/PR 준비 완료.** 필수 로컬 검증의 미해결 실패는 없다. 실제 기기와 공개 주소 전환은 위 NOT RUN/승인 후 단계로 남긴다. 인계 직전 재조회한 origin/main도 시작 SHA와 같았다.
