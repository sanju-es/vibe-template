#!/usr/bin/env node
/**
 * Local prerequisites for the starting point.
 *
 * Checks only the tools the starting point needs to run: the OpenCode session,
 * Node.js, Git and write access to the folder. Python and npm are reported as
 * conditional because they are needed only when the visual system module runs.
 *
 * Usage:
 *   node scripts/check-prerequisites.mjs
 *
 * Read-only except for one temporary file used to prove write access.
 * Exit codes:
 *   0  every required tool is present
 *   1  a required tool is missing
 */

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
const rows = []

function commandVersion(command, args) {
  try {
    const output = execFileSync(command, args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 10_000,
    }).trim()
    return output.split(/\r?\n/)[0] ?? ''
  } catch {
    return null
  }
}

function add(tool, required, found, note) {
  rows.push({ tool, required, found, note })
}

// Node.js, running this script.
const nodeVersion = process.versions.node
const nodeParts = nodeVersion.split('.').map(Number)
const nodeOk = nodeParts[0] > 18 || (nodeParts[0] === 18 && nodeParts[1] >= 0)
add('Node.js', true, nodeVersion, nodeOk ? 'ok' : '18 or newer is required')

// Git.
const gitVersion = commandVersion('git', ['--version'])
add('Git', true, gitVersion ?? 'absent', gitVersion ? 'ok' : 'install Git')

// OpenCode session: the environment variable or the bootstrap agent file.
const session = process.env.OPENCODE_SESSION_ID
const opencode = session
  ? 'session'
  : existsSync(join(ROOT, '.opencode', 'agents', 'bootstrap.md'))
    ? 'starting point'
    : 'absent'
add('OpenCode', true, opencode, opencode === 'absent' ? 'run this inside OpenCode' : 'ok')

// Write access: one temporary directory inside the folder.
let writable = 'ok'
let probe = null
try {
  probe = mkdtempSync(join(ROOT, '.tmp-prereq-'))
  writeFileSync(join(probe, 'probe'), 'ok')
} catch {
  writable = 'not writable'
} finally {
  if (probe) rmSync(probe, { recursive: true, force: true })
}
add('Write', true, writable, writable === 'ok' ? 'ok' : 'the folder must be writable')

// Conditional tools.
const python = commandVersion('python', ['--version']) ?? commandVersion('python3', ['--version'])
add('Python', false, python ?? 'absent', python ? 'ok' : 'needed before the visual stage')

const npm = commandVersion('npm', ['--version'])
add('npm', false, npm ?? 'absent', npm ? 'ok' : 'needed to install the visual skill')

// Report.
const width = Math.max(...rows.map((row) => row.tool.length), 10)
console.log(`${'Tool'.padEnd(width)}  Required  Found${' '.repeat(10)}Note`)
for (const row of rows) {
  console.log(
    `${row.tool.padEnd(width)}  ${(row.required ? 'yes' : 'no').padEnd(8)}  ${row.found.padEnd(14)}  ${row.note}`
  )
}
const missing = rows.filter((row) => row.required && row.note !== 'ok')
console.log('')
console.log(`Prerequisites: ${missing.length === 0 ? 'PASS' : `MISSING (${missing.length})`}`)
process.exit(missing.length === 0 ? 0 : 1)
