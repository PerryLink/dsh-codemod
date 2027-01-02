# dsh-codemod

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Compétence de mise à niveau pour auteurs de plugins et scanner de coutures sans dépendance pour DeepSeek Harness — un index unique routant les couloirs de migration fermés de `0.1.x` à `0.2.x`.**

[Démarrage rapide](#démarrage-rapide) · [Configuration](#configuration) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> Avis de consolidation des outils : cette CLI est intégrée dans l'outil unifié `dsh-dev` (privilégiez `npx dsh-dev codemod` pour les nouveaux flux) ; ce paquet reste disponible par rétrocompatibilité.

![Sortie terminal réelle de pnpm test pour dsh-codemod](docs/assets/dsh-codemod-hero-en-dark.png)

*Capture réelle : sortie terminal de `pnpm test` validant le scanner de couloirs de migration et les cartes de compétence de `dsh-codemod`.*


### Premier essai après installation

> Utilisez dsh-codemod pour effectuer un contrôle rapide de l'espace de travail courant et produire un résumé structuré.

## Présentation

`dsh-codemod` (anciennement `dsh-plugin-upgrade`) fournit à la fois une compétence Agent embarquée (`plugin-upgrade`) et un scanner CLI sans dépendance (`dsh-codemod` / `dsh-plugin-upgrade-scan`) : il détecte automatiquement la plage de version peer DSH déclarée par le plugin cible et oriente vers trois couloirs de migration fermés et vérifiés — `legAB` (`0.1.3-alpha.1` → `0.1.5-rc.1`, 20 coutures), `legC` (`0.1.5-rc.2` → `0.1.6-alpha.2`, 5 coutures) et `legD` (`0.1.6-alpha.2` / `0.1.7` → `0.2.x`, 5 coutures scannées plus des points consultatifs).

## Démarrage rapide

1. Installez `dsh-codemod` comme paquet de compétence dans un profil DSH (ou exécutez directement la CLI via `npx`) :

```sh
dsh plugin --profile web add dsh-codemod
```

2. Vérifiez l'état de montage :

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-plugin-upgrade' -Context 0,3
```

3. Scannez un dépôt de plugin à migrer :

```sh
npx dsh-codemod --repo ../my-plugin
```


### Installer depuis le marché DSH Desktop

Tous les plugins PerryLink sont consultables dans le marché intégré de DSH Desktop : **Marché → Sources → Ajouter une source → Coller** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ Sélectionner**. L'installation reste soumise à la vérification d'identité npm du marché et à votre confirmation.

## Capacités clés

- **Index de couloirs auto-routé (`lib/route.mjs`)** : lit `engines.dsh` et les plages peer `@deepseek-ai/dsh*` du dépôt cible pour choisir automatiquement le bon couloir (ou via `--span legAB|legC|legD`), sans jamais mélanger les listes de versions différentes.
- **Détection des ruptures silencieuses** : cible les pannes silencieuses qui échappent à `typecheck` et aux tests unitaires — lignes de types obsolètes (`M1`), absence de `assistant/message.stream` en V3 (`S3`), slot client `conversation` nu supprimé (`C1`), blocage d'écouteur `agent/created` séquentiel (`E1`) et erreur de chronologie d'enregistrement dans un `apply()` asynchrone (`E2`).
- **Double forme compétence + CLI sans dépendance** : charge `plugin-upgrade` à la demande sans gonfler l'invite système ; la CLI quitte avec le code `1` dès qu'une couture de niveau `error` est détectée, prêt pour la CI.

## Fonctionnement

![Schéma de flux de dsh-codemod](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` analyse d'abord `package.json` et `tsconfig*.json` du dépôt cible pour verrouiller le couloir fermé, puis parcourt le code source selon le catalogue de coutures correspondant et retourne les positions exactes `file:line`, les cartes de correction et les chemins de retour arrière.

## Commandes, outils et interfaces

| Entrée | Type | Description |
| :--- | :--- | :--- |
| `plugin-upgrade` | Compétence Agent | Table de routage des couloirs chargée à la demande, règles strictes et boucle de vérification |
| `dsh-codemod` | Commande CLI | Scanner de coutures sans dépendance (`--repo`, `--span`, `--json`, `--seams`, `--quiet`) |
| `dsh-plugin-upgrade-scan` | Alias compatible | Ancien alias pointant vers le même scanner |

## Configuration

Voir [docs/configuration.md](docs/configuration.md) pour la configuration complète du patch de profil et les options CLI.

| Clé | Valeur par défaut | Description |
| :--- | :--- | :--- |
| `enabled` | `true` | Active ou non l'enregistrement de la compétence intégrée `plugin-upgrade` |
| `skillName` | `plugin-upgrade` | Dossier de compétence sous `skillsRoot` et nom affiché dans le catalogue |
| `skillsRoot` | `./skills` | Répertoire racine contenant `<skillName>/SKILL.md`, personnalisable pour vos propres cartes |
| `userInvocable` | `true` | Autorise l'utilisateur à invoquer directement la compétence par son nom |

## Limites de sécurité, permissions et restrictions connues

- **Analyse en lecture seule** : seule la permission `filesystem:read` est déclarée ; aucune modification automatique du code cible ni requête réseau externe.
- **Périmètre des couloirs fermés** : couvre `legAB`, `legC` et `legD` (`D1`–`D5` scannés, le reste de 0.2 en revue manuelle) ; un scan vert est une condition nécessaire mais ne remplace pas un test de fumée sur l'hôte réel.
- **Pas de certification officielle** : appartient à la famille d'outils communautaires (voir [dsh-standards](https://github.com/PerryLink/dsh-standards)) ; ne montez pas en parallèle l'ancien paquet retiré `dsh-plugin-upgrade` dans le même profil afin d'éviter un conflit de nom de compétence.

## Compatibilité

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Zéro dépendance runtime · Dernière vérification `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Téléchargements npm cumulés : **3,043** (du 2026-11-01 au 2026-12-21, [vérification API officielle](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod) ; comptage officiel npm incluant CI/miroirs/robots)
<!-- /automd:npm-downloads -->

## Aller plus loin

- Intégrez `npx dsh-codemod --repo . --json scan-report.json --quiet` en CI pour produire un rapport lisible par machine.
- Personnalisez `skillsRoot` dans le patch de profil pour réutiliser son chargeur de compétences strict avec les cartes de migration internes de votre équipe.

## FAQ

- **Que signifient les codes de sortie CLI ?** `0` : aucune erreur, `1` : au moins une couture `error` détectée, `2` : erreur d'arguments ou d'exécution.
- **Peut-il mettre à niveau l'hôte DSH lui-même ?** Non, il cible uniquement la migration du *code source des plugins*.
- **Peut-il coexister avec l'ancien paquet `dsh-plugin-upgrade` ?** Non, les deux enregistrent le nom de compétence `plugin-upgrade` ; désinstallez l'ancien paquet et utilisez `dsh-codemod`.

## Écosystème et interopérabilité

`dsh-codemod` appartient à la famille de plugins PerryLink DSH et fonctionne avec `dsh-clinic` et `dsh-test-drive` pour les mises à niveau et tests de fumée ; le catalogue des 99 plugins figure dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
npm run verify
```

Licence : [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->
