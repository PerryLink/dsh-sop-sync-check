# dsh-sop-sync-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Aperçu

`dsh-sop-sync-check` est un plugin DeepSeek Harness local, hors ligne et en lecture seule pour contrôler la cohérence des registres de modes opératoires (SOP) face aux PFMEA et Plans de Surveillance référencés. Via `sop_sync_check`, il applique 7 règles YAML (`SS-001`–`SS-007`) portant sur les identifiants SOP, la synchronisation des versions, les tolérances de paramètres, l'unicité des numéros d'opération, les en-têtes produit et les dates de révision.

![Carte outil dsh-sop-sync-check](docs/assets/dsh-sop-sync-check-tool-card-2026-12-13.png)

> **Avis sur les normes et le périmètre d'audit** : Les règles découlent des principes généraux de l'IATF 16949 et des manuels automobiles (APQP, PFMEA, Plan de Surveillance). Les clauses textuelles n'étant pas embarquées, chaque `excerpt` déclare l'écart et plafonne la sévérité à `warn`. L'outil effectue uniquement un contrôle mécanique de cohérence et ne remplace pas une revue qualité.

## Démarrage rapide

1. Installer le plugin :

```bash
dsh plugin --profile <name> add dsh-sop-sync-check
```

2. Exécuter le script d'exemple depuis la racine du dépôt :

```bash
node samples/quickstart/run.mjs --json
```

3. Avec `samples/quickstart/input/SS-001-unsafe.json`, la sortie attendue est `issueCount: 2` (`warn: 2`) et `skippedCount: 1`.

![Sortie quickstart](docs/assets/quickstart.png)

## Capacités principales

- **Complétude SOP et références (`SS-001`, `SS-002`)** : Vérifie que chaque ligne déclare `sopNo` et référence un PFMEA ou Plan de Surveillance.
- **Synchronisation des versions (`SS-003`)** : Compare version référencée et version active avec préfixes explicites (`V`, `VER`, `REV`, `版本`, `版次`) afin de ne pas confondre les chiffres finaux d'un identifiant avec la révision.
- **Tolérances et unicité d'opération (`SS-004`, `SS-005`)** : Contrôle la présence de tolérances pour chaque paramètre procédé et l'unicité des numéros d'opération par SOP.
- **En-tête produit et date de révision (`SS-006`, `SS-007`)** : Vérifie `productNo`/`productName` et la validité de la date de révision (non future).

## Fonctionnement

![Workflow dsh-sop-sync-check](docs/assets/dsh-sop-sync-check-flow-v5-light.svg)

1. Lit le registre JSON via `file` ou `material` ainsi que les règles YAML.
2. Évalue les 7 règles ligne par ligne avec emplacement, champ, référence et avis `excerpt`.
3. Retourne `issueCount`, `summary` (`error`/`warn`/`info`) et `skippedCount`.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule dans DeepSeek Harness (sans sous-commande CLI ni interface Web) :

| Outil | Rôle | Paramètres clés |
| :--- | :--- | :--- |
| `sop_sync_check` | Audite l'alignement du registre SOP avec PFMEA et Plan de Surveillance | `file` ou `material` (un requis) ; optionnels `rulesFile`, `only` |

## Configuration

Personnalisez via `plugin.config` : `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` (défaut `120000`). Voir [Référence de configuration et règles](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []` ; aucun flux réseau ni modification de fichier.
- **Cohérence mécanique uniquement** : Toutes les règles sont plafonnées à `warn` et ne valident pas l'adéquation ingénierie du PFMEA/Plan de Surveillance.
- **Préfixes de version** : `SS-003` repose sur des préfixes explicites (`V`, `VER`, `REV`, `版本`, `版次`).

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`

## Extensions et usage avancé

- **Colonnes personnalisées** : Copiez `rules/sop-sync-check.yaml`, adaptez les champs de `SS-003`/`SS-004` et pointez `rulesFile`.
- **Contrôle ciblé** : Passez `only: ["SS-003", "SS-005"]` pour cibler synchronisation de version et unicité d'opération.

## FAQ

**Pourquoi `SS-003` exige-t-elle des préfixes comme `V` ou `REV` ?**
Pour éviter que des numéros de séquence ou années en fin d'identifiant documentaire soient lus comme numéro de révision.

**Pourquoi l'exemple affiche-t-il `skippedCount: 1` ?**
Lorsqu'une colonne optionnelle manque dans le registre, la règle est explicitement consignée dans `skipped` plutôt qu'ignorée silencieusement.

## Écosystème et interopérabilité

Membre de la famille de plugins qualité industrielle PerryLink, complémentaire à `dsh-fmea-table-check` et `dsh-ppap-check`. Catalogue complet dans [Catalogue de la famille](docs/family.md).

## Développement et licence

```bash
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).
