#!/usr/bin/env node
/**
 * Published version check.
 *
 * Compares the local VERSION with the newest published tag of the starting
 * point. Read-only: it never downloads or writes.
 *
 * Usage:
 *   node scripts/check-template-version.mjs
 *
 * Exit codes:
 *   0  up to date, update available, or local ahead
 *   1  the local version cannot be determined
 *   2  the source cannot be reached or has no version tag
 */

import { existsSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const REPO = 'sanju-es/vibe-template'
const API = 'https://api.github.com'
const VERSION_FILE = 'VERSION'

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

function localVersion() {
  if (existsSync(VERSION_FILE)) {
    const raw = readFileSync(VERSION_FILE, 'utf8').trim()
    const parsed = parseVersion(raw)
    if (parsed) return { raw, ...parsed, source: VERSION_FILE }
  }
  try {
    const raw = execFileSync('git', ['describe', '--tags', '--abbrev=0'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim()
    const parsed = parseVersion(raw)
    if (parsed) return { raw, ...parsed, source: 'git tag' }
  } catch {
    // no local tag
  }
  return null
}

async function latestTag() {
  const response = await fetch(`${API}/repos/${REPO}/tags?per_page=100`, {
    headers: {
      'User-Agent': 'vibe-template-version-check',
      Accept: 'application/vnd.github+json',
    },
  })
  if (!response.ok) return null
  const tags = await response.json()
  if (!Array.isArray(tags)) return null
  const ranked = tags
    .map((tag) => ({ name: tag.name, version: parseVersion(tag.name) }))
    .filter((tag) => tag.version)
    .sort((a, b) => compare(b.version.parts, a.version.parts))
  return ranked[0] ?? null
}

if (typeof fetch !== 'function') {
  console.log('Node.js 18 or newer is required for the version check')
  process.exit(1)
}

const local = localVersion()
if (!local) {
  console.log('no local version: VERSION is missing and no tag is available')
  console.log('')
  console.log('Template: UNKNOWN')
  process.exit(1)
}

let remote
try {
  remote = await latestTag()
} catch {
  remote = null
}
if (!remote) {
  console.log(`local:  ${local.text} (${local.source})`)
  console.log('remote: unreachable or no version tag')
  console.log('')
  console.log('Template: SOURCE UNREACHABLE')
  process.exitCode = 2
} else {
  const order = compare(remote.version.parts, local.parts)
  console.log(`local:  ${local.text} (${local.source})`)
  console.log(`remote: ${remote.name} (tag)`)
  console.log('')

  if (order > 0) {
    console.log(`Template: UPDATE AVAILABLE (${local.text} -> ${remote.version.text})`)
  } else if (order < 0) {
    console.log(`Template: LOCAL AHEAD (${local.text} > ${remote.version.text})`)
  } else {
    console.log(`Template: UP TO DATE (${local.text})`)
  }
  process.exitCode = 0
}
