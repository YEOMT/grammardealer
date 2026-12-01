# 몬스터 원본 매핑 — 2026-12-01

입력은 제공된 `SyntaxAtlas_Assets.zip`이다. Stage 3–11의 43전투에 원본 PNG 89개를 연결했다. Stage 1·2의 14개 PNG와 로비/기존 배경/BGM은 변경하지 않았다. 이후 사용자 추가 지시로 최종 지역 배경 4개를 추가했다(아래 후속 절). 파일명·대소문자·PNG 바이트를 보존했으며 [SHA-256 원본 목록](monster-assets-manifest.json)을 검사한다.

## 실제 파일 확인과 예외

- 23번 원본은 긴 꼬리의 흰 족제비이며 기존 표시명 **얼음 족제비**를 유지했다. 눈토끼로 임의 변경하지 않았다. 24 펭귄 형제·26 콜라곰은 기존 별칭을 유지하고 34를 청동 투구 원숭이로 표시한다. 내부 ID/HP/기믹은 그대로다.
- 10·11 기본 파일의 실제 이름은 `10__idle.png`, `11__idle.png`로 밑줄이 두 개다. 파일을 재명명하지 않았다.
- Stage 10의 `48_hit.png`는 실제로 47 운명의 직조자와 동일 캐릭터다. 해당 원본을 47 피격에 명시적으로 연결했다. Stage 11의 별도 `48_hit.png`와 혼동하지 않는다.
- 시간 골렘은 `12_3/2/1/0_idle.png`와 공용 이름 `12_hit.png`만 제공되었다. 3코어 피격에 후자를 연결하고 2·1코어에서는 해당 상태 idle을 유지한다. 없는 상태별 hit를 생성하거나 3코어 모습으로 되돌리지 않는다. 0코어 그림은 마지막 피격 뒤 기존 사라짐 안에서만 사용한다.
- 19·24·27·33·46은 idle/hit의 원본 캔버스 크기가 서로 다르다. 한 쌍/골렘 전체의 바닥 중앙 기준 가상 캔버스와 공통 scale을 사용한다. 이미지 자체의 crop/retouch/upscale은 수행하지 않는다. 원본의 가장자리 아티팩트는 원본 그대로다.

경로 접두사는 `public/assets/stages/`이다. 아래 경로는 이 접두사에 상대적이다.

| 전투 | 기존 적 ID | 표시명 | idle | hit | 추가 상태 |
|---:|---|---|---|---|---|
| 8 | `enemy.stage3.01` | 고대의 거북이 | `stage-03/monsters/08_idle.png` | `stage-03/monsters/08_hit.png` | — |
| 9 | `enemy.stage3.02` | 질주 중인 토끼 | `stage-03/monsters/09_idle.png` | `stage-03/monsters/09_hit.png` | — |
| 10 | `enemy.stage3.03` | 사냥을 완료한 늑대 | `stage-03/monsters/10__idle.png` | `stage-03/monsters/10_hit.png` | — |
| 11 | `enemy.stage3.04` | 미래를 보는 독수리 | `stage-03/monsters/11__idle.png` | `stage-03/monsters/11_hit.png` | — |
| 12 | `boss.stage3` | 시간의 골렘 | `stage-03/monsters/12_3_idle.png` | `stage-03/monsters/12_hit.png` | stage-03/monsters/12_0_idle.png / stage-03/monsters/12_1_idle.png / stage-03/monsters/12_2_idle.png |
| 13 | `enemy.stage4.01` | 구름양 | `stage-04/monsters/13_idle.png` | `stage-04/monsters/13_hit.png` | — |
| 14 | `enemy.stage4.02` | 갈래바람 정령 | `stage-04/monsters/14_idle.png` | `stage-04/monsters/14_hit.png` | — |
| 15 | `enemy.stage4.03` | 매듭뱀 | `stage-04/monsters/15_idle.png` | `stage-04/monsters/15_hit.png` | — |
| 16 | `enemy.stage4.04` | 메아리 하피 | `stage-04/monsters/16_idle.png` | `stage-04/monsters/16_hit.png` | — |
| 17 | `boss.stage4` | 하늘길의 문지기 | `stage-04/monsters/17_idle.png` | `stage-04/monsters/17_hit.png` | — |
| 18 | `enemy.stage5.01` | 황금 낙타 | `stage-05/monsters/18_idle.png` | `stage-05/monsters/18_hit.png` | — |
| 19 | `enemy.stage5.02` | 금빛 전갈 | `stage-05/monsters/19_idle.png` | `stage-05/monsters/19_hit.png` | — |
| 20 | `enemy.stage5.03` | 별꽃 선인장 | `stage-05/monsters/20_idle.png` | `stage-05/monsters/20_hit.png` | — |
| 21 | `enemy.stage5.04` | 신기루 여우 | `stage-05/monsters/21_idle.png` | `stage-05/monsters/21_hit.png` | — |
| 22 | `boss.stage5` | 소원의 황금 석상 | `stage-05/monsters/22_idle.png` | `stage-05/monsters/22_hit.png` | — |
| 23 | `enemy.stage6.01` | 얼음 족제비 | `stage-06/monsters/23_idle.png` | `stage-06/monsters/23_hit.png` | — |
| 24 | `enemy.stage6.02` | 펭귄 형제 | `stage-06/monsters/24_idle.png` | `stage-06/monsters/24_hit.png` | — |
| 25 | `enemy.stage6.03` | 눈꽃 정령 | `stage-06/monsters/25_idle.png` | `stage-06/monsters/25_hit.png` | — |
| 26 | `enemy.stage6.04` | 콜라곰 | `stage-06/monsters/26_idle.png` | `stage-06/monsters/26_hit.png` | — |
| 27 | `boss.stage6` | 거울뿔 사슴 | `stage-06/monsters/27_idle.png` | `stage-06/monsters/27_hit.png` | — |
| 28 | `enemy.stage7.01` | 불씨 도롱뇽 | `stage-07/monsters/28_idle.png` | `stage-07/monsters/28_hit.png` | — |
| 29 | `enemy.stage7.02` | 현무암 거북 | `stage-07/monsters/29_idle.png` | `stage-07/monsters/29_hit.png` | — |
| 30 | `enemy.stage7.03` | 흑요석 박쥐 | `stage-07/monsters/30_idle.png` | `stage-07/monsters/30_hit.png` | — |
| 31 | `enemy.stage7.04` | 용암 대장장이 | `stage-07/monsters/31_idle.png` | `stage-07/monsters/31_hit.png` | — |
| 32 | `boss.stage7` | 잠든 잿불룡 | `stage-07/monsters/32_idle.png` | `stage-07/monsters/32_hit.png` | — |
| 33 | `enemy.stage8.01` | 청동 항아리 | `stage-08/monsters/33_idle.png` | `stage-08/monsters/33_hit.png` | — |
| 34 | `enemy.stage8.02` | 청동 투구 원숭이 | `stage-08/monsters/34_idle.png` | `stage-08/monsters/34_hit.png` | — |
| 35 | `enemy.stage8.03` | 물시계 자동인형 | `stage-08/monsters/35_idle.png` | `stage-08/monsters/35_hit.png` | — |
| 36 | `enemy.stage8.04` | 안개 수호령 | `stage-08/monsters/36_idle.png` | `stage-08/monsters/36_hit.png` | — |
| 37 | `boss.stage8` | 고대 수호대장 | `stage-08/monsters/37_idle.png` | `stage-08/monsters/37_hit.png` | — |
| 38 | `enemy.stage9.01` | 잉크 나비 | `stage-09/monsters/38_idle.png` | `stage-09/monsters/38_hit.png` | — |
| 39 | `enemy.stage9.02` | 올빼미 사서 | `stage-09/monsters/39_idle.png` | `stage-09/monsters/39_hit.png` | — |
| 40 | `enemy.stage9.03` | 호기심 많은 요정 | `stage-09/monsters/40_idle.png` | `stage-09/monsters/40_hit.png` | — |
| 41 | `enemy.stage9.04` | 속이 빈 인형 | `stage-09/monsters/41_idle.png` | `stage-09/monsters/41_hit.png` | — |
| 42 | `boss.stage9` | 꿈의 도서관장 | `stage-09/monsters/42_idle.png` | `stage-09/monsters/42_hit.png` | — |
| 43 | `enemy.stage10.01` | 춤추는 광대 | `stage-10/monsters/43_idle.png` | `stage-10/monsters/43_hit.png` | — |
| 44 | `enemy.stage10.02` | 추방당한 왕자 | `stage-10/monsters/44_idle.png` | `stage-10/monsters/44_hit.png` | — |
| 45 | `enemy.stage10.03` | 망상의 순례자 | `stage-10/monsters/45_idle.png` | `stage-10/monsters/45_hit.png` | — |
| 46 | `enemy.stage10.04` | 후회의 기사 | `stage-10/monsters/46_idle.png` | `stage-10/monsters/46_hit.png` | — |
| 47 | `boss.stage10` | 운명의 직조자 | `stage-10/monsters/47_idle.png` | `stage-10/monsters/48_hit.png` | — |
| 48 | `boss.final.surface` | 서피스 스트럭처 | `stage-11/monsters/48_idle.png` | `stage-11/monsters/48_hit.png` | — |
| 49 | `boss.final.deep` | 딥 스트럭처 | `stage-11/monsters/49_idle.png` | `stage-11/monsters/49_hit.png` | — |
| 50 | `boss.final.universal` | 유니버셜 그래머 | `stage-11/monsters/50_idle.png` | `stage-11/monsters/50_hit.png` | — |

## 표시 경계

`monsterAssetFor`는 골렘의 확정된 `phases[].broken`만 읽는다. 총 HP 비율·문장 문자열·임의 단계 추정을 사용하지 않는다. 현재 상태의 hit 후 `bossStateAfter`의 idle로 전환하며, 취소/완료/재접속은 마지막 확정 상태로 맞춘다. 오래된 image callback과 타이머는 view 수명/epoch로 무효화한다.

현재 몬스터의 이미지와 골렘 상태만 준비한다. 미등록 뒤 지역의 배경/BGM은 이번 몬스터 요청에 포함되지 않으므로 추가하지 않았다. 화면 배치·저장 구조·전투 규칙을 수정하지 않았다. 전투/준비/실패 결과의 기존 표시명 함수를 유지하고, 공격 기록에 없는 적 이름 필드를 새로 저장하지 않았다.


## 실제 집중 검증

- `node --test tests/monster-roster.test.js tests/panorama-preview.test.js tests/scene-audio.test.js`: **PASS, 10개, 종료 0**. 50개 ID 매핑, 공통 캔버스·원본 크기, 89개 원본 SHA-256, 골렘 확정 상태, 표시명, 준비 기하 및 기존 음악 계약을 확인했다.
- `node tests/monster-roster-browser.mjs`: **PASS, A/B/C 3묶음, 종료 0**. Chromium의 PC 1280×720, 태블릿 1024×768, 모바일 844×390 지정 상태다. 정상/피격 공통 경계와 패널 비충돌, 실제 parser/score/presentation으로 골렘 3→2→1→0, 직렬화한 상태의 표시 복원, 누락 hit/idle fallback, 이전 view 타이머와 늦은 이미지 callback 무효화를 확인했다.
- 골렘은 실제 정의 카드의 `I was a clearly big student` / `I am a clearly big student` / `I will be a clearly big student`를 사용했다. 지정 연마 +3 / 룬 없음의 최종 위력 443/298/503에서 기존 부위 HP 260씩 감소했고 마지막 공격에 사라졌다. 자연 원정의 획득·승률 증거가 아니다.
- 최종 로컬 증거: `.local-validation/monster-assets/final-verified/report.json`, `pc-golem-three-cores.png`, `mobile-surface.png`. 두 캡처를 실제로 열어 확인했다. 원본 실행 로그/캡처는 Git에 누적하지 않는다.
- 첫 시도에서 미등록 예문 어휘 `very`로 테스트 재료가 거절되어 실제 등록 어휘 `clearly`로 교체했다. 또 병렬 개발 서버의 HMR 재로드 및 로컬 서버 실행 권한 차이로 테스트가 중단되었다. 이 실행들은 성공으로 재분류하지 않았다. 최종 실행은 감시 없는 전용 개발 서버에서 같은 assertion으로 완료했다.
- **NOT RUN:** 실물 iOS/Android, 전체 자연 원정, 모든 원본의 전 기기 시각 비교. 미제공 골렘 2·1코어 hit와 이후 지역 배경/BGM은 생성하지 않았다.

기존 `scene-audio`의 7개 몬스터/22개 URL 기대는 이번 실제 공급에 맞춰 50개 몬스터/111개 고유 참조 파일로 확장했다. 검사 조건 삭제나 실패 무시는 없다. 전체 `npm test`/빌드는 통합 보고서에서 별도로 기록한다.


## 후속 사용자 지시 — 최종 지역 배경 4개

원본 ZIP의 `stage-11/entry.png`(1672×941), `48_combat.png`·`49_combat.png`·`50_combat.png`(각 2172×724)를 같은 이름으로 `public/assets/stages/stage-11/`에 추가했다. [원본 SHA-256](final-scene-assets-manifest.json)과 바이트가 일치한다. 원본 4개를 열어 확인했으며 수정/재생성/리터칭하지 않았다.

- 기존 **47 보상 → 마지막 준비 상점 → 최종 지역 입장 → 파노라마 준비 → 48** 흐름은 그대로다. 입장 화면은 실제 `entry.png`, 각 준비/전투는 해당 보스 ID의 48/49/50 배경을 사용한다.
- 동일 전투 카드 편집 시 배경 DOM은 유지한다. 48→49→50처럼 전투 ID가 바뀌면 기존 view를 정리하고 새 배경을 표시한다. 전체 화면 배치나 전투 높이를 변경하지 않았다.
- 48/49/50 BGM과 엔딩 이미지/BGM은 후속 제공 예정이므로 미추가. 최종 지역 음악 매핑은 없으며 기존 미등록 음악 정책을 유지한다.
- `node --test tests/monster-roster.test.js tests/scene-audio.test.js tests/text-shop-flow.test.js`: **18 PASS / 종료 0**. 고유 참조 파일 기대는 실제 추가분을 반영해 111→115로 확장했다.
- `node tests/monster-roster-browser.mjs --section=D`: **PASS / 종료 0**. 합법 지정 보상 경계에서 실제 상점/입장 명령, 입장·준비 버튼을 연결했고 준비 조회의 상태/RNG 무변경, 48 배경의 retained DOM, 49/50 교체를 확인했다. 자연 원정이나 보스 승률 검증이 아니다.
- 실제로 연 캡처: `.local-validation/monster-assets/final-backgrounds/pc-final-entry.png`, `pc-final-universal-background.png`. 같은 폴더의 `report.json`에 실행 근거를 보존했다. 실기기 추가 검사는 **NOT RUN**.
