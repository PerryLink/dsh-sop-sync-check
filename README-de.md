# dsh-sop-sync-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)

## Überblick

`dsh-sop-sync-check` ist ein lokales, offline arbeitendes Nur-Lese-Plugin für DeepSeek Harness zur Konsistenzprüfung von Arbeitsanweisungsregistern (SOP) gegenüber referenzierten PFMEA- und Produktionslenkungsplänen (Control Plan). Über `sop_sync_check` prüft es 7 versionierte YAML-Regeln (`SS-001`–`SS-007`) zu SOP-Nummern, Versionsabgleich, Prozessparameter-Toleranzen, Eindeutigkeit der Arbeitsgangnummern, Produktkopfdaten und Revisionsdaten.

![dsh-sop-sync-check Tool-Karte](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **Hinweis zu Normen und Prüfgrenzen**: Die Regeln leiten sich aus allgemeinen Grundsätzen von IATF 16949 und den Automotive Core Tools (APQP, PFMEA, Control Plan) ab. Da keine wörtlichen Normtexte enthalten sind, weist jedes `excerpt` die Lücke aus und begrenzt die Schwere auf `warn`. Das Plugin führt ausschließlich mechanische Konsistenzprüfungen durch und ersetzt keine Qualitätsbewertung.

## Schnellstart

1. Plugin installieren:

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. Mitgeliefertes Minimalbeispiel im Repository-Root ausführen:

```bash
node samples/quickstart/run.mjs --json
```

3. Mit `samples/quickstart/input/SS-001-unsafe.json` lautet das erwartete Ergebnis `issueCount: 2` (`warn: 2`) und `skippedCount: 1`.

![Quickstart-Ausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **SOP- & Referenzvollständigkeit (`SS-001`, `SS-002`)**: Prüft, ob jede Zeile `sopNo` sowie eine PFMEA- oder Control-Plan-Referenz enthält.
- **Versionssynchronisation (`SS-003`)**: Vergleicht referenzierte und aktive Versionen anhand expliziter Präfixe (`V`, `VER`, `REV`, `版本`, `版次`), damit Endziffern von Dokumentnummern nicht als Version gedeutet werden.
- **Toleranzpaarung & Eindeutigkeit (`SS-004`, `SS-005`)**: Stellt Toleranzangaben bei Prozessparametern und eindeutige Arbeitsgangnummern je SOP sicher.
- **Produktkopfdaten & Revisionsdatum (`SS-006`, `SS-007`)**: Prüft `productNo`/`productName` sowie parsebare Revisionsdaten ohne Zukunftsdatum.

## Funktionsweise

![dsh-sop-sync-check Workflow](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. Lädt das JSON-Register über `file` oder `material` samt YAML-Regeldatei.
2. Bewertet alle 7 Regeln zeilenweise inklusive Position, Feld, Regelverweis und `excerpt`-Hinweis.
3. Liefert `issueCount`, `summary` (`error`/`warn`/`info`) und `skippedCount`.

## Befehle, Tools & UI

Registriert 1 Nur-Lese-Tool in DeepSeek Harness (ohne CLI-Unterbefehle oder Web-UI):

| Tool | Zweck | Wichtige Parameter |
| :--- | :--- | :--- |
| `sop_sync_check` | Prüft Abgleich zwischen SOP-Register, PFMEA und Control Plan | `file` oder `material` (eines erforderlich); optional `rulesFile`, `only` |

## Konfiguration

Über `plugin.config` konfigurierbar: `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs` (Standard `120000`). Vollständige Übersicht in [Konfigurations- und Regelreferenz](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & nur lesend**: `network: false`, `writes: []`, `external: []`; kein Netzwerkverkehr und keine Dateiänderungen.
- **Nur mechanische Konsistenz**: Alle Regeln sind auf `warn` gedeckelt und ersetzen kein Quality-Engineering-Review.
- **Versionspräfix-Konvention**: `SS-003` erfordert explizite Präfixe (`V`, `VER`, `REV`, `版本`, `版次`).

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`

## Erweiterungen & fortgeschrittene Nutzung

- **Eigene Spaltennamen zuordnen**: `rules/sop-sync-check.yaml` kopieren, Felder für `SS-003`/`SS-004` anpassen und über `rulesFile` laden.
- **Gezielte Vorabprüfung**: `only: ["SS-003", "SS-005"]` für schnelle Versions- und Eindeutigkeitsprüfungen übergeben.

## FAQ

**Warum verlangt `SS-003` Präfixe wie `V` oder `REV`?**
Damit fortlaufende Nummern oder Jahreszahlen am Ende einer Dokumentnummer nicht fälschlich als Revisionsstand gelesen werden.

**Warum meldet das Beispiel `skippedCount: 1`?**
Fehlt eine optionale Vergleichsspalte im Register, dokumentiert das Plugin die Regel explizit unter `skipped` statt sie still zu übergehen.

## Ökosystem & Interoperabilität

Teil der PerryLink-Qualitätsplugin-Familie für DeepSeek Harness, kombinierbar mit `dsh-fmea-table-check` und `dsh-ppap-check`. Gesamtübersicht in [Plugin-Familienkatalog](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).
