# dsh-codemod

**Habilidad de actualización para autores de plugins y escáner de costuras sin dependencias para DeepSeek Harness: un índice de corredores que enruta migraciones de `0.1.x` a `0.2.x`.**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> Aviso de consolidación de herramientas: esta CLI se consolidó en la CLI unificada para desarrolladores `dsh-dev` (usa preferentemente `npx dsh-dev codemod` en flujos nuevos); este paquete sigue disponible por compatibilidad retroactiva.

![dsh-codemod real terminal output of pnpm test](docs/assets/dsh-codemod-hero-en-dark.png)

*Captura real: salida de terminal de `pnpm test` verificando el escáner de corredores `dsh-codemod` y las tarjetas de habilidad.*

## Descripción general

`dsh-codemod` (antes `dsh-plugin-upgrade`) incluye una habilidad de agente (`plugin-upgrade`) y un escáner CLI sin dependencias (`dsh-codemod` / `dsh-plugin-upgrade-scan`) que detecta el rango peer de DSH declarado por un plugin y lo enruta a uno de tres corredores cerrados y basados en evidencia: `legAB` (`0.1.3-alpha.1` → `0.1.5-rc.1`, 20 costuras), `legC` (`0.1.5-rc.2` → `0.1.6-alpha.2`, 5 costuras) y `legD` (`0.1.6-alpha.2` / `0.1.7` → `0.2.x`, 5 costuras escaneadas más notas informativas).

## Inicio rápido

1. Instala `dsh-codemod` como habilidad en un perfil DSH (o ejecuta la CLI directamente con `npx`):

```sh
dsh plugin --profile web add dsh-codemod
```

2. Verifica la fila montada:

```sh
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: dsh-plugin-upgrade'
```

3. Escanea un repositorio de plugin desde la terminal:

```sh
npx dsh-codemod --repo ../my-plugin
```

## Capacidades principales

- **Índice de corredores con autoenrutamiento (`lib/route.mjs`)**: lee `engines.dsh` y los rangos peer `@deepseek-ai/dsh*` del repositorio objetivo (o acepta `--span legAB|legC|legD`) sin mezclar catálogos ajenos.
- **Detección de roturas silenciosas**: detecta fallos que pasan `typecheck` y pruebas unitarias —líneas de tipos obsoletas (`M1`), falta de `assistant/message.stream` V3 (`S3`), ranura cliente `conversation` eliminada (`C1`), listeners `agent/created` en serie (`E1`) y orden de registro async en `apply()` (`E2`).
- **Entrega dual (habilidad + CLI sin dependencias)**: monta la habilidad `plugin-upgrade` sin inflar el prompt de sistema y ofrece una CLI apta para CI que sale con código `1` ante cualquier hallazgo de severidad `error`.

## Cómo funciona

![dsh-codemod workflow diagram](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` inspecciona `package.json` y `tsconfig*.json` para seleccionar el corredor cerrado (`legAB`, `legC` o `legD`), escanea los archivos fuente buscando el catálogo exacto de costuras de ese corredor e informa coincidencias `file:line` junto con la tarjeta de migración y pasos de reversión correspondientes.

## Comandos, herramientas e interfaz

| Entrada | Tipo | Descripción |
| :--- | :--- | :--- |
| `plugin-upgrade` | Habilidad de agente | Tabla de enrutamiento de corredores, reglas estrictas y ciclo de corrección/verificación cargado bajo demanda |
| `dsh-codemod` | Binario CLI | Escáner de costuras sin dependencias (`--repo`, `--span`, `--json`, `--seams`, `--quiet`) |
| `dsh-plugin-upgrade-scan` | Alias CLI heredado | Alias compatible hacia atrás que apunta al mismo punto de entrada del escáner |

## Configuración

Las opciones completas del parche de perfil y banderas CLI se documentan en [docs/configuration.md](docs/configuration.md).

| Clave | Predeterminado | Descripción |
| :--- | :--- | :--- |
| `enabled` | `true` | Registra la habilidad empaquetada `plugin-upgrade` |
| `skillName` | `plugin-upgrade` | Subdirectorio bajo `skillsRoot` que se registra en el catálogo de habilidades |
| `skillsRoot` | `./skills` | Directorio raíz que contiene `<skillName>/SKILL.md` |
| `userInvocable` | `true` | Permite invocación humana directa además de la invocación por el modelo |

## Límites de seguridad, permisos y limitaciones conocidas

- **Escaneo del sistema de archivos de solo lectura**: permiso declarado `filesystem:read`; nunca modifica repositorios automáticamente ni realiza peticiones de red.
- **Alcance de corredores cerrados**: cubre `legAB`, `legC` y `legD` (`D1`–`D5` escaneados; el resto de cambios 0.2 son informativos). Un escaneo limpio es necesario pero no suficiente: la aprobación final requiere una prueba de humo en host real.
- **No es una certificación oficial**: herramienta comunitaria alineada con [dsh-standards](https://github.com/PerryLink/dsh-standards); nunca montes el paquete retirado `dsh-plugin-upgrade` junto con `dsh-codemod` en el mismo perfil.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Cero dependencias de ejecución · Última verificación en `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **3,043** (2026-11-01 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- Genera artefactos de CI legibles por máquina con `npx dsh-codemod --repo . --json scan-report.json --quiet`.
- Apunta `skillsRoot` a un directorio personalizado en tu parche de perfil para reutilizar el cargador con tus propias tarjetas internas de migración.

## FAQ

- **¿Qué códigos de salida devuelve la CLI?** `0` sin hallazgos de severidad error, `1` si coincide alguna costura de severidad error y `2` por errores de uso o escaneo.
- **¿Actualiza mi instalación del host DSH?** No; escanea y guía la actualización del *código fuente de plugins*.
- **¿Por qué no debo mantener instalado también `dsh-plugin-upgrade`?** Ambos registran el nombre de habilidad `plugin-upgrade`, lo que provoca una colisión; `dsh-codemod` lo sustituye.

## Ecosistema e interoperabilidad

`dsh-codemod` forma parte de la familia de plugins PerryLink DSH y se combina con `dsh-clinic` y `dsh-test-drive` para actualizaciones completas de plugins. Consulta [docs/family.md](docs/family.md) para el catálogo completo de 99 plugins.

## Desarrollo y licencia

```sh
pnpm install
npm run verify
```

Licencia: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->
