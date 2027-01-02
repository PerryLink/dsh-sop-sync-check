# dsh-sop-sync-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión

## Descripción general

`dsh-sop-sync-check` es un plugin local, sin conexión y de solo lectura para DeepSeek Harness que verifica registros de procedimientos operativos estándar (SOP) frente a los PFMEA y Planes de Control referenciados. Mediante `sop_sync_check`, valida 7 reglas YAML (`SS-001`–`SS-007`): códigos SOP, alineación de versiones entre documentos, tolerancias de parámetros de proceso, unicidad de números de operación, encabezados de producto y fechas de revisión.

![Tarjeta de herramienta dsh-sop-sync-check](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **Aviso de normas y alcance de auditoría**: Las reglas derivan de principios generales de IATF 16949 y manuales automotrices (APQP, PFMEA, Control Plan). Al no incluir cláusulas textuales, cada `excerpt` declara la brecha y la severidad se limita a `warn`. Solo realiza comprobaciones mecánicas de coherencia y no sustituye la revisión de ingeniería de calidad.

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. Ejecuta el ejemplo mínimo desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs --json
```

3. Con `samples/quickstart/input/SS-001-unsafe.json`, la salida esperada es `issueCount: 2` (`warn: 2`) y `skippedCount: 1`.

![Salida quickstart](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de SOP y referencias (`SS-001`, `SS-002`)**: Comprueba que cada fila declare `sopNo` y referencie un PFMEA o Plan de Control.
- **Sincronización de versiones (`SS-003`)**: Compara versión referenciada y vigente exigiendo prefijos explícitos (`V`, `VER`, `REV`, `版本`, `版次`) para no confundir dígitos finales del código con la revisión.
- **Tolerancias y unicidad de operación (`SS-004`, `SS-005`)**: Verifica que los parámetros de proceso incluyan tolerancia y que los números de operación sean únicos por SOP.
- **Encabezado de producto y fecha de revisión (`SS-006`, `SS-007`)**: Valida `productNo`/`productName` y fechas analizables que no estén en el futuro.

## Cómo funciona

![Flujo de trabajo dsh-sop-sync-check](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. Recibe un registro JSON vía `file` o `material` y carga el archivo YAML de reglas.
2. Evalúa las 7 reglas fila por fila registrando ubicaciones, campos, referencias y avisos `excerpt`.
3. Devuelve `issueCount`, `summary` (`error`/`warn`/`info`) y `skippedCount`.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura en DeepSeek Harness (sin subcomandos CLI ni interfaz Web):

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `sop_sync_check` | Audita la alineación del registro SOP con PFMEA y Plan de Control | `file` o `material` (uno requerido); opcional `rulesFile`, `only` |

## Configuración

Configura rutas, filtros y tiempos en `plugin.config` mediante `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (por defecto `120000`). Consulta [Referencia de configuración y reglas](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`; sin tráfico de red ni modificaciones de archivos.
- **Solo consistencia mecánica**: Todas las reglas tienen tope `warn` y no certifican suficiencia de PFMEA o Plan de Control.
- **Convención de prefijos de versión**: `SS-003` requiere prefijos explícitos (`V`, `VER`, `REV`, `版本`, `版次`).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`

## Extensiones y uso avanzado

- **Mapear columnas propias**: Copia `rules/sop-sync-check.yaml`, ajusta campos en `SS-003`/`SS-004` y apúntalo con `rulesFile`.
- **Verificación focalizada**: Pasa `only: ["SS-003", "SS-005"]` para auditar solo sincronización de versiones y unicidad de operaciones.

## FAQ

**¿Por qué `SS-003` exige prefijos como `V` o `REV`?**
Para evitar que números secuenciales o años al final de un código documental se interpreten erróneamente como versión.

**¿Por qué el ejemplo informa `skippedCount: 1`?**
Cuando falta una columna opcional requerida por una regla, el plugin la registra explícitamente en `skipped` en lugar de omitirla en silencio.

## Ecosistema e interoperabilidad

Pertenece a la familia de plugins de calidad industrial de PerryLink y se integra con `dsh-fmea-table-check` y `dsh-ppap-check`. Consulta [Catálogo de la familia de plugins](docs/family.md).

## Desarrollo y licencia

```bash
pnpm run check
```

Licenciado bajo [Apache-2.0](LICENSE).
