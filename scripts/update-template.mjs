#!/usr/bin/env node
/**
 * Published version update.
 *
 * Clones the requested tag into a temporary directory, verifies its VERSION and
 * copies the working tree over the current starting point. It never copies the
 * clone .git, never touches an initialized project, and refuses a folder that
 * already carries a Git history.
 *
 * Usage:
 *   node scripts/update-template.mjs --to v2.2.0 --yes
 *   node scripts/update-template.mjs --to v2.2.0 --dry-run
 *
 * Exit codes:
 *   0  updated, or would update with --dry-run
 *   1  refused or failed
 *   2  the source cannot be reached
 */

import { execFileSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const ROOT = process.cwd()
const REPO_URL = 'https://github.com/sanju-es/vibe-template.git'
const VERSION_FILE = 'VERSION'
const STATE_FILE = '.opencode/bootstrap/state.json'

const args = process.argv.slice(2)
function arg(name) {
  const i = args.indexOf(name)
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : null
}

const to = arg('--to')
const yes = args.includes('--yes')
const dryRun = args.includes('--dry-run')
let temp = null

function cleanup() {
  if (temp && existsSync(temp)) rmSync(temp, { recursive: true, force: true })
}

function stop(message, code = 1) {
  cleanup()
  console.log('')
  console.log(`Template: REFUSED — ${message}`)
  process.exit(code)
}

function git(...cmd) {
  return execFileSync('git', cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

function gitOk(...cmd) {
  try {
    git(...cmd)
    return true
  } catch {
    return false
  }
}

function parseVersion(value) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)$/.exec(String(value ?? '').trim())
  return m ? { text: m.slice(1, 4).join('.'), parts: m.slice(1, 4).map(Number) } : null
}

function compare(a, b) {
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) return a[i] - b[i]
  }
  return 0
}

if (!to) stop('usage: --to vX.Y.Z')
const target = parseVersion(to)
if (!target) stop(`--to must look like v2.2.0, got "${to}"`)
if (!yes && !dryRun) stop('pass --yes to replace files')

// 1. Only a pending starting point.
if (!existsSync(STATE_FILE)) stop('state.json not found: this is not a starting point')
let state
try {
  state = readFileSync(STATE_FILE, 'utf8')
  if (JSON.parse(state).status !== 'pending') stop('the project is already initialized')
} catch {
  stop('state.json is not readable')
}

// 2. A Git history is a conflict, not a starting point.
if (existsSync('.git')) {
  if (gitOk('rev-parse', '--verify', 'HEAD')) {
    stop('this folder already has a Git history; use a clean copy or remove .git')
  }
  if (gitOk('remote')) {
    for (const name of git('remote').split(/\r?\n/).filter(Boolean)) {
      const url = git('remote', 'get-url', name)
      if (/vibe-template/i.test(url)) stop(`remote ${name} points to the starting point repository`)
    }
  }
}

const current = existsSync(VERSION_FILE) ? parseVersion(readFileSync(VERSION_FILE, 'utf8').trim()) : null
if (current && compare(target.parts, current.parts) <= 0) {
  stop(`the target ${to} is not newer than the current ${current.text}`)
}

console.log(`current: ${current ? current.text : 'unknown'}`)
console.log(`target:  ${to}`)
if (dryRun) {
  console.log('')
  console.log(
    `Template: WOULD UPDATE ${current ? current.text : 'unknown'} -> ${target.text} (dry run, nothing written)`
  )
  process.exit(0)
}

// 3. Download the tag outside the project.
temp = mkdtempSync(join(tmpdir(), 'vibe-template-'))
try {
  execFileSync('git', ['clone', '--depth', '1', '--branch', to, REPO_URL, temp], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 120_000,
  })
} catch {
  stop(`the source cannot be reached: ${REPO_URL}`, 2)
}

const downloadedFile = join(temp, VERSION_FILE)
if (!existsSync(downloadedFile)) stop(`the tag ${to} has no ${VERSION_FILE} file`)
const downloaded = readFileSync(downloadedFile, 'utf8').trim()
if (parseVersion(downloaded)?.text !== target.text) {
  stop(`the tag ${to} says ${downloaded} in ${VERSION_FILE}`)
}

// 4. Replace the starting files, keep the owner state and extra files.
const entries = readdirSync(temp, { withFileTypes: true }).sort((a, b) => {
  if (a.name === '.opencode') return 1
  if (b.name === '.opencode') return -1
  return a.name.localeCompare(b.name)
})
try {
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue
    cpSync(join(temp, entry.name), join(ROOT, entry.name), { recursive: true, force: true })
  }
  writeFileSync(STATE_FILE, state)
} catch (error) {
  stop(`the files cannot be replaced: ${error.message}`)
}

cleanup()
console.log('')
console.log(`Template: UPDATED ${current ? current.text : 'unknown'} -> ${downloaded}`)
console.log('Restart OpenCode and send "inicializar proyecto" again.')
process.exit(0)
