# dsh-codemod

**Skill de atualização para autores de plugins e scanner de costuras sem dependências para DeepSeek Harness — um índice de corredores que roteia migrações de `0.1.x` até `0.2.x`.**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![npm version](https://img.shields.io/npm/v/dsh-codemod)](https://www.npmjs.com/package/dsh-codemod) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-codemod/ci.yml?branch=main&label=CI)](https://github.com/PerryLink/dsh-codemod/actions) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-codemod?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-codemod?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-c71d23?logo=gitee)](https://gitee.com/perrylink/dsh-codemod)

> Aviso de consolidação de ferramentas: esta CLI foi consolidada na CLI unificada de desenvolvedores `dsh-dev` (prefira `npx dsh-dev codemod` em novos fluxos); este pacote continua disponível para retrocompatibilidade.

![dsh-codemod real terminal output of pnpm test](docs/assets/dsh-codemod-hero-en-dark.png)

*Captura real: saída de terminal do `pnpm test` verificando o scanner de corredores `dsh-codemod` e os cartões de skill.*

## Visão geral

`dsh-codemod` (antigo `dsh-plugin-upgrade`) oferece uma skill de agente (`plugin-upgrade`) e um scanner CLI sem dependências (`dsh-codemod` / `dsh-plugin-upgrade-scan`) que detecta a faixa peer DSH declarada de um plugin e o roteia para um de três corredores fechados baseados em evidências: `legAB` (`0.1.3-alpha.1` → `0.1.5-rc.1`, 20 costuras), `legC` (`0.1.5-rc.2` → `0.1.6-alpha.2`, 5 costuras) e `legD` (`0.1.6-alpha.2` / `0.1.7` → `0.2.x`, 5 costuras escaneadas mais notas consultivas).

## Início rápido

1. Instale `dsh-codemod` como skill de pacote de perfil DSH (ou execute a CLI diretamente com `npx`):

```sh
dsh plugin --profile web add dsh-codemod
```

2. Verifique a linha montada:

```sh
dsh --profile web --dump-config | grep -A3 'id: dsh-plugin-upgrade'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: dsh-plugin-upgrade'
```

3. Escaneie um repositório de plugin no terminal:

```sh
npx dsh-codemod --repo ../my-plugin
```

## Principais recursos

- **Índice de corredores com auto-roteamento (`lib/route.mjs`)**: lê `engines.dsh` e faixas peer `@deepseek-ai/dsh*` do repositório alvo (ou aceita `--span legAB|legC|legD`) sem misturar catálogos distintos.
- **Detecção de quebras silenciosas**: captura falhas que passam no `typecheck` e nos testes unitários — linhas de tipos antigas (`M1`), ausência de `assistant/message.stream` V3 (`S3`), slot cliente `conversation` removido (`C1`), listeners `agent/created` em série (`E1`) e ordem de registro assíncrono em `apply()` (`E2`).
- **Entrega dupla (Skill + CLI sem dependências)**: monta a skill `plugin-upgrade` sem inchar o prompt de sistema e fornece uma CLI pronta para CI que sai com código `1` diante de qualquer acerto de severidade `error`.

## Como funciona

![dsh-codemod workflow diagram](docs/assets/dsh-codemod-flow.svg)

`dsh-codemod` inspeciona `package.json` e `tsconfig*.json` para selecionar o corredor fechado (`legAB`, `legC` ou `legD`), varre os arquivos fonte buscando o catálogo exato de costuras daquele corredor e relata ocorrências `file:line` junto ao cartão de migração e passos de reversão correspondentes.

## Comandos, ferramentas e interface

| Entrada | Tipo | Descrição |
| :--- | :--- | :--- |
| `plugin-upgrade` | Skill de agente | Tabela de roteamento de corredores, regras rígidas e ciclo de correção/verificação carregado sob demanda |
| `dsh-codemod` | Binário CLI | Scanner de costuras sem dependências (`--repo`, `--span`, `--json`, `--seams`, `--quiet`) |
| `dsh-plugin-upgrade-scan` | Alias CLI legado | Alias retrocompatível apontando para o mesmo ponto de entrada do scanner |

## Configuração

Opções completas de patch de perfil e flags CLI estão documentadas em [docs/configuration.md](docs/configuration.md).

| Chave | Padrão | Descrição |
| :--- | :--- | :--- |
| `enabled` | `true` | Registra a skill empacotada `plugin-upgrade` |
| `skillName` | `plugin-upgrade` | Subdiretório sob `skillsRoot` a registrar no catálogo de skills |
| `skillsRoot` | `./skills` | Diretório raiz contendo `<skillName>/SKILL.md` |
| `userInvocable` | `true` | Permite invocação humana direta além da invocação pelo modelo |

## Limites de segurança, permissões e limitações conhecidas

- **Varredura somente leitura do sistema de arquivos**: permissão declarada `filesystem:read`; nunca altera repositórios automaticamente e nunca faz chamadas de rede.
- **Escopo de corredores fechados**: cobre `legAB`, `legC` e `legD` (`D1`–`D5` escaneados; demais mudanças 0.2 listadas como consultivas). Uma varredura limpa é necessária, mas não suficiente — a validação final ainda exige smoke test em host real.
- **Não é certificação oficial**: ferramenta comunitária alinhada a [dsh-standards](https://github.com/PerryLink/dsh-standards); nunca monte o pacote aposentado `dsh-plugin-upgrade` junto com `dsh-codemod` no mesmo perfil.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Zero dependências de execução · Última verificação em `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **3,043** (2026-11-01 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-01:2026-12-21/dsh-codemod); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- Gere artefatos de CI legíveis por máquina com `npx dsh-codemod --repo . --json scan-report.json --quiet`.
- Aponte `skillsRoot` para um diretório customizado no patch de perfil para reutilizar o carregador com seus próprios cartões internos de migração.

## FAQ

- **Quais códigos de saída a CLI retorna?** `0` sem acertos de severidade error, `1` se alguma costura de severidade error corresponder e `2` para erros de uso ou varredura.
- **Ela atualiza minha instalação do host DSH?** Não; ela escaneia e orienta atualizações do *código-fonte de plugins*.
- **Por que não manter `dsh-plugin-upgrade` instalado também?** Ambos registram o nome de skill `plugin-upgrade`, causando colisão; `dsh-codemod` o substitui.

## Ecossistema e interoperabilidade

`dsh-codemod` faz parte da família de plugins PerryLink DSH e combina com `dsh-clinic` e `dsh-test-drive` para atualizações completas de plugins. Veja [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins.

## Desenvolvimento e licença

```sh
pnpm install
npm run verify
```

Licença: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-codemod) · [Gitee](https://gitee.com/perrylink/dsh-codemod) · [npm](https://www.npmjs.com/package/dsh-codemod)
<!-- /automd:footer -->
