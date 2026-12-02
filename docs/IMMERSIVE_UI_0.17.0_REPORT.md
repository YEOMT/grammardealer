# 0.17.0 Immersive UI · 실제 검증 (2026-12-02)

기준: `origin/main@c6119de5ea9b86ff10543f8fc671c9e77f41a68a` (PR #45). 시작 작업 트리는 깨끗했으며 기존 AWS WIP stash는 보존했다. 브랜치: `codex/v0.17.0-immersive-cross-device`.

## 변경과 보존

- A: 실습 안내를 73% 반투명 짧은 바·설명·보조 메뉴로 분리. 전체 빈 조합대·손패·필수 버튼을 보호하고 본문은 포인터를 통과한다. 실제 가시 영역과 노치 안전 영역의 교집합에서 배치한다.
- B: 기존 visualViewport/manifest를 재사용. 실제 사용자 동작의 fullscreen capability/WebKit/실제 활성 상태를 구분하고, 거부 후 반복 요청 대신 안내. 설정의 ‘앱으로 실행’은 사용 가능한 설치 이벤트만 한 번 소비하며 수동 설치·미지원 안내를 제공한다. 서비스워커 추가 없음.
- C/D: PC의 중복 손패 상단 padding과 빈 점수 간격을 회수해 무대에 배분. 카드 크기·글꼴·12/8/6열·24단어 접근 유지. 폰 버리기는 독립된 폭에서 한 줄 표시. 몬스터는 기존 alpha union과 공통 발 위치/idle-hit 변환으로 안전 영역까지 확대한다.
- E: 팝업의 닫기는 고정, 본문만 스크롤. 형태 그룹은 실제 단어 너비에 따라 줄을 바꾸며 긴 활용형도 같은 글꼴/24px을 유지. ID·과거/p.p.·대체 조작은 그대로다.
- F: 준비 panorama는 가용 폭 전체와 cover를 사용한다(이번 명세에서 수직 크롭 허용). 로비는 PC 구조를 보존하고 휴대기기 입력과 시작/불러오기/전당을 분리. 키보드 축소에는 패널 스크롤을 제공한다.
- G: 기존 ScoreEvent 숫자 앵커를 표시 영역 안으로 옮기고 버튼의 작은 눌림 피드백 추가. 계산·타격/카드 FX·감소·효과 끄기 정책은 보존한다.

앱/패키지만 **0.17.0**. `src/game`, `src/engine`, `src/data`, `src/services`, 모든 `public` 에셋, manifest, workflows는 기준 커밋과 동일하다. 원정/언어/채점/저장/playFeedbackPolicy·랭킹·BGM 정책 변경 없음. lockfile은 루트 패키지 버전 두 곳만 변경했고 의존성 변경 없음.

## 실행 결과

Node 24.19.0 / npm 11.17.0 / Playwright 1.51.1의 기존 로컬 환경을 사용했다. 모든 아래 결과는 이번 실행이며 과거 PASS를 재사용하지 않았다.

| 실제 명령/검사 | 종료/결과 | 실제 범위 |
|---|---|---|
| `npm.cmd test` | 0 / PASS 2,074, skip 0 | 문법·덱·정산·저장·랭킹 등 전체 단위 회귀 |
| `npm.cmd run validate:data` | 0 / PASS 3,668 | 기존 언어 계약 0.14.0 유지 |
| `npm.cmd run build` | 0 / PASS | 최종 노치/키보드 보완 포함. 기존 500kB chunk 경고 유지 |
| `node tests/v017-layout-browser.mjs` | 0 / PASS | 아래 12화면, 동일 지정 상태14장/손패14장·룬4개, 0/1/12/24장 접근 |
| `node tests/immersive-tutorial017-browser.mjs` | 0 / PASS 54검사 | 844×390/310·1280×720 실제 전체 실습, 화면별 드래그3회/2공격/5골드/28장 복원 |
| 위 검사 `--interrupts`, `--safe-area-only` | 0 / PASS 3묶음 + 6검사 | 구 실습 gate26 재시작/취소/skip/exit, 좌우44px 및 offset(7,12) 안전 영역 |
| `node tests/immersive-modals-browser.mjs` | 0 / PASS 5묶음 | make/be/remember/discover 실제 선택·긴 단어, 사전/설정/기록/저장/더미/전당/문법 |
| `node tests/v017-entry-browser.mjs` 및 `--keyboard-only` | 0 / PASS | 로비5조건·준비6조건, 실제 Chromium fullscreen, 거부/설치 계약 모의 상태, 가시240/280 키보드 |
| `node tests/portable-polish-browser.mjs` | 0 / PASS A–E | 주소창/offset/safe area, 24장·손패0/1/10/14·페이지, 실제 drag/insert/return/쉼표/공격, 골렘 안내 스크롤 |
| `node tests/monster-roster-browser.mjs --section=A/B/C` (각각) | 각각0 / PASS | 일반/넓은 체형/보스/최종전, idle-hit 공통경계, 골렘 실제 판정의 코어 전환, 로드 실패/늦은 콜백 |
| `node tests/firestore-hall-app-browser.mjs` | 0 / PASS 4묶음 | 전투 auth/cut/submit/list **0회**, 실제 앱 오프라인 패배·개인저장·낡은 응답 차단. 공용 transport는 mock |

추가 회귀 `node tests/learning012-browser.mjs`: **9묶음 PASS/종료0**. 실제 시작 손패의 정상 공격·복합문·감점·효과 감소, 점수 이벤트의 실제 after와 중앙 앵커, 고점 표시 fixture/전체화면, 실제 형태·버리기·다음 적 안내를 확인했다. 고점은 자연 플레이 기록이 아니다.

최종 compiled production을 `vite preview --base /grammardealer/`로 제공한 smoke도 **PASS/종료0**. debug/state 주입 없이 이름 입력→원정 시작→입장→실습 확인→be 배치→skip→일반전→턴 넘기기(6→5턴/손패6→9)를 실제 UI로 진행했다. JS/CSS/배경/몬스터/BGM 요청200·올바른 MIME·페이지 오류0. 로비 BGM의 장면 전환 취소1건을 별도 기록했으며 실제 청취는 NOT RUN이다.

실행 시 `SB_BASE_URL`은 로컬 검증 서버, `SB_*_OUT`은 `.local-validation/v017/` 아래 개별 경로로 설정했다. `.local-tools` 환경은 재설치하지 않았다. `npm test`가 쓰는 과거 `timing.json`/`reward-distribution.json`은 이번 결과를 따로 보관하고 원본을 복원했다.

## 동일 상태 전후 실측

단위 CSS px. 몬스터 몸체는 원본 idle/hit의 공통 alpha 경계이며 대기 움직임에 따른 소수점 차이는 있다. 열 수/실제 카드 수와 의미는 변경하지 않았다. 전체 좌표·버튼 폭/높이·조합대/손패 예산은 [실측 JSON](evidence-v0.17.0/layout-metrics.json)에 있다.

| 화면 | 무대 높이 전→후 | 몸체 높이 전→후 | 손패 아래 | 손패/조합대 단어 크기 |
|---|---:|---:|---:|---|
| pc1920 (1920×1080) | 457 → 519 | 187.9 → 389.6 | 14 | 23px / 23px |
| pc1440 (1440×900) | 277 → 339 | 187.9 → 270.6 | 14 | 23px / 23px |
| pc1280 (1280×720) | 182 → 232 | 140.9 → 216.0 | 14 | 23px / 22.0312px |
| tablet1366 (1366×1024) | 541 → 551 | 140.9 → 304.9 | 8 | 22px / 22px |
| tablet1180 (1180×820) | 337 → 347 | 140.9 → 262.9 | 8 | 22px / 20.6px |
| tablet1024 (1024×768) | 285 → 295 | 140.9 → 226.1 | 8 | 22px / 20.3px |
| tablet678 (1024×678) | 202 → 210 | 140.9 → 194.3 | 8 | 22px / 20.3px |
| tablet600 (1024×600) | 157 → 162 | 121.3 → 145.9 | 8 | 22px / 20.3px |
| phone932 (932×430) | 163 → 163 | 125.0 → 147.0 | 8 | 22px / 22px |
| phone844 (844×390) | 123 → 123 | 92.4 → 107.0 | 8 | 22px / 22px |
| phone310 (844×310) | 74 → 74 | 52.4 → 58.0 | 8 | 22px / 22px |
| phone667 (667×375) | 108 → 108 | 80.1 → 92.0 | 8 | 22px / 22px |

844×310은 카드 조작 공간을 더 줄이지 않아 무대 높이를 유지하면서 원본의 투명 여백을 회수했다. 손패·조합대 글꼴 크기 유지. PC는 중복 padding을 줄여 무대를62px(1280×720은50px) 늘렸다. 짧은 패드/폰의 24장·룬 끝부분은 내부 스크롤/기존 화살표로 접근한다.

봉인 룬 표시 필드를 지정한 별도 PC1440×900/폰844×310 확인도 종료0/PASS: 봉인 문구와 네 번째 룬의 상세를 실제 클릭해 접근했다. 보스 전투 자체의 자연 플레이 증거는 아니다. `.local-validation/v017/runes-browser.mjs`와 `runes-report.json`에 재현 코드/결과를 보존했다.

### 전후 대표 화면

| 화면 | 전 | 후 |
|---|---|---|
| PC1440×900 | [전](evidence-v0.17.0/before-pc1440.png) | [후](evidence-v0.17.0/after-pc1440.png) |
| 패드1024×600 가시영역 | [전](evidence-v0.17.0/before-tablet600.png) | [후](evidence-v0.17.0/after-tablet600.png) |
| 폰844×390 | [전](evidence-v0.17.0/before-phone844.png) | [후](evidence-v0.17.0/after-phone844.png) |

[실제 실습844×310](evidence-v0.17.0/tutorial-844x310.png), [긴 활용형667×375](evidence-v0.17.0/forms-667x375.png), [준비844×310](evidence-v0.17.0/preparation-844x310.png), [로비844×310](evidence-v0.17.0/lobby-844x310.png).

준비844×310의 panorama 폭은334→844px, 안내 높이102.5px 유지. 안내 세 시작 위치에서110~116px 실제 스크롤, 저장/다음의 잘못된 실행0회. make 팝업의 불필요한 세로 스크롤은844×310에서320→0px,667×375에서265→0px. remembered/remembering/discovered의 가로 넘침도 재현 후 수정했다.

## 테스트 기대값·중간 실패 구분

- 앱 표시 버전 테스트만0.17.0으로 변경. 정책 버전 검사는 유지.
- 실습 보조 메뉴 진입을 기존 브라우저 동작에 추가하고 이미 삭제된 내 덱 selector를 사전으로 정정. 점수/HP/보상/카드 assertion 유지.
- 준비 helper의 옛 contain/3:1박스 기대는 이번 full-width cover 계약에 맞춰 변경. ‘여기서 저장’은 현행 ‘저장’으로 정정. 원본 비율/상태·RNG 불변 검사는 유지.
- 초기 개발 서버 핫리로드 중 dynamic import WeakMap 불일치/실행 컨텍스트 소실, 제한된 로컬 서버 소켓/초기 navigation timeout은 도구 환경 중단이었다. 핫리로드 없는 승인된 로컬 서버의 최종 실행은 완료했다.
- 구 learning012 브라우저 검사의 ‘5 / 50’, ‘7 / 50’ 기대는 기존0.14.2 숨김 정책과 충돌했다. 최초 FAIL 로그를 보존하고 현행 정확한 지역 표기+실제 다음 적 표시명 확인으로 교체한다. 접힌 공략은 실제로 연 뒤 검사한다. 게임 표시는 변경하지 않았다.
- 점수 검사 재실행 중 복합문 연출이 한 번 `FAST_FORWARDED`로 끝나 기존 `FINISHED` 기대에 실패했다. 동일 최종 코드 재실행은9묶음 전부 통과했으나 간헐 중단 원인은 확정하지 않았다. 허용치를 바꾸지 않았고 `.local-validation/v017/score-final/first-attempt-fast-forwarded.json`에 실패를 보존했다.
- 최초 production smoke는 상대 base 빌드를 로컬 preview의 루트에만 제공한 상태로 `/grammardealer/`를 조회해 실패했다. 실제 prefix mount 뒤 소스 변경 없이 통과했다.

## 남은 제한 · NOT RUN

- 실제 iPad/iPhone/Android Safari/Chrome·카카오 인앱에서 터치, 주소창/키보드/분할 화면·청취: **NOT RUN**. Chromium touch/visualViewport 모의 결과와 구분한다.
- 실제 홈 화면 설치·OS 가로 잠금·브라우저/홈 화면 간 로컬 저장 공유: **NOT RUN**. 설치 이벤트 계약 및 standalone 표시는 모의 검사다. 미지원 환경에 성공을 약속하지 않는다.
- 자연50전투 완주·모든 기기/브라우저 전수·공용 Firestore 쓰기: **NOT RUN**. 일반 전투·보스 표시 검사는 지정 상태이며 자연 승률 자료가 아니다. 고점은 표시 fixture다.
- 미세 색·움직임·배율은 조정 시작값이며 사용자 확정 밸런스가 아니다. 실제 기기에서 감각 피드백을 받아 후속 조정한다.
- main 병합·자동병합·Pages 설정 변경·공개 배포 없음. 개발 브랜치와 PR로 인계한다.
