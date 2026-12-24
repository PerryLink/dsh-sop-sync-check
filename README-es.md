# dsh-sop-sync-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,154** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-sop-sync-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-sop-sync-check` es un plugin local sin conexión y de solo lectura para DeepSeek Harness orientado a comprobar registros de procedimientos operativos estándar (SOP) frente a registros PFMEA y Plan de Control referenciados. Mediante la herramienta `sop_sync_check`, valida identificadores SOP, alineación de versiones entre documentos, tolerancias de parámetros de proceso, unicidad de números de operación, cabeceras de producto y fechas de revisión frente a un conjunto de reglas YAML versionado.

![dsh-sop-sync-check tool card](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **Aviso de normas y límites de auditoría**: Las reglas incluidas derivan de principios generales de IATF 16949 y manuales de herramientas principales automotrices (APQP, PFMEA, Plan de Control). Al no incluirse cláusulas literales, el campo `excerpt` de cada regla declara la brecha y limita la severidad a `warn`. Este plugin realiza únicamente comprobaciones mecánicas de coherencia.

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. Ejecuta la muestra mínima integrada desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs --json
```

3. Con `samples/quickstart/input/SS-001-unsafe.json`, la salida esperada reporta `issueCount: 2` (`warn: 2`) y `skippedCount: 1`.

![Quickstart output](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de SOP y referencias cruzadas (`SS-001`, `SS-002`)**: Comprueba que cada fila declare `sopNo` y referencie un PFMEA o Plan de Control.
- **Comprobación de sincronización de versiones (`SS-003`)**: Compara versiones usando prefijos explícitos (`V`, `VER`, `REV`, `版本`, `版次`) para no confundir dígitos finales del ID con números de versión.
- **Tolerancias y unicidad de operación (`SS-004`, `SS-005`)**: Garantiza que las filas con parámetros especifiquen tolerancias y que los números de operación sean únicos dentro de cada SOP.
- **Cabecera de producto y fechas de revisión (`SS-006`, `SS-007`)**: Verifica `productNo` o `productName` en la cabecera y comprueba que las fechas de revisión sean válidas y no futuras.

## Cómo funciona

![dsh-sop-sync-check workflow](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. Acepta un registro JSON mediante ruta `file` o `material` en línea junto con el archivo YAML de reglas.
2. Evalúa las 7 reglas fila por fila, registrando ubicaciones, campos, referencias y avisos en `excerpt`.
3. Devuelve recuentos estructurados (`issueCount`, `summary`, `skippedCount`) y hallazgos detallados.

## Comandos, herramientas e interfaz

Este plugin registra una herramienta de solo lectura en DeepSeek Harness y no ofrece subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `sop_sync_check` | Audita la alineación del registro SOP con versiones de PFMEA y Plan de Control | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza rutas de reglas, filtros, notas de omisión y tiempos límite mediante `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (predeterminado `120000`).

Consulta [Configuration & Rules Reference](docs/configuration.md) para ver la matriz completa de opciones y las 7 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todo se ejecuta localmente en memoria sin red ni escritura de archivos.
- **Solo comprobaciones mecánicas**: Todas las reglas se limitan a `warn` y no sustituyen la revisión de ingeniería de calidad.
- **Convención de versión**: `SS-003` requiere prefijos explícitos (`V`, `VER`, `REV`, `版本`, `版次`).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`

## Extensiones y uso avanzado

- **Mapear nombres de columna personalizados**: Copia `rules/sop-sync-check.yaml`, sobrescribe `referenceField`, `actualVersionField`, `sameVersionField` en `SS-003` o `conditionField`, `requiredFields` en `SS-004`, y apunta en `rulesFile`.
- **Comprobaciones previas al lanzamiento**: Pasa `only: ["SS-003", "SS-005"]` para centrarte en sincronización de versiones y unicidad de operaciones.

## Preguntas frecuentes

**¿Por qué `SS-003` exige prefijos explícitos como `V` o `REV`?**  
Los números de documento suelen terminar en secuencias o años; exigir un marcador explícito evita confundir dígitos del ID con revisiones.

**¿Por qué la muestra reporta `skippedCount: 1`?**  
Cuando el registro omite una columna de comparación opcional, el plugin registra la regla en `skipped` en lugar de ignorarla en silencio.

## Ecosistema e interoperabilidad

`dsh-sop-sync-check` pertenece a la familia de plugins PerryLink y se combina con `dsh-fmea-table-check` y `dsh-ppap-check`. Consulta el catálogo de 99 plugins en [Plugin Family Catalog](docs/family.md).

## Desarrollo y licencia

Ejecuta la suite local completa de verificación:

```bash
pnpm run check
```

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
