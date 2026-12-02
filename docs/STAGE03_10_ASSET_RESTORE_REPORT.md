# Stage 3–10 원본 배경·BGM 복구

2026-12-02. 기준 main `ec09f76372e9d64f25983a1631c6f6c3f64c8655`(PR #44 병합본). 브랜치 `codex/restore-stage03-10-scene-assets`. 시작 작업 트리는 깨끗했고, 이전 AWS 작업 stash는 그대로 보존했다.

## 복구한 파일과 변경 범위

사용자가 제공한 `SyntaxAtlas_Assets.zip`과 같은 이름의 압축 해제 폴더를 모두 검사했다. 다음 **24개, 76,363,586 bytes**는 ZIP·폴더·복사본의 SHA-256이 모두 일치한다. 리사이즈·재인코딩·대체 제작 없이 원본 그대로 복사했다. 요청 범위에서 찾지 못한 파일은 없다.

| 지역 | 저장 위치 | 복구 원본 |
| --- | --- | --- |
| 3 시간의 협곡 | `public/assets/stages/stage-03/` | `entry.png`, `combat.png`, `bgm.mp3` |
| 4 이음의 하늘섬 | `public/assets/stages/stage-04/` | 동일 3종 |
| 5 소원의 사막 | `public/assets/stages/stage-05/` | 동일 3종 |
| 6 거울의 설원 | `public/assets/stages/stage-06/` | 동일 3종 |
| 7 잿불 동굴 | `public/assets/stages/stage-07/` | 동일 3종 |
| 8 고대의 수로도시 | `public/assets/stages/stage-08/` | 동일 3종 |
| 9 몽환의 대서고 | `public/assets/stages/stage-09/` | 동일 3종 |
| 10 별의 회랑 | `public/assets/stages/stage-10/` | 동일 3종 |

production JS 변경은 `src/services/sceneAssets.js`에 8개 지역 매핑을 추가한 것뿐이다. 기존 `musicManifest` 파생, BASE_URL helper, `resolvePresentationRegion`, 파노라마·전투·상점 렌더러를 그대로 사용한다. 보스 뒤 6개 상점의 **장소와 음악은 떠나는 지역**, 상품 대상은 다음 지역인 기존 정책을 유지한다.

기존 115개 에셋은 전후 해시가 전부 같으며 Stage 11 `entry.png`, `48_combat.png`/`49_combat.png`/`50_combat.png`, 모든 몬스터도 포함한다. Stage 11 BGM·엔딩 이미지/BGM은 원래의 추후 제공 상태이며 임의로 넣지 않았다. 게임·문법·수치·카드·UI/CSS·저장·랭킹·오디오 엔진·패키지 버전·lockfile은 변경하지 않았다.

## 실제 검사

| 검사 | 결과 | 근거/범위 |
| --- | --- | --- |
| 원본 ZIP ↔ 폴더 ↔ public | PASS | 24/24 SHA-256 일치. 기대 해시는 `tests/fixtures/stage-scene-assets.json` |
| 기존 에셋 보존 | PASS | 115/115 해시 불변 |
| `npm.cmd test` | PASS, exit 0 | 2,073 tests, fail/skip 0 |
| `node --test tests/scene-audio.test.js tests/polish0121-audio.test.js` | PASS, exit 0 | 원본·매핑·0.8 gain·재생 유지·무음/취소 등 6개 |
| `node tests/all-scene-assets-browser.mjs` | PASS, exit 0 | Chromium, 등록 파일 139개 HTTP 성공, PNG 실제 디코딩, 복구 파일 해시 재대조 |
| 로비와 Stage 1–10 BGM | PASS | 실제 MP3 디코딩, running audio clock, 반복 source, 양수 PCM, 0.8 bus |
| Stage 1–10 입장→준비→전투→공격 | PASS | 지정 상태 10개. 실제 Controller/문법/점수/연출 공격 각1회. 동일 BGM source/시작 시각 유지, 재생 위치 증가 |
| 지역 이동 | PASS | 실제 AudioContext에서 fade-out→source 종료→최소1초 BGM 무음→fade-in, 중복 source 없음 |
| 기존 6개 상점 | PASS | 지정 상점 상태. 배경·BGM이 이전 지역, 상품 대상은 다음 지역. 신규 방문을 게임에 추가하지 않음 |
| 최종 지역 | PASS | 입장 배경과 48/49/50 각각 준비·전투 배경, 기존 무음 유지 |
| 로컬 `npm.cmd run build` | PASS, exit 0 | 사용자 공간 확보 후 정상 기본 production 빌드. 204 modules, 기존 500kB 청크 경고 유지 |
| production `/grammardealer/` | PASS, exit 0 | 실제 빌드 번들의 로비→입장, 전체 등록 139개 파일 HTTP/해시 일치 |
| 기존 GitHub CI | PASS | 코드 커밋 `115465f`의 `npm ci`, `npm test`, `npm run validate:data`, `npm run build` 전부 성공. [실행 기록](https://github.com/YEOMT/grammardealer/actions/runs/46872086883). Pages artifact/deploy는 skipped |
| 실기기/실제 스피커 청취·자연50전투·공개 사이트 | NOT RUN | 지정 상태/자동화 재생을 사람의 청취나 자연 완주로 해석하지 않음 |

원본 실행 증거는 `.local-validation/scene-restore/`에 보존했다. `unit/result.json`, `unit/command.log`, `build/result.json`, `build/command.log`, `production.json`, `preservation.json`, `originals.json`, 최종 `browser-complete/report.json`. 대표 캡처는 `browser-complete/stage03-preparation.png`, `stage06-combat.png`, `stage10-combat.png`이며 모두 직접 열어 확인했다. 로컬 증거/개인 절대 경로는 commit하지 않는다.

초기 C: 여유 약96MB로 빌드를 보류했으나 사용자가 공간을 확보한 뒤 완료했다. 재생성 가능한 기존 `dist` 외에 사용자 파일/ZIP/이전 증거를 삭제하지 않았다. 빌드의 실제 종료 코드는0이며, 검사 래퍼가 성공 로그의 체크 기호를 CP949 콘솔로 출력하다 종료1이 된 별도 표시 오류가 있었다. 저장된 원본 로그와 subprocess 종료 코드를 확인했고 빌드를 불필요하게 반복하지 않았다.

검사 준비 중 초기 브라우저 대기 및 fetch 실패, 불완전한 상점 fixture, Stage 10 시작 후 테스트 카드 추가로 인한 `Corridor frost: changed supply` 실패를 별도 폴더에 보존했다. 지정 덱을 전투 시작 전에 준비하고 필수 상점 필드를 갖춘 뒤 최종 검사를 통과했다. 상태 보존 assertion을 없애거나 게임 코드를 바꾸지 않았다. 이전 공격 결과가 다음 지역의 결과로 재사용되지 않도록 검사 상태도 매번 초기화한다.

기존 테스트 기대값 변경은 115→139 파일과 Stage 3 등록에 한정한다. 미등록 음악 fallback 검사는 여전히 BGM이 없는 `stage.final`로 옮겨 유지했다. 전체 단위 검사의 원래 timing/reward 증거는 실행 후 복원하고 이번 결과는 별도 보관했다.

[PR #45](https://github.com/YEOMT/grammardealer/pull/45)로 인계한다. main 병합·Pages 설정 변경·공개 배포는 수행하지 않는다.
