## 0.18.4 · Cross-device UX & Card Polish

PC·태블릿 안내 버튼 겹침을 해소하고 행동 순서를 턴 넘기기→조합대 비우기→공격으로 맞췄습니다. 모바일 가로는 자원 아래 실제 룬, HP 아래 안내, 넓어진 8/10열 조합대와 가로 기본 10장 손패를 제공합니다. 카드 희귀도는 기존 프레임, 연마는 같은 모양의 별 개수로 구분합니다. 게임·저장·점수 정책은 유지합니다.

현재 저장소는 [YEOMT/SyntaxAtlas](https://github.com/YEOMT/SyntaxAtlas), 공식 주소는 [Syntax Atlas](https://yeomt.github.io/SyntaxAtlas/)입니다. 경로 대소문자를 실제 HTTP 응답으로 확인했습니다. 이번 개발 브랜치는 main 병합·배포를 하지 않았습니다. [실제 검증·전후 화면·제한](docs/CROSS_DEVICE_CARD_POLISH_0.18.4_REPORT.md).

## 0.18.3 · 모바일 UX와 공식 주소 전환 준비

현재 구현·검사·제한은 [최신 README](README.md)와 [0.18.3 보고서](docs/MOBILE_UX_FINAL_IDENTITY_0.18.3_REPORT.md)를 참고합니다. `/SyntaxAtlas/`와 패키지명 `syntax-atlas`를 준비하며, 저장소 이름 변경·공개 배포는 승인 후 진행합니다. 기존 저장 식별자와 Firebase는 유지합니다. 아래는 과거 버전의 인계 기록이며 옛 주소를 보존합니다.

## 0.12.1 후속 폴리싱

새 원정 어휘·겸용 품사·가주어 for/of, 공격 중 viewport 복구, 순차 BGM과 보스 안전 배율을 적용했다. 기존28장·50전투·구저장·수치를 보존한다. [실제 검사·대표 화면·한계](docs/POLISH_0.12.1_REPORT.md). 아래는 이전 기록이다.

## 0.12.0 · 학습 덱과 점수 오버레이

새 원정의 모드별 핵심 동사28장, 검토된 신규 동사·plan/work/change 겸용, 긍정 명령문을 지원합니다. 다음 전투 안내·형태 선택창과 실제 점수 단계별 오버레이를 개선했습니다. 기존50전투·구저장·HP/룬/상점 및 전투 배치는 유지합니다. [패치 노트](PATCH_NOTES_0.12.0_KO.md) · [이번 실제 검사와 한계](docs/LEARNING_SCORE_0.12_REPORT.md). 아래 기록은 이전 변경 내역입니다.

## 0.10.1 통합 패치와 UI Followup

새 원정 Stage2~5 HP·신규10룬(동명사 자수정/기존4형식 토파즈 별도)·획득 규칙, 전체화면과 근거 카드/누적 콤보 연출을 통합했습니다. 손패·조합대 공통 카드폭/영문, 전체 문장 줄바꿈, 직접 사전·도감·저장과 휴대기기 가로 안내를 제공합니다. 기존 문법/보스/구버전 저장/47전투 경계는 유지합니다.

[실제 결과와 남은 한계](docs/TEST_REPORT_0.10.1.md) · [원래130조건](docs/ACCEPTANCE_0.10.1.md) · [후속84조건](docs/ACCEPTANCE_0.10.1_UI_FOLLOWUP.md). 대표 PC/태블릿/모바일 가로 조작은 확인했으며, 극소형740×360/667×320 최대16장 배치는 FAIL, 실기기와 자연47완주는 NOT RUN입니다. 후속 UI 검사: `node tests/v0101-followup-browser.mjs`(개발서버 필요). 이전130계약의 조합대페이지/세로예외는 후속계약이 대체합니다.

## Syntax Atlas 0.10.0 · 별의 회랑

새0.10 원정에 43~47 전투, will/would·can/could, 조건·가정·과거완료·현재완료진행, 부족 사본 빙정과 5번째 상점, 운명의 직조자 예견을 추가합니다. 새 원정의 Stage7~10 일반전 저항을 적용하고 구0.9 원정의 기존 정책과 42전투 종료를 보존합니다.

[패치 내역](docs/PATCH_NOTES_0.10_KO.md) · [이번 실제 검증](docs/TEST_REPORT_0.10.md) · [110개 인수 조건](docs/ACCEPTANCE_0.10.md) · [언어 검토](docs/LANGUAGE_REVIEW_0.10.md) · [진행 기록](docs/IMPLEMENTATION_PROGRESS_0.10.md).

`test:browser:corridor`는 지정 상태 3엔진 UI, `node tests/corridor-production-assigned.mjs`는 production 지정5전투, `test:runs:corridor`와 `test:e2e:corridor`는 자연 보상 Controller/production UI 시도입니다. **자연47전투 완주와 자연 Stage10 덱 준비는 미확보**입니다. 정상 패배를 기록했으며 지정 상태 PASS로 대체하지 않습니다. 병합 검토 전 이 미검증을 해소할 수 있도록 Draft PR로 인계합니다. 아래는 이전 버전 기록입니다.

## Syntax Atlas 0.9.0 · 몽환의 대서고

새0.9 원정은9지역/42전투이며 what·whether·가주어/진주어, 일반전 전용 빙정, 도서관장의 턴 종료 회복을 추가합니다. 확정 보스HP·희귀 다이아몬드·WORD등급·카드 외형도 새 버전에 적용합니다. 구버전 원정은 원래 정책과 완료 경계를 유지합니다.

[변경 내역](docs/PATCH_NOTES_0.9_KO.md) · [이번 실제 검증](docs/TEST_REPORT_0.9.md) · [90개 인수 조건](docs/ACCEPTANCE_0.9.md) · [언어·교육 검토](docs/LANGUAGE_REVIEW_0.9.md).

`npm run test:browser:library`는 개발 서버의 지정 상태 집중 검사, `node tests/library-production-assigned.mjs`는 build 후 지정 저장의 production5전투 검사입니다. `npm run test:e2e:library`는 새 원정의 자연 보상 production UI, `npm run test:runs:library`는 실제 Controller 명령 원정입니다. `test:e2e:waterways`는 이제 명시적0.8.1 초기 저장을 불러오는37전투 호환 경로입니다. `SB_LIBRARY_COURSE=1`은 별도 Stage9 목표문법 QA 정책입니다.

**자연 보상42전투 완주와 Stage9 자연 준비·학습 경로는 아직 NOT RUN입니다.** 지정 상태 검사와 구버전 완주를 대체 증거로 사용하지 않습니다. PR은 이 한계를 명시한 Draft이며 공개 배포를 수행하지 않습니다. 아래는 이전 버전의 기록입니다.

## Syntax Atlas 0.8.1 · 문법·카드 정보 정돈

기존8지역/37전투와 수치를 유지하며 관계절 오인정 교정, help 동사·불가산명사 겸용, 손패 상세·희귀도·연마 표시, 고정 문법 안내와 보스 설명을 정돈했습니다. 새 시작/상점에서help를 제외하고 고급 전투 보상에서 획득합니다. 기존 보유 카드와 저장은 보존합니다.

[변경 내역](docs/PATCH_NOTES_0.8.1_KO.md) · [이번 실제 검증](docs/TEST_REPORT_0.8.1.md) · [48개 인수 조건](docs/ACCEPTANCE_0.8.1.md) · [문법·DB 감사](docs/GRAMMAR_REVIEW_0.8.1.md). 개발 서버를 띄운 뒤 추가 집중 검사는 `node tests/grammar-polish-browser.mjs`입니다. `test:e2e:waterways`는 현재0.8.1 새 원정의 production UI를 사용하며 `SB_WATERWAYS_COURSE=1`로 Stage8 목표 문법도 별도 검사합니다. 아래는 이전 버전 기록입니다.

## 0.8.0 고대의 수로도시

새 원정은 37전투 / STAGE8_END입니다. 관계절과 실제 의문문 판정, who/which/받지 않기, 네 번째 상점, 8-3 where/when 빙정, 청동 수문장의 같은 문장 주격+목적격 인장을 추가했습니다. 기존 저장은 자동 확장하지 않습니다. [변경 내역](docs/PATCH_NOTES_0.8_KO.md)과 [실제 검증](docs/TEST_REPORT_0.8.md)을 먼저 확인하세요. 아래 내용은 이전 버전 기록입니다.

## Syntax Atlas 0.7.0 · 잿불 동굴

새 원정은 7지역/32전투입니다. 기존 동사 형태로 분사 수식·수동태·동사별 목적격보어를 조합하고, 전투 한정 검은 먼지와 잠든 잿불룡의 검댕 비늘에 대응합니다. 기존 0.6.1 이하 저장은 원래 정책과 완료 경계를 유지합니다.

[변경 내역](docs/PATCH_NOTES_0.7_KO.md) · [실제 검증과 한계](docs/TEST_REPORT_0.7.md) · [123개 인수 조건](docs/ACCEPTANCE_0.7.md). 추가 명령은 `test:browser:ember`, `test:decks:ember`, `test:runs:ember`, `test:e2e:ember`입니다. `test:e2e`는 현재 production UI에서 버전을 고정한 0.6.1 초기 저장을 불러오는 호환 경로입니다. 새 0.7 원정은 `test:e2e:ember`에서 UI로 시작합니다.

아래는 이전 버전 기록입니다.

## Syntax Atlas 0.6.1

현재 개발 변경은 운영 7종/+1 연마·재사용, 연결어 선택, 보스 빙정 탐색, 구조 기반 문법 회복과 지역 UI 정돈입니다. 기존 27전투·HP·기본 자원과 구버전 저장은 보존합니다. [변경 내역](docs/PATCH_NOTES_0.6.1_KO.md), [실제 검증](docs/TEST_REPORT_0.6.1.md), [최신 인계](docs/PROJECT_HANDOFF.md)를 먼저 읽으세요. 아래는 이전 버전 당시 문서입니다.
## Syntax Atlas 0.6.0 · 거울의 설원

새 0.6 원정은 총 27전투입니다. 비교급·최상급·as ~ as·too/enough, 전투 한정 빙정 WORD, 설원 입구의 세 번째 상점과 빙결핵 5개 보스를 추가합니다. 0.5.1 이하 원정은 원래 카드·HP·룬·RNG·완료 경계를 유지합니다.

[변경 내역](docs/PATCH_NOTES_0.6_KO.md) · [실제 검증과 한계](docs/TEST_REPORT_0.6.md) · [173개 인수 조건](docs/ACCEPTANCE_0.6.md). 새 문법은 해금 전에도 정답이며 비교 콤보는 해당 원정의 Stage 5 완료 후 열립니다. 일반 비교 단어의 정규 보상은 Stage 6 완료로 해금됩니다.

빙정은 손패에서 조합·교환·보급·탐색할 수 있습니다. 제출하면 깨지고 전투 종료 시 제거됩니다. 보스 결정은 양수 위력의 정상 공격에 실제 사용한 결정 대상 빙정 사본 수만큼 깨집니다. 비교 문장 다섯 종류나 단어 순서를 강제하지 않습니다. 결정이 남으면 HP 1을 보존하며 마지막 결정을 깨는 공격부터 처치할 수 있습니다.

검사: 기존 `npm test`, `npm run validate:data`, `npm run build`, 개발 서버의 `npm run test:browser`, production의 `npm run test:e2e`. 추가 `npm run test:decks:snow`, `npm run test:runs:snow`, `npm run test:browser:snow`. 자동 정책 완주율은 사람 승률이 아니며 지정 상태와 실제 UI 완주는 보고서에서 구분합니다. 내부 저장소 이름·DB·`/grammardealer/`는 그대로입니다. 이 브랜치의 push/PR은 공개 배포가 아닙니다.

아래는 이전 버전 기록입니다.

## Syntax Atlas 0.5.1 · Core Polish

새 콘텐츠 없이 기존 22전투의 핵심 타격·오버킬·튜토리얼 스킵과 교육/형태 UI를 정돈했습니다. 튜토리얼은 처음부터 건너뛸 수 있으며 보상 없이 정상 덱의 일반1-1을 시작합니다. 효과 감소와 OS 동작 줄이기는 서로 다른 설정입니다. 새 원정 후반 HP만 상향하고 구버전 저장은 원래 수치를 유지합니다.

[패치 내역·검토 순서](docs/PATCH_NOTES_0.5.1_KO.md) · [실제 테스트 보고서](docs/TEST_REPORT_0.5.1.md) · [인수 조건](docs/ACCEPTANCE_0.5.1.md). 브라우저 추가 검사는 README의 0.5.1 실행 안내를 따릅니다. 브랜치/PR 전달과 main 병합·공개 배포는 별개입니다. 아래 내용은 과거 릴리스 기록입니다.

## Syntax Atlas 0.5.0

소원의 사막까지 새 원정22전투. 기존 -ing 형태 한 개를 쓰며 제출 후 동명사·분사·진행 역할을 분석합니다. 스핑크스의 봉인 카드는 이번 턴 배치만 금지되고 교환할 수 있습니다. 기존 저장은 원래 버전 범위를 유지합니다. [변경 내역](docs/PATCH_NOTES_0.5_KO.md) · [실제 검증](docs/TEST_REPORT_0.5.md).

추가 QA: npm run test:decks:desert / npm run test:runs:desert. 기존 필수 test/data/build/browser/e2e 명령은 유지합니다. 아래0.4이하 설명은 이전 릴리스 기록입니다.

# Syntax Atlas 0.4.0 · 이음의 하늘섬

새 원정은 초원·항구·협곡·하늘섬의 총17전투입니다. 접속사·절 판정, 손패에서 사용하는 보급/탐색, 두 번째 상점을 추가했습니다. 기존0.3 저장은 원래12전투 범위를 유지합니다. 새28장 덱은 have 한 장을 고정하고 be/have/you/I를 고급으로 표시합니다.

[패치 내역](docs/PATCH_NOTES_0.4_KO.md) · [실제 검증](docs/TEST_REPORT_0.4.md) · [교육 검토](docs/EDUCATION_REVIEW_0.4.md) · [운영 카드 검토](docs/OPERATION_CARD_REVIEW_0.4.md)

개발: `npm ci`, `npm run dev`. 필수 검사: `npm test`, `npm run validate:data`, `npm run build`; 개발 서버 127.0.0.1:5173에서 `npm run test:browser`; 빌드 뒤 `npm run test:e2e`는 독립 production 서버의 `/grammardealer/`에서 실행합니다. `npm run test:decks:sky`는 새10,000개 시작덱, `npm run test:runs:sky`는 유한 QA 정책80원정입니다. Windows는 `npm.cmd`를 사용할 수 있습니다. Playwright1.51.1 Chromium이 필요합니다.

내부 패키지명·저장소·IndexedDB·공개 경로는 유지합니다. 브랜치/PR 검증과 main 병합·공개 배포는 별도입니다. 아래는 과거 버전 설명입니다.

# 0.3.0 · 시간의 협곡

새 원정에서 초원·항구·시간의 협곡의 총 12전투를 플레이합니다. 과거/진행/완료/will 미래, 순차 3부위 골렘, 장문 운석 룬을 추가했습니다. 시작 28장과 초원·항구 HP/첫 상점은 유지합니다. 기존 저장은 당시 제공 범위와 수치를 유지합니다.

변경: [패치 내역](docs/PATCH_NOTES_0.3_KO.md), 검증: [0.3 테스트 보고서](docs/TEST_REPORT_0.3.md). 개발 서버가 필요한 npm run test:browser에 협곡 검사를 포함하고 npm run test:runs:time은 80개 시간 공략 명령 원정을 실행합니다. 아래는 이전 버전 설명입니다.

## 0.2.2 변경

새 원정은 문장 미완성도 카드·턴을 소모하여 피해 0으로 제출합니다. 문법과 콤보 해금은 분리하며, 사전은 단어 설명을, 도감은 번역 없는 영어·문법·실제 위력 기록을 제공합니다. 구버전 원정은 원래 규칙을 유지합니다. [패치 노트](docs/PATCH_NOTES_0.2.2_KO.md) · [동사 검토](docs/VERB_FRAME_AUDIT_0.2.2.md) · [교육 문구 검토](docs/EDUCATION_REVIEW_0.2.2.md) · [실제 검증](docs/TEST_REPORT_0.2.2.md).

> 0.2.1 개발본: 고정 Stage 1-1 실습과 새 초원 HP 77/132/242를 적용합니다. 최신 변경·실제 검증은 [패치 노트](docs/PATCH_NOTES_0.2.1_KO.md)와 [검증 보고서](docs/TEST_REPORT_0.2.1.md)를 확인하세요. 아래 0.2 설명 중 변경된 부분은 이 후속 문서를 우선합니다. 공개 배포 여부와 구분합니다.

# 센텐스 발라트로 0.2 — 한국어 안내

현재 실행·플레이·저장·개발 안내는 한국어로 작성된 [README.md](README.md)를 기준으로 합니다. 두 문서에 서로 다른 버전이나 배포 상태가 남지 않도록 이 파일은 안내 목차로 유지합니다.

- [설치와 실행](README.md#실행): Node 24 권장, 기존 lockfile의 `npm ci`, Windows의 `npm.cmd`.
- [플레이 순서](README.md#플레이-순서): 시작의 초원 3전투 → 항구 예고·입장 준비 → 첫 상점 → 전달의 항구 4전투.
- [문법·상점·저장](README.md#문법상점저장): 현재형 4형식, to/for의 3형식 구분, 토파즈, 수동 3슬롯, 구버전 원정 보존.
- [0.2 변경 안내](docs/PATCH_NOTES_0.2_KO.md): 새 기능과 유지한 조작·자원·채점·배치.
- [0.2 실제 검증](docs/TEST_REPORT_0.2.md): 실행 명령·PASS/FAIL/NOT RUN·합성과 실제 UI 플레이 구분.
- [Codex 프로젝트 인계](docs/PROJECT_HANDOFF.md): 최신 main 기반 개발, 코드 책임, 저장 호환성과 후속 경계.

저장소와 공개 주소는 각각 [YEOMT/grammardealer](https://github.com/YEOMT/grammardealer), [현재 공개 게임](https://yeomt.github.io/grammardealer/)입니다. 이 문서의 0.2 개발 소스가 공개 사이트에 배포되었다는 뜻은 아닙니다.
