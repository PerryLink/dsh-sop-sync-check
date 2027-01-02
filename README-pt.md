# dsh-sop-sync-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline

## Visão geral

`dsh-sop-sync-check` é um plugin local, offline e somente leitura para DeepSeek Harness que verifica registros de instruções de trabalho (SOP) em relação aos PFMEAs e Planos de Controle referenciados. Por meio de `sop_sync_check`, aplica 7 regras YAML (`SS-001`–`SS-007`) para validar números de SOP, sincronia de versões entre documentos, tolerâncias de parâmetros de processo, unicidade de números de operação, cabeçalhos de produto e datas de revisão.

![Cartão de ferramenta dsh-sop-sync-check](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **Aviso de normas e escopo de auditoria**: As regras derivam de princípios gerais da IATF 16949 e dos manuais automotivos (APQP, PFMEA, Plano de Controle). Como não traz cláusulas literais, cada `excerpt` declara a lacuna e limita a severidade a `warn`. Realiza apenas verificações mecânicas de consistência e não substitui revisão de engenharia da qualidade.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. Execute o script de amostra mínimo a partir da raiz do repositório:

```bash
node samples/quickstart/run.mjs --json
```

3. Usando `samples/quickstart/input/SS-001-unsafe.json`, a saída esperada é `issueCount: 2` (`warn: 2`) e `skippedCount: 1`.

![Saída quickstart](docs/assets/quickstart.png)

## Principais recursos

- **Completude de SOP e referências (`SS-001`, `SS-002`)**: Verifica se cada linha declara `sopNo` e referencia um PFMEA ou Plano de Controle.
- **Sincronização de versões (`SS-003`)**: Compara versão referenciada e vigente exigindo prefixos explícitos (`V`, `VER`, `REV`, `版本`, `版次`) para não confundir dígitos finais de códigos com versões.
- **Tolerâncias e unicidade de operação (`SS-004`, `SS-005`)**: Confirma tolerâncias para parâmetros de processo e unicidade de números de operação por SOP.
- **Cabeçalho de produto e data de revisão (`SS-006`, `SS-007`)**: Valida `productNo`/`productName` e datas válidas não futuras.

## Como funciona

![Fluxo de trabalho dsh-sop-sync-check](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. Recebe um registro JSON via `file` ou `material` e carrega as regras YAML.
2. Avalia as 7 regras linha a linha, registrando localização, campo, referência e aviso `excerpt`.
3. Retorna `issueCount`, `summary` (`error`/`warn`/`info`) e `skippedCount`.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura no DeepSeek Harness (sem subcomandos CLI ou Web UI):

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `sop_sync_check` | Audita o alinhamento do registro SOP com PFMEA e Plano de Controle | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos, filtros e tempos em `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`). Veja [Referência de configuração e regras](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`; sem rede nem modificação dos arquivos de origem.
- **Apenas consistência mecânica**: Todas as regras têm teto `warn` e não atestam suficiência de PFMEA ou Plano de Controle.
- **Convenção de prefixos de versão**: `SS-003` requer prefixos explícitos (`V`, `VER`, `REV`, `版本`, `版次`).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`

## Extensões e uso avançado

- **Mapear colunas customizadas**: Copie `rules/sop-sync-check.yaml`, ajuste os campos em `SS-003`/`SS-004` e aponte `rulesFile`.
- **Checagem direcionada**: Passe `only: ["SS-003", "SS-005"]` para verificar apenas sincronia de versão e unicidade de operação.

## FAQ

**Por que `SS-003` exige prefixos como `V` ou `REV`?**
Para evitar que números sequenciais ou anos no fim do código do documento sejam confundidos com números de revisão.

**Por que a amostra retorna `skippedCount: 1`?**
Quando o registro omite uma coluna opcional usada por uma regra, o plugin a registra explicitamente em `skipped` em vez de ignorá-la silenciosamente.

## Ecossistema e interoperabilidade

Parte da família de plugins de qualidade industrial da PerryLink, combinando-se com `dsh-fmea-table-check` e `dsh-ppap-check`. Veja [Catálogo da família de plugins](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
