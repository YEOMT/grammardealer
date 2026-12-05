# v0.18.0 Rune & Regional Identity — 구현·검증

기준은 작업 시작 최신 `origin/main@4f8af915fdd635ac80e928c0d2d3d6ebf75ef37b`(v0.17.1 병합)이다. 시작 작업 트리는 깨끗했고 기존 브랜치·stash·원본 ZIP은 보존했다. 작업 브랜치: `codex/v0.18.0-rune-regional-identity`.

## 구현

- **지역 테마:** Stage1–10과 별도 최종 지역, Surface/Deep/Universal의 3페이즈 토큰을 추가했다. 조합대·손패·상태/룬·HP/보너스·더미·버튼·상점·보상·준비·팝업의 실제 배경/경계를 연결했다. 좌표/폰트/카드 치수를 바꾸지 않는다. 기존 presentation region으로 보스 뒤 상점은 떠나는 지역, 마지막 상점은10지역, 최종 입장부터11지역을 사용한다. 로비는 지역 속성을 해제한다.
- **원본 룬 아트:** `public/assets/runes/`의22PNG를 정확한 Rune ID로 연결한다. 원본120×120 RGBA와 SHA-256을 대조했다. 현재 룬 일반11/고급7/희귀4와 일치한다. 도감·전투·상점·보상·교체·상세는 공통 렌더러를 사용하며 이미지 오류와 이름/희귀도가 다른 구버전 정의는 기호로 대체한다. ZIP 효과 설명으로 게임 데이터를 덮지 않았다. [원본 검증표](RUNE_ASSET_MANIFEST_0.18.0.json)
- **룬 연출/소리:** 확정 ScoreEvent/장착 instance/evidence만 읽어 각성→실제 근거 강조→문양/에너지 전달→실제 after 증폭을 연결한다.22개 표시 프로필, 희귀도/레벨·가산/배율의 차이를 구현했다. 기존 timeline의 시간과 계산은 그대로다. 효과는 비상호작용 복사본/별도 노드이고 전체 활성 입자/룬FX 상한은 PC48·휴대기기24이다.
- **자원/봉인:** 성공한 실제 전투 입장 명령의 전후 상태와 자원 snapshot으로만 금빛·옥·구리 효과를 표시한다. render/load/회전/교환/턴 넘기기에서 지급 연출을 반복하지 않는다. 과거 매 렌더 `utility-entry` 광채는 제거했다. Deep 해제는 실제 공격의 해제 영수증으로 표시하며 봉인 계산을 재실행하지 않는다.
- **보존:** 앱/패키지만0.18.0, 원정·언어·점수 계약은 그대로다. 게임/문법/룬 수치·RNG·저장·원본 배경/몬스터/BGM·엔딩·Firestore·PWA·배포 workflow는 수정하지 않았다. `engine/presentation.js`는 확정 결과를 소비하는 표시 계층이다. 오디오는 기존 SFX 버스·mute/volume·voice 제한을 재사용하며 BGM 전환은 무변경이다.

## 실제 화면과 레이아웃

[Stage1–11 실제 지정 전투의 전체 비교](evidence-v0.18.0/stage-themes.jpg) · [최종3페이즈](evidence-v0.18.0/final-phases.jpg)

[PC1440](evidence-v0.18.0/layout-pc1440.jpg) · [태블릿1024×600](evidence-v0.18.0/layout-tablet600.jpg) · [좁은폰667×375](evidence-v0.18.0/layout-phone667.jpg)

등록된 실제 카드 ID로 동일 지정 상태(조합대14·손패14·룬4)를 만들었다. PC 1920×1080/1440×900/1280×720, 태블릿 1366×1024/1180×820/1024×768/1024×600, 폰 932×430/844×390/844×310/667×375의 **11화면 모두** v0.17.1과 카드 폭/높이/폰트/압축률, 무대·중앙·조합대·손패 경계가 동일하다. 마지막 두 폰 기준 화면은 기준 커밋의 소스를 별도 검증 폴더에 읽어 비교했으며 작업 소스는 되돌리지 않았다. [실측](evidence-v0.18.0/layout-comparison.json)

PC 손패102px/조합대98px, 태블릿96px/86px, 폰76px/64px이다. 하단 여유 PC10px·휴대기기8px, 선택영역35/36px를 유지했다. 짧은 태블릿에서 룬4개·설정 버튼·순서 조작이 가시 영역에 있다. 폰은 기존 룬 패널 스크롤을 유지한다. 합성 상태/브라우저 에뮬레이션이며 자연 원정이나 실기기 성공을 뜻하지 않는다.

룬 도감 전체22종: [1](evidence-v0.18.0/runes-catalog-0.jpg) · [2](evidence-v0.18.0/runes-catalog-1.jpg) · [3](evidence-v0.18.0/runes-catalog-2.jpg)

[전투](evidence-v0.18.0/runes-battle.jpg) · [상점](evidence-v0.18.0/runes-shop.jpg) · [보상](evidence-v0.18.0/runes-reward.jpg) · [상세](evidence-v0.18.0/runes-detail.jpg) · [교체](evidence-v0.18.0/runes-replacement.jpg)

원본 캡처는 로컬 `.local-validation/v018/`에 보존했다. 보고서의 JPEG/비교표는 실제 캡처를 표시용으로 묶은 것이며 production 원본 아트는 가공하지 않았다. 지역13장과 도감/상점·보상/PC·태블릿·폰을 직접 열어 색과 잘림을 검수했다.

[일반·고급 각성/증폭](evidence-v0.18.0/fx-common-uncommon.jpg) · [희귀4종 각성/증폭](evidence-v0.18.0/fx-rare.jpg). 실제 카드의 파서·점수 이벤트를 표시한 Lv.3 연속 단계이며 순간 검수를 위해 WAAPI를 정지한 캡처다. 자연 플레이 획득이나 동영상 기록은 아니다.

Deep 실제 공격: [봉인 상태](evidence-v0.18.0/01-deep-sealed.jpg) → [같은 공격에서 복원된 룬](evidence-v0.18.0/02-same-attack-restored-rune.jpg). 구원정 0.12.1 지정 덱을 최신 Controller로 재개한 검사이며 자연 원정 완주와 구분한다.

## 실행 결과

기존 Node24.19.0/npm11.17.0/Playwright1.51.1 사용. 고정 timing/reward 증거는 별도 보존 후 복원한다. 아래 결과는 이번 실행이며 과거PASS를 재사용하지 않는다.

2026-12-05 실행. 개발 검사 주소는 로컬5194, production은5195의 `/grammardealer/`였다. 브라우저 검사는 Chromium이며 실기기를 뜻하지 않는다. [간단 결과 데이터](evidence-v0.18.0/verification.json)

| 실제 명령 | 종료 | 결과 |
|---|---:|---|
| `npm.cmd test` | 0 | **PASS 2,103**, FAIL/skip 0. 기존 저장·룬 계산·보스·정산 회귀 포함 |
| `npm.cmd run validate:data` | 0 | **PASS 3,668 checks** |
| `npm.cmd run build` | 0 | **PASS**, 216 modules. 기존 큰 JS chunk 경고는 남음 |
| `node tests/regional-identity018-browser.mjs` | 0 | **PASS**, 13 전투 테마·상점 출발 지역·팝업/보상/결과·직렬화 복원·로비 초기화·랭킹 요청0 |
| `node tests/rune-art018-browser.mjs` | 0 | **PASS**, 원본22종 decode·도감/전투/상점/보상/교체/상세·순서 조작·구버전/실패 fallback |
| `node tests/rune-identity-fx-browser.mjs` | 0 | **PASS**, 공격19종×Lv1–3=57그룹, 자원3종, 반복/중복/미발동·해제·effectsOff/reduced·viewport cleanup |
| `node tests/rune-identity-boss-browser.mjs` | 0 | **PASS**, 실제 SUBMIT→연출→FINISH. Deep 룬 복원과 같은 공격 발동, 피해2,287/HP6000→3713/턴6→5/IMPACT1회. 중복 SUBMIT/FINISH 거부 및 상태 보존 |
| `node tests/v0171-battle-browser.mjs` | 0 | **PASS**, 변경본11화면. 빈/1/12/24단어·손패0/1/14·순서/상세·구역 고정. 기준 화면과 실측 대조 |
| `node tests/v0171-production-browser.mjs` | 0 | **PASS**, 하위경로22개 HTTP·원본 해시·120×120 decode, compiled 로비/설치 안내/실습 skip/실제 턴 넘기기/PC 배치 |
| `node tests/learning012-browser.mjs` | 0 | **PASS 9묶음**, 실제 첫 손패 공격, 지정 복합/감점/효과끄기, 점수/한 번 정산·형태/교환/준비 안내 |
| `node tests/immersive-tutorial017-browser.mjs` 최초 | 1 | **FAIL**, 844×390 cue4→5 탭 후 대기 만료. 최초 로그·화면 유지 |
| 위 튜토리얼 검사 무수정 단독 재실행 | 0 | **PASS 54 checks**, 844×390/310 터치 에뮬레이션·1280×720 마우스 실습 완료. 카드28/RNG 복원·보상5 확인 |

튜토리얼 실패는 생산 코드나 assertion을 바꾸지 않고 추가 이벤트 추적6회에서도 재현되지 않았다. 다음 탭은 별도 pointerId와 정확한 카드 대상으로 전달됐고 차단된 click은0건이었다. **최초 원인 미확정/재현되지 않음**이며 고쳤다고 주장하지 않는다. 초기 FX/테마 검사 작성 중 잘못된 과제 ID·fixture 선택은 실제 계약에 맞췄으며 게임 수치나 기대 판정을 완화하지 않았다. 추가 기준 화면 서버의 누락된 검증용 import/cache도 보완 후 재실행했고 게임 코드 오류와 구분한다.

표시 부하 검사는 실제 이벤트 수치를 반복 재생한 합성 검사다. 휴대기기 노드 상한24/정리 후0, 짧은 rAF 표본31·22프레임의 p95는 각각33.4/66.7ms였다. 다른 검사와 실행 부하가 있는 호스트의 짧은 표본이므로 60FPS나 실기기 성능 보장이 아니다. 실제 지정 Deep 공격에서는 노드 최대36(PC상한48), 종료 후0이었다. 효과음은 SFX 버스·음소거·음량·voice 상한·단계별 tone 계획을 검사했으며 사람이 실제 기기로 청취한 결과는 아니다.

## 변경 파일과 정책 보존

주요 변경은 `src/ui/theme.js`, 신규 `regionalIdentity.css`, `runeArt*`, `runeFX*`/`runeFxProfiles.js`, `resourceRuneCues.js`, 기존 룬/보상/상점 표시, `src/main.js` 입장 cue, 표시 adapter/`scoreEffects.js`, `audio.js`의 룬 SFX다. 원본22PNG·작은 집중 검사·명세·인계/증거를 추가했다. 패키지/lockfile은 앱 버전만 변경하며 의존성은 그대로다.

`src/game/`, `src/data/`, 언어·점수·룬 계산, 저장/랭킹/PWA/BGM 전환, 기존 배경/몬스터/음원, workflow에는 diff가 없다. 기존 `tests/device-input.test.js`의 앱 버전 기대값만0.18.0으로 맞췄고 원정/언어 정책 assertion은 유지했다. 기존 화면 검사에는 추가 두 폰 및 production 룬 decode 검사를 더했으며 삭제/skip/허용오차 완화는 하지 않았다.

## 범위와 제한

- 실물 iPhone/iPad/Android 터치·설치·청취: **NOT RUN**. Web Audio 합성/상태 검증은 사람이 실제 기기에서 들은 결과가 아니다.
- 자연50전투 완주·대량seed·모든 브라우저·실제 Firebase 재연결: **NOT RUN**. 지정 전투의 실제 파서/점수/Controller/표시 검증과 구분한다.
- 표시 프로필의 색·문양·짧은 모션·합성 음색은 구현 초깃값이며 게임 밸런스 확정값이 아니다. 기기별 미세 미학/청취 조정은 사용자 피드백으로 남긴다.
- 새 이미지/음원/서버·Service Worker·게임 콘텐츠를 추가하지 않았다. 미제공 최종전 BGM/엔딩 아트는 이번 범위 밖이며 원래 상태를 유지한다.
- 개발 브랜치/단일 PR로 인계하고 main 병합·auto-merge·Pages 설정·공개 배포는 하지 않는다.
