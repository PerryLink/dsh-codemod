# dsh-codemod

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 플러그인 작성자를 위한 업그레이드 스킬 및 무의존 심(seam) 스캐너 — 단일 인덱스로 `0.1.x`에서 `0.2.x`까지의 세 가지 닫힌 마이그레이션 회랑을 라우팅합니다.**

> 툴체인 통합 안내: 이 CLI는 통합 개발 도구 `dsh-dev`(`npx dsh-dev codemod` 권장)에 통합되어 있으며, 본 패키지는 호환 진입점으로 유지됩니다.

![dsh-codemod pnpm test 실제 터미널 출력 스크린샷](docs/assets/dsh-codemod-hero-en-dark.png)

*실제 스크린샷: `pnpm test`로 `dsh-codemod` 마이그레이션 회랑 스캐너와 스킬 카드가 통과하는 터미널 출력.*

### 설치 후 첫 시도

> `npx dsh-codemod --repo ../my-plugin`을 실행해 대상 플러그인 저장소의 `0.1.x → 0.2.x` 마이그레이션 회랑을 스캔하거나, `plugin-upgrade` 스킬을 호출해 심 목록을 항목별로 수정하세요.

## 소개

`dsh-codemod`(구 `dsh-plugin-upgrade`)는 번들형 Agent Skill(`plugin-upgrade`)과 무의존 CLI 스캐너(`dsh-codemod` / `dsh-plugin-upgrade-scan`)를 함께 제공합니다. 대상 플러그인이 선언한 DSH peer 버전 범위를 자동 판별해 세 개의 닫힌 마이그레이션 회랑—`legAB`(`0.1.3-alpha.1` → `0.1.5-rc.1`, 20개 심), `legC`(`0.1.5-rc.2` → `0.1.6-alpha.2`, 5개 심), `legD`(`0.1.6-alpha.2` / `0.1.7` → `0.2.x`, 5개 스캔 심 및 권장 항목)—로 라우팅합니다.

## 빠른 시작

1. `dsh-codemod`를 DSH 프로필에 스킬 패키지로 설치합니다(또는 `npx`로 직접 실행):

```sh
dsh plugin --profile web add dsh-codemod
```

2. 마운트 상태 확인:

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-plugin-upgrade' -Context 0,3
```

3. 업그레이드 대상 플러그인 저장소 스캔:

```sh
npx dsh-codemod --repo ../my-plugin
```

## 핵심 기능

- **자동 라우팅 회랑 인덱스(`lib/route.mjs`)**: 대상 저장소의 `engines.dsh`와 `@deepseek-ai/dsh*` peer 범위를 읽어 회랑을 자동 선택(`--span legAB|legC|legD` 수동 지정 가능)하며 서로 다른 버전의 체크리스트를 섞지 않습니다.
- **조용한 파괴적 변경 탐지**: `typecheck`나 단위 테스트에서 놓치기 쉬운 오래된 타입 라인(`M1`), V3 `assistant/message.stream` 누락(`S3`), 제거된 bare `conversation` 슬롯(`C1`), 직렬 `agent/created` 리스너 블로킹(`E1`), 비동기 `apply()` 등록 타이밍 오류(`E2`)를 정확히 찾아냅니다.
- **스킬 + 무의존 CLI 이중 형태**: `plugin-upgrade` 스킬은 필요 시에만 로드되어 시스템 프롬프트를 부풀리지 않으며, CLI는 `error` 등급 심이 1건이라도 발견되면 종료 코드 `1`로 실패해 CI에 바로 연결할 수 있습니다.

## 동작 원리

![dsh-codemod 워크플로 다이어그램](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod`는 먼저 대상 저장소의 `package.json`과 `tsconfig*.json`을 분석해 닫힌 회랑을 고정한 뒤 해당 회랑의 심 카탈로그로 소스를 스캔하여 정확한 `file:line` 위치, 수정 카드, 롤백 경로를 출력합니다.

## 명령어, 도구 및 UI

| 진입점 | 유형 | 설명 |
| :--- | :--- | :--- |
| `plugin-upgrade` | Agent 스킬 | 온디맨드 회랑 라우팅 테이블, 하드 규칙 및 수정 검증 루프 |
| `dsh-codemod` | CLI 명령 | 무의존 심 스캐너(`--repo`, `--span`, `--json`, `--seams`, `--quiet` 지원) |
| `dsh-plugin-upgrade-scan` | 호환 별칭 | 동일 스캐너 진입점을 가리키는 레거시 명령 별칭 |

## 구성

전체 프로필 패치 구성과 CLI 인수는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

| 설정 키 | 기본값 | 설명 |
| :--- | :--- | :--- |
| `enabled` | `true` | 내장 `plugin-upgrade` 스킬 등록 여부 |
| `skillName` | `plugin-upgrade` | `skillsRoot` 아래 등록할 스킬 디렉터리 및 표시 이름 |
| `skillsRoot` | `./skills` | `<skillName>/SKILL.md`를 보관하는 루트 디렉터리(사용자 정의 카드 지정 가능) |
| `userInvocable` | `true` | 사용자가 이름으로 직접 스킬을 호출할 수 있는지 여부 |

## 보안 경계, 권한 및 알려진 제한

- **읽기 전용 파일 시스템 스캔**: `filesystem:read` 권한만 선언하며 대상 저장소 코드를 자동 수정하거나 외부 네트워크 요청을 보내지 않습니다.
- **닫힌 회랑 경계**: 내장 오프라인 스캐너는 `legAB`, `legC`, `legD`(`0.1.3` → `0.2.x`, `D1`–`D5` 포함)를 다룹니다. `0.3.x` / `0.4.0-rc.x`에서 **`0.4.1-alpha.1`**(PTC 기본 모드, `presets/cordis.patch.yml` 제거, `Node ^24.22.3 || >=26.13.1`)로 업그레이드할 때는 `dsh-primer`, `dsh-clinic`, `dshdev`와 함께 검증하세요.
- **비공식 도구**: 커뮤니티 규범 도구 제품군이며, 스킬 이름 충돌을 피하기 위해 퇴역 패키지 `dsh-plugin-upgrade`와 동일 프로필에 동시 마운트하지 마세요.

## 호환성

DSH `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` 및 fiber disposed 가드 정렬) · Node `^24.22.3 || >=26.13.1` · 런타임 의존성 없음

## 확장 및 고급 설정

- CI에서 `npx dsh-codemod --repo . --json scan-report.json --quiet`으로 기계 판독 보고서를 생성할 수 있습니다.
- 프로필 패치에서 `skillsRoot`를 사용자 지정해 팀 내부 마이그레이션 카드를 로드할 수 있습니다.

## FAQ

- **CLI 종료 코드는 무엇을 뜻하나요?** `0`은 `error` 심 없음, `1`은 `error` 심 1건 이상 발견, `2`는 인수 오류 또는 스캔 예외를 의미합니다.
- **로컬 DSH 호스트 자체를 업그레이드하나요?** 아니요, *플러그인 소스 코드* 마이그레이션 전용입니다.
- **구 패키지 `dsh-plugin-upgrade`와 공존할 수 있나요?** 아니요, 둘 다 `plugin-upgrade` 스킬을 등록하므로 구 패키지를 제거하고 `dsh-codemod`만 사용하세요.

## 생태계 및 상호운용성

`dsh-codemod`는 PerryLink DSH 플러그인 제품군에 속하며 `dsh-clinic`, `dsh-test-drive`와 함께 업그레이드 및 스모크 검증을 완결합니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

라이선스: [Apache-2.0](LICENSE).
