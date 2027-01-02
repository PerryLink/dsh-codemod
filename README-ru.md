# dsh-codemod

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Навык обновления для авторов плагинов и сканер точек стыковки без зависимостей для DeepSeek Harness — единый индекс, маршрутизирующий три закрытых коридора миграции от `0.1.x` к `0.2.x`.**

[Быстрый старт](#быстрый-старт) · [Конфигурация](#конфигурация) · [FAQ](#faq)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> Уведомление об объединении инструментов: этот CLI объединён в единый инструмент разработки `dsh-dev` (для новых проектов используйте `npx dsh-dev codemod`); данный пакет сохраняется для обратной совместимости.

![Реальный вывод pnpm test в терминале для dsh-codemod](docs/assets/dsh-codemod-hero-en-dark.png)

*Реальный скриншот: вывод `pnpm test`, подтверждающий работу сканера коридоров миграции и карточек навыка `dsh-codemod`.*


### Первая команда после установки

> Используй dsh-codemod для быстрой проверки текущей рабочей области и выведи структурированную сводку.

## Описание

`dsh-codemod` (ранее `dsh-plugin-upgrade`) объединяет встроенный навык агента (`plugin-upgrade`) и CLI-сканер без зависимостей (`dsh-codemod` / `dsh-plugin-upgrade-scan`): он автоматически определяет диапазон peer-версий DSH целевого плагина и направляет к одному из трёх закрытых и проверенных коридоров миграции — `legAB` (`0.1.3-alpha.1` → `0.1.5-rc.1`, 20 стыков), `legC` (`0.1.5-rc.2` → `0.1.6-alpha.2`, 5 стыков) и `legD` (`0.1.6-alpha.2` / `0.1.7` → `0.2.x`, 5 сканируемых стыков и рекомендации).

## Быстрый старт

1. Установите `dsh-codemod` как пакет навыка в профиль DSH (или запускайте CLI напрямую через `npx`):

```sh
dsh plugin --profile web add dsh-codemod
```

2. Проверьте статус подключения:

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: dsh-plugin-upgrade' -Context 0,3
```

3. Просканируйте репозиторий плагина перед обновлением:

```sh
npx dsh-codemod --repo ../my-plugin
```


### Установка из каталога DSH Desktop

Все плагины PerryLink доступны во встроенном каталоге DSH Desktop: **Каталог → Источники → Добавить источник → Вставить** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ Выбрать**. Установка по-прежнему проходит проверку подлинности npm в каталоге и требует вашего подтверждения.

## Основные возможности

- **Самомаршрутизируемый индекс коридоров (`lib/route.mjs`)**: читает `engines.dsh` и peer-диапазоны `@deepseek-ai/dsh*` целевого репозитория для выбора нужного коридора (или `--span legAB|legC|legD` вручную), никогда не смешивая чек-листы разных версий.
- **Выявление скрытых поломок**: отлавливает тихие сбои, которые пропускают `typecheck` и юнит-тесты — устаревшие линейки типов (`M1`), отсутствие `assistant/message.stream` в V3 (`S3`), удалённый голый клиентский слот `conversation` (`C1`), блокирующий последовательный слушатель `agent/created` (`E1`) и нарушение порядка регистрации в асинхронном `apply()` (`E2`).
- **Двойной формат — навык + CLI без зависимостей**: загружает `plugin-upgrade` по требованию без раздувания системного промпта; CLI завершается с кодом `1` при обнаружении любого стыка уровня `error`, готово для CI.

## Принцип работы

![Схема работы dsh-codemod](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` сначала разбирает `package.json` и `tsconfig*.json` целевого репозитория, фиксируя закрытый коридор, затем сканирует исходный код по каталогу стыков и выводит точные позиции `file:line`, карточки исправлений и пути отката.

## Команды, инструменты и интерфейсы

| Точка входа | Тип | Описание |
| :--- | :--- | :--- |
| `plugin-upgrade` | Навык агента | Загружаемая по требованию таблица маршрутизации коридоров, строгие правила и цикл проверки |
| `dsh-codemod` | CLI-команда | Сканер стыков без зависимостей (`--repo`, `--span`, `--json`, `--seams`, `--quiet`) |
| `dsh-plugin-upgrade-scan` | Псевдоним | Исторический псевдоним, указывающий на тот же сканер |

## Конфигурация

Полная конфигурация патча профиля и параметры CLI описаны в [docs/configuration.md](docs/configuration.md).

| Ключ | По умолчанию | Описание |
| :--- | :--- | :--- |
| `enabled` | `true` | Регистрировать ли встроенный навык `plugin-upgrade` |
| `skillName` | `plugin-upgrade` | Каталог навыка внутри `skillsRoot` и отображаемое имя в каталоге |
| `skillsRoot` | `./skills` | Корневая папка с `<skillName>/SKILL.md`; можно указать собственные карточки |
| `userInvocable` | `true` | Разрешить ли пользователю напрямую вызывать навык по имени |

## Границы безопасности, права и известные ограничения

- **Только чтение файловой системы**: заявлено только право `filesystem:read`; код целевого репозитория не изменяется, сетевые запросы не выполняются.
- **Границы закрытых коридоров**: охватывает `legAB`, `legC` и `legD` (сканируются `D1`–`D5`, остальные изменения 0.2 — для ручной проверки); зелёный скан — необходимое условие, но smoke-проверка на реальном хосте остаётся обязательной.
- **Не официальная сертификация**: часть семейства инструментов сообщества (см. [dsh-standards](https://github.com/PerryLink/dsh-standards)); не подключайте одновременно устаревший `dsh-plugin-upgrade` в том же профиле во избежание конфликта имени навыка.

## Совместимость

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Ноль runtime-зависимостей · Последняя проверка `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Суммарные загрузки npm: **3,043** (с 2026-11-01 по 2026-12-21, [проверка официального API](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod); официальный подсчёт npm, включая CI/зеркала/ботов)
<!-- /automd:npm-downloads -->

## Расширенное использование

- В CI запускайте `npx dsh-codemod --repo . --json scan-report.json --quiet` для получения машиночитаемого отчёта.
- Переопределите `skillsRoot` в патче профиля, чтобы использовать строгий загрузчик навыков с внутренними карточками миграции вашей команды.

## FAQ

- **Что означают коды выхода CLI?** `0` — ошибок нет, `1` — найден минимум один стык уровня `error`, `2` — ошибка аргументов или сбой сканирования.
- **Может ли он обновить сам хост DSH?** Нет, он работает только с *исходным кодом плагинов*.
- **Можно ли использовать вместе со старым `dsh-plugin-upgrade`?** Нет, оба регистрируют навык `plugin-upgrade`; удалите старый пакет и используйте `dsh-codemod`.

## Экосистема и совместимость

`dsh-codemod` входит в семейство плагинов PerryLink DSH и работает вместе с `dsh-clinic` и `dsh-test-drive`; полный каталог из 99 плагинов см. в [docs/family.md](docs/family.md).

## Разработка и лицензия

```sh
pnpm install
npm run verify
```

Лицензия: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->
