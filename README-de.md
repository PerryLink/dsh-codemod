# dsh-codemod

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Upgrade-Skill für Plugin-Autoren und abhängigkeitsfreier Seam-Scanner für DeepSeek Harness — ein Korridor-Index für die drei geschlossenen Migrationskorridore von `0.1.x` bis `0.2.x`.**

[Schnellstart](#schnellstart) · [Konfiguration](#konfiguration) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> Hinweis zur Toolchain-Konsolidierung: Diese CLI ist in das einheitliche Entwickler-Tool `dsh-dev` integriert (für neue Workflows wird `npx dsh-dev codemod` empfohlen); dieses Paket bleibt zur Abwärtskompatibilität erhalten.

![Echte Terminalausgabe von pnpm test für dsh-codemod](docs/assets/dsh-codemod-hero-en-dark.png)

*Echter Screenshot: Terminalausgabe von `pnpm test` zur Verifizierung des Migrationskorridor-Scanners und der Skill-Karten von `dsh-codemod`.*


### Erster Test nach der Installation

> Prüfe den aktuellen Arbeitsbereich kurz mit dsh-codemod und gib eine strukturierte Zusammenfassung aus.

## Überblick

`dsh-codemod` (früher `dsh-plugin-upgrade`) bündelt einen Agent-Skill (`plugin-upgrade`) und einen abhängigkeitsfreien CLI-Scanner (`dsh-codemod` / `dsh-plugin-upgrade-scan`): Es erkennt automatisch das deklarierte DSH-Peer-Versionsband des Ziel-Plugins und leitet zu drei geschlossenen, evidenzbasierten Migrationskorridoren — `legAB` (`0.1.3-alpha.1` → `0.1.5-rc.1`, 20 Seams), `legC` (`0.1.5-rc.2` → `0.1.6-alpha.2`, 5 Seams) und `legD` (`0.1.6-alpha.2` / `0.1.7` → `0.2.x`, 5 gescannte Seams plus Hinweise).

## Schnellstart

1. `dsh-codemod` als Skill-Paket in ein DSH-Profil installieren (oder die CLI direkt per `npx` starten):

```sh
dsh plugin --profile web add dsh-codemod
```

2. Einbindungsstatus prüfen:

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-plugin-upgrade' -Context 0,3
```

3. Ein zu migrierendes Plugin-Repository scannen:

```sh
npx dsh-codemod --repo ../my-plugin
```


### Installation über den DSH-Desktop-Marktplatz

Alle PerryLink-Plugins lassen sich im integrierten Marktplatz von DSH Desktop durchsuchen: **Marktplatz → Quellen → Quelle hinzufügen → Einfügen** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ Auswählen**. Die Installation durchläuft weiterhin die npm-Identitätsprüfung des Marktplatzes und erfordert Ihre Bestätigung.

## Kernfunktionen

- **Selbst-routender Korridor-Index (`lib/route.mjs`)**: liest `engines.dsh` und `@deepseek-ai/dsh*`-Peer-Bereiche des Ziel-Repos aus und wählt automatisch den passenden Korridor (oder manuell per `--span legAB|legC|legD`), ohne Checklisten verschiedener Versionen zu vermischen.
- **Erkennung stiller Brüche**: findet stille Fehler, die `typecheck` und Unit-Tests übersehen — veraltete Typlinien (`M1`), fehlendes `assistant/message.stream` in V3 (`S3`), entfernter bloßer Client-Slot `conversation` (`C1`), blockierender serieller `agent/created`-Listener (`E1`) sowie Timing-Fehler bei asynchronem `apply()` (`E2`).
- **Dualform Skill + abhängigkeitsfreie CLI**: lädt `plugin-upgrade` bei Bedarf ohne Aufblähen des System-Prompts; die CLI beendet sich bei jedem `error`-Treffer mit Exit-Code `1` für direkte CI-Integration.

## Funktionsweise

![Ablaufdiagramm von dsh-codemod](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` wertet zunächst `package.json` und `tsconfig*.json` des Ziel-Repositories aus, um den geschlossenen Korridor festzulegen, scannt anschließend den Quellcode anhand des Seam-Katalogs und liefert exakte `file:line`-Treffer samt Reparaturkarten und Rollback-Pfaden.

## Befehle, Werkzeuge & Schnittstellen

| Einstieg | Typ | Beschreibung |
| :--- | :--- | :--- |
| `plugin-upgrade` | Agent-Skill | Bedarfsgeladene Korridor-Routingtabelle, harte Regeln und Prüf-Schleife |
| `dsh-codemod` | CLI-Befehl | Abhängigkeitsfreier Seam-Scanner (`--repo`, `--span`, `--json`, `--seams`, `--quiet`) |
| `dsh-plugin-upgrade-scan` | Alias | Historischer Befehlsalias auf denselben Scanner |

## Konfiguration

Vollständige Profil-Patch-Konfiguration und CLI-Optionen siehe [docs/configuration.md](docs/configuration.md).

| Schlüssel | Standard | Beschreibung |
| :--- | :--- | :--- |
| `enabled` | `true` | Ob der integrierte Skill `plugin-upgrade` registriert wird |
| `skillName` | `plugin-upgrade` | Zu registrierendes Skill-Verzeichnis unter `skillsRoot` und Katalogname |
| `skillsRoot` | `./skills` | Wurzelverzeichnis für `<skillName>/SKILL.md`; anpassbar für eigene Karten |
| `userInvocable` | `true` | Ob Nutzer den Skill direkt per Namen aufrufen dürfen |

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Schreibgeschützter Dateisystem-Scan**: nur `filesystem:read` deklariert; ändert keinen Zielcode automatisch und führt keine Netzwerkanfragen aus.
- **Grenzen geschlossener Korridore**: deckt `legAB`, `legC` und `legD` ab (`D1`–`D5` gescannt, weitere 0.2-Änderungen als manuelle Prüfpunkte); ein grüner Scan ist notwendig, ersetzt aber keinen Smoke-Test auf dem echten Host.
- **Keine offizielle Zertifizierung**: gehört zur Community-Toolfamilie (siehe [dsh-standards](https://github.com/PerryLink/dsh-standards)); mounten Sie das abgekündigte `dsh-plugin-upgrade` nicht im selben Profil, um Skill-Namenskonflikte zu vermeiden.

## Kompatibilität

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Keine Runtime-Abhängigkeiten · Zuletzt geprüft `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Kumulierte npm-Downloads: **3,043** (2026-11-01 bis 2026-12-21, [offizielle API-Prüfung](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod); offizielle npm-Zählung inkl. CI/Mirrors/Crawler)
<!-- /automd:npm-downloads -->

## Erweiterung & Vertiefung

- Nutzen Sie in der CI `npx dsh-codemod --repo . --json scan-report.json --quiet` für maschinenlesbare Berichte.
- Passen Sie `skillsRoot` im Profil-Patch an, um interne Migrationskarten Ihres Teams über denselben streng validierten Skill-Loader einzubinden.

## FAQ

- **Wofür stehen die CLI-Exit-Codes?** `0` bedeutet keine `error`-Treffer, `1` mindestens ein `error`-Seam, `2` Parameter- oder Scanfehler.
- **Kann es den lokalen DSH-Host selbst aktualisieren?** Nein, es richtet sich ausschließlich an die Migration von *Plugin-Quellcode*.
- **Ist Parallelbetrieb mit dem alten `dsh-plugin-upgrade` möglich?** Nein, beide registrieren den Skill `plugin-upgrade`; deinstallieren Sie das alte Paket und nutzen Sie `dsh-codemod`.

## Ökosystem & Interoperabilität

`dsh-codemod` gehört zur PerryLink-DSH-Plugin-Familie und ergänzt `dsh-clinic` und `dsh-test-drive` für Upgrades und Smoke-Tests; das Gesamtverzeichnis aller 99 Plugins steht in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
npm run verify
```

Lizenz: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->
