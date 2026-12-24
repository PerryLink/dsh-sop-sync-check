# dsh-sop-sync-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,154** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-sop-sync-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-sop-sync-check` é um plugin offline e somente leitura para DeepSeek Harness voltado à verificação de registros de procedimentos operacionais padrão (SOP) frente a registros PFMEA e Plano de Controle referenciados. Por meio da ferramenta `sop_sync_check`, valida identificadores SOP, alinhamento de versões entre documentos, tolerâncias de parâmetros de processo, unicidade de números de operação, cabeçalhos de produto e datas de revisão contra um conjunto YAML versionado.

![dsh-sop-sync-check tool card](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **Aviso de normas e limites de auditoria**: As regras incluídas derivam de princípios gerais da IATF 16949 e manuais de ferramentas automotivas (APQP, PFMEA, Plano de Controle). Como as cláusulas literais não são incluídas, o campo `excerpt` de cada regra declara a lacuna e limita a severidade a `warn`. Este plugin executa apenas verificações mecânicas de consistência.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. Execute a amostra mínima a partir da raiz do repositório:

```bash
node samples/quickstart/run.mjs --json
```

3. Com `samples/quickstart/input/SS-001-unsafe.json`, a saída esperada reporta `issueCount: 2` (`warn: 2`) e `skippedCount: 1`.

![Quickstart output](docs/assets/quickstart.png)

## Recursos principais

- **Completude de SOP e referências cruzadas (`SS-001`, `SS-002`)**: Verifica se cada linha declara `sopNo` e referencia um PFMEA ou Plano de Controle.
- **Sincronização de versões (`SS-003`)**: Compara versões usando prefixos explícitos (`V`, `VER`, `REV`, `版本`, `版次`) para evitar confundir dígitos finais do ID com versões.
- **Tolerâncias e unicidade de operação (`SS-004`, `SS-005`)**: Garante tolerâncias em linhas com parâmetros e unicidade de números de operação em cada SOP.
- **Cabeçalho de produto e datas de revisão (`SS-006`, `SS-007`)**: Valida `productNo` ou `productName` no cabeçalho e confirma datas de revisão válidas e não futuras.

## Como funciona

![dsh-sop-sync-check workflow](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. Aceita registro JSON via `file` ou `material` embutido, junto ao arquivo YAML de regras.
2. Avalia as 7 regras linha por linha, registrando localizações, campos, referências e avisos em `excerpt`.
3. Retorna contagens estruturadas (`issueCount`, `summary`, `skippedCount`) e achados detalhados.

## Comandos, ferramentas e interface

Este plugin registra uma ferramenta somente leitura no DeepSeek Harness e não fornece subcomandos CLI ou interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `sop_sync_check` | Audita alinhamento do registro SOP com versões de PFMEA e Plano de Controle | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos de regras, filtros, notas de omissão e tempos limite via `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`).

Consulte [Configuration & Rules Reference](docs/configuration.md) para a matriz completa de opções e as 7 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Tudo roda localmente em memória sem rede ou gravações.
- **Apenas verificações mecânicas**: Todas as regras limitam-se a `warn` e não substituem revisão de engenharia da qualidade.
- **Convenção de versão**: `SS-003` requer prefixos explícitos (`V`, `VER`, `REV`, `版本`, `版次`).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`

## Extensões e uso avançado

- **Mapear nomes de colunas personalizados**: Copie `rules/sop-sync-check.yaml`, sobrescreva `referenceField`, `actualVersionField`, `sameVersionField` em `SS-003` ou `conditionField`, `requiredFields` em `SS-004`, e aponte em `rulesFile`.
- **Verificações rápidas**: Passe `only: ["SS-003", "SS-005"]` para focar apenas em sincronização de versões e unicidade de operação.

## Perguntas frequentes

**Por que `SS-003` exige prefixos explícitos como `V` ou `REV`?**  
Números de documento frequentemente terminam em sequências ou anos; exigir um marcador explícito evita confusão com revisões.

**Por que a amostra reporta `skippedCount: 1`?**  
Quando o registro omite uma coluna opcional de comparação, o plugin registra a regra em `skipped` em vez de ignorá-la silenciosamente.

## Ecossistema e interoperabilidade

`dsh-sop-sync-check` pertence à família PerryLink e combina com `dsh-fmea-table-check` e `dsh-ppap-check`. Veja o catálogo de 99 plugins em [Plugin Family Catalog](docs/family.md).

## Desenvolvimento e licença

Execute a suíte local completa de verificação:

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
