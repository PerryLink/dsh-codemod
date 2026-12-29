#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
/**
 * CLI wrapper for the corridor-index router (one package, several closed corridors).
 *
 * Usage:
 *   node scripts/scan-0.1.5.mjs [--repo <path>] [--span legF|legE|legD|legC|legAB|<span>] [--json <out.json>] [--seams E1,E3] [--quiet]
 *   npx dsh-codemod --repo <path> [--span legF]
 *
 * Routes 0.2.3+ / 0.3.x / 0.4.x bands (or explicit --span legE / legF) to the
 * read-only v2 scanners; routes legacy 0.1.x / 0.2.0-0.2.2 bands to the closed
 * CORRIDORS catalogs. Nothing here reaches the network or mutates target files.
 *
 * Exit codes: 0 = no error-severity hit, 1 = at least one error-severity hit,
 *             2 = usage or scan failure.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import {
  resolveCorridor,
  resolveModernCorridor,
  spanFromArgv,
  repoFromArgv,
  withoutSpanArgv,
  loadCatalog,
} from '../lib/route.mjs'

const argv = process.argv.slice(2)
for (let i = 0; i < argv.length; i++) {
  if ((argv[i] === '--span' || argv[i] === '--repo') && (argv[i + 1] === undefined || argv[i + 1].startsWith('--'))) {
    console.error(`missing value for ${argv[i]}`)
    process.exit(2)
  }
}

/** @param {string} rootDir */
function collectScannableFiles(rootDir) {
  /** @type {{ path: string, content: string }[]} */
  const out = []
  const skip = new Set(['node_modules', '.git', 'dist', 'lib', 'coverage', '.tmp'])
  /** @param {string} dir @param {number} [depth] */
  const walk = (dir, depth = 0) => {
    if (depth > 6) return
    /** @type {import('node:fs').Dirent[]} */
    let entries = []
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const ent of entries) {
      if (skip.has(ent.name)) continue
      const full = path.join(dir, ent.name)
      if (ent.isDirectory()) walk(full, depth + 1)
      else if (ent.isFile() && (ent.name === 'package.json' || /\.(?:ts|tsx|mts|js|mjs|cjs)$/u.test(ent.name))) {
        try {
          if (statSync(full).size <= 512 * 1024) {
            out.push({ path: path.relative(rootDir, full).replace(/\\/g, '/'), content: readFileSync(full, 'utf8') })
          }
        } catch {}
      }
    }
  }
  walk(rootDir)
  return out
}

const repoDir = repoFromArgv(argv)
const span = spanFromArgv(argv)
const modern = resolveModernCorridor({ repoDir, span })

if (modern) {
  const targetDir = path.resolve(repoDir || process.cwd())
  const mod = await import(new URL(modern.catalog, import.meta.url).href)
  const scanFn = modern.id === 'legF' ? mod.scanLegFSeamsReadOnly : mod.scanLegESeamsReadOnly
  const result = scanFn(collectScannableFiles(targetDir))
  if (!argv.includes('--quiet')) {
    process.stderr.write(`corridor: ${modern.id} (${modern.span}) -> ${modern.catalog} [readonly]\n`)
  }
  const jsonIdx = argv.indexOf('--json')
  if (jsonIdx >= 0) {
    const outPath = argv[jsonIdx + 1]
    const payload = JSON.stringify(result, null, 2) + '\n'
    if (outPath && !outPath.startsWith('--')) writeFileSync(outPath, payload, 'utf8')
    else process.stdout.write(payload)
  } else {
    console.log(`${modern.id} (${modern.span}): ${result.findings.length} finding(s) in ${targetDir}`)
    for (const f of result.findings) {
      console.log(`  ${f.ruleId} ${f.file}:${f.line} - ${f.message}`)
    }
  }
  process.exit(result.findings.length > 0 ? 1 : 0)
}

const corridor = resolveCorridor({ repoDir, span })
const catalog = await loadCatalog(corridor)

if (!argv.includes('--quiet')) {
  process.stderr.write(`corridor: ${corridor.id} (${corridor.span}) -> ${corridor.catalog}\n`)
}

process.exit(catalog.main(withoutSpanArgv(argv)))
