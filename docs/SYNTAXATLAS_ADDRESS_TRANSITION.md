# v0.18.4 현재 확인 상태 (2026-12-05)

GitHub API의 실제 이름은 `YEOMT/SyntaxAtlas`, homepage는 `https://yeomt.github.io/SyntaxAtlas/`였다. 해당 경로는 HTTP200, 소문자 `/syntaxatlas/`는 HTTP404를 반환했다. 현재 공개 링크/manifest는 확인된 대소문자로 맞췄으며 저장소 재명명·Pages 설정 변경·공개 배포는 이번 패치에서 하지 않았다. 아래는 v0.18.3 작성 당시 전환 계획으로 보존한다.

# Syntax Atlas 공식 주소 전환

v0.18.3의 소스는 `https://yeomt.github.io/syntaxatlas/`와 패키지명 `syntax-atlas`를 준비한다. 기존 저장소를 새 저장소로 복제하지 않는다. **이 문서는 실제 이름 변경·배포 완료 기록이 아니다.**

## 검토 전 상태

- 기준 main: `13ad8f72f3a399a9baf36c2bdd7e0a343a76c0fd` (v0.18.2).
- 현재 저장소: `YEOMT/grammardealer` → 승인 후 `YEOMT/syntaxatlas`.
- 기존 workflow `.github/workflows/deploy-pages.yml`과 Pages/환경 설정은 이번 PR에서 변경하지 않는다.
- 사전 조회에서 현재 사용자 admin 권한을 확인했다. `YEOMT/syntaxatlas`는 404였으며, 실제 변경 직전에 이름 사용 가능 여부를 다시 확인해야 한다.

## 승인 후 실행 순서

1. v0.18.3 PR의 구현·새 하위경로 production·저장 호환 결과를 검토하고 main 병합을 승인한다.
2. 변경 직전 main SHA, repository Settings/Pages의 기존 source/workflow 설정을 기록한다. 환경 변수의 값이나 비밀은 보고서에 복사하지 않는다.
3. 기존 저장소의 Settings → General → Repository name을 `syntaxatlas`로 변경한다. 저장소 자체의 이름만 변경해 이력·PR·이슈·브랜치를 보존한다.
4. 개발 checkout의 origin을 `https://github.com/YEOMT/syntaxatlas.git`로 갱신한다. 새 저장소를 생성하거나 기존 이력을 삭제하지 않는다.
5. 기존 Pages workflow로 승인된 main을 배포한다. 워크플로 이름 변경이나 새 서버/서비스워커는 필요하지 않다.
6. 실제 `https://yeomt.github.io/syntaxatlas/`에서 로비·원정 시작·이미지/BGM·manifest·주소 복사를 확인한다. 공개 환경에서는 사용자의 기존 저장을 지우지 않는다.
7. 학교 안내, QR, 공유 링크를 새 주소로 교체한다. 이전 Pages `/grammardealer/`가 자동 리디렉션된다고 보장하지 않는다.

## 저장·인증 경계

공통 공개 주소는 `src/config/publicIdentity.js`가 제공한다. manifest의 `id`, `start_url`, `scope`만 새 경로로 맞추고 orientation은 `any`를 유지한다. Vite 상대 base와 기존 BASE_URL 자산 helper를 유지한다.

`sentence-balatro-v0-1` IndexedDB 이름, localStorage 키, 프로필 ID, 원정/언어/연마 정책, Firebase 프로젝트·익명 UID·Firestore 경로와 Rules는 변경하지 않는다. 같은 브라우저 origin의 경로 이동과 다른 브라우저/설치형 앱 사이의 저장 공유는 구분한다. OS/브라우저가 바뀌면 저장 공유를 보장하지 않는다.

## 복구

이름 변경 또는 공개 로딩에 문제가 있으면 추가 배포를 멈추고 원인과 영향 범위를 확인한다. 보존한 기준 SHA와 기존 Pages 설정을 사용해 필요한 소스 변경을 별도 복구 PR로 준비한다. 기존 저장소 이름으로 되돌리는 작업과 기존 주소로 재배포하는 작업은 각각 확인하며, 사용자 승인 없이 force push·reset·저장 초기화를 수행하지 않는다.

구현/검증 결과는 `MOBILE_UX_FINAL_IDENTITY_0.18.3_REPORT.md`에 기록한다. 실제 rename/공개 배포/새 공식 URL 접속 결과는 승인 후 별도로 추가한다.
