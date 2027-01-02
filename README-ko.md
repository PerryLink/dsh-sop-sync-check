# dsh-sop-sync-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 오프라인 읽기 전용 로컬 플러그인

## 개요

`dsh-sop-sync-check`는 제조업 작업표준서(SOP) 대장과 참조 PFMEA·관리계획서(Control Plan)의 일관성을 점검하는 DeepSeek Harness 오프라인 읽기 전용 플러그인입니다. `sop_sync_check` 도구를 통해 7개 YAML 규칙(`SS-001`–`SS-007`)으로 SOP 번호, 문서 간 버전 동기화, 공정 파라미터 공차, 공정 번호 고유성, 제품 헤더 및 개정일을 검증합니다.

![dsh-sop-sync-check 도구 카드](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **표준 및 감사 경계 안내**: 기본 규칙은 IATF 16949 및 자동차 핵심 도구 매뉴얼(APQP, PFMEA, Control Plan)의 일반 원칙에서 도출되었습니다. 표준 원문을 포함하지 않으므로 모든 규칙의 `excerpt`에 누락 사실을 명시하며 심각도 상한을 `warn`으로 제한합니다. 본 플러그인은 기계적 일관성만 확인하며 공정 파라미터의 적정성이나 PFMEA/관리계획서 충분성은 판단하지 않습니다.

## 빠른 시작

1. 플러그인을 설치합니다.

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. 저장소 루트에서 기본 샘플 스크립트를 실행합니다.

```bash
node samples/quickstart/run.mjs --json
```

3. `samples/quickstart/input/SS-001-unsafe.json`의 예상 결과는 `issueCount: 2`(`warn: 2`), `skippedCount: 1`입니다.

![빠른 시작 실행 결과](docs/assets/quickstart.png)

## 핵심 기능

- **SOP 및 연관 문서 참조 점검(`SS-001`, `SS-002`)**: 각 공정 행에 SOP 번호(`sopNo`)와 PFMEA 또는 관리계획서 참조가 있는지 확인합니다.
- **문서 간 버전 동기화(`SS-003`)**: 참조 버전과 현행 버전을 비교하며, 문서 번호 끝자리 숫자 오인을 방지하기 위해 명시적 접두사(`V`/`VER`/`REV`/`版本`/`版次`)를 요구합니다.
- **공차 쌍 및 공정 번호 고유성(`SS-004`, `SS-005`)**: 공정 파라미터가 있는 행의 공차 기재 여부와 동일 SOP 내 공정 번호 중복을 점검합니다.
- **제품 헤더 및 개정일 검증(`SS-006`, `SS-007`)**: 헤더의 `productNo`/`productName`과 개정일의 파싱 가능성 및 미래 날짜 여부를 확인합니다.

## 동작 방식

![dsh-sop-sync-check 워크플로](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material` JSON 대장과 YAML 규칙 파일을 불러옵니다.
2. 7개 규칙을 행 단위로 평가해 위치, 필드, 근거 및 `excerpt` 누락 안내를 기록합니다.
3. `issueCount`, `summary`(`error`/`warn`/`info`), `skippedCount`를 반환합니다.

## 명령어, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구 1개를 등록합니다(CLI 하위 명령·Web UI 없음):

| 도구명 | 용도 | 주요 매개변수 |
| :--- | :--- | :--- |
| `sop_sync_check` | SOP 대장과 PFMEA/관리계획서 일치 여부 점검 | `file` 또는 `material`(택1), 선택 `rulesFile`, `only` |

## 구성

`plugin.config`에서 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본 `120000`)를 설정할 수 있습니다. 전체 옵션과 7개 규칙 상세는 [구성 및 규칙 참조](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한사항

- **오프라인·읽기 전용**: `network: false`, `writes: []`, `external: []`로 외부 통신이나 원본 대장 수정을 하지 않습니다.
- **기계적 일관성 점검 전용**: 모든 기본 규칙은 `warn` 상한이며 품질 엔지니어링 검토를 대체하지 않습니다.
- **버전 표기 경계**: `SS-003`은 명시적 버전 접두사(`V`/`VER`/`REV`/`版本`/`版次`)에 의존합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`

## 확장 및 고급 사용법

- **사용자 지정 열 이름 매핑**: `rules/sop-sync-check.yaml`을 복사해 `SS-003`/`SS-004` 필드명을 수정하고 `rulesFile`로 지정하세요.
- **배포 전 집중 점검**: `only: ["SS-003", "SS-005"]`를 전달해 버전 동기화와 공정 번호 고유성만 빠르게 점검할 수 있습니다.

## FAQ

**왜 `SS-003`은 `V`나 `REV` 같은 접두사를 요구하나요?**
문서 번호 끝의 일련번호나 연도를 버전 번호로 잘못 인식하는 오탐을 막기 위함입니다.

**샘플 실행에서 `skippedCount: 1`이 나오는 이유는 무엇인가요?**
규칙에 필요한 선택 비교 열이 대장에 없을 때 조용히 누락하지 않고 `skipped`로 명시 기록하기 때문입니다.

## 생태계 및 상호운용성

PerryLink의 DeepSeek Harness 제조 품질 플러그인 제품군에 속하며 `dsh-fmea-table-check`, `dsh-ppap-check`와 함께 활용할 수 있습니다. 전체 목록은 [플러그인 패밀리 카탈로그](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스를 따릅니다.
