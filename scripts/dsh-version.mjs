import semver from 'semver'
import { createInterface } from 'node:readline/promises'

// Keep the development fallback pinned to the latest adapted prerelease;
// do not resolve a moving dist-tag during init.
export const DEFAULT_DSH_VERSION = '0.3.0-rc.1'

export function exactDshVersion(input) {
  const value = input.trim()
  if (value === '0.2') return '0.2.2-rc.5'
  if (value === '0.3') return DEFAULT_DSH_VERSION
  if (!semver.valid(value) || value !== semver.valid(value))
    throw new Error(`Invalid DSH version "${input}". Use 0.2, 0.3 or an exact version, e.g. ${DEFAULT_DSH_VERSION}.`)
  return value
}

export async function chooseDshVersion(value, {
  interactive = Boolean(process.stdin.isTTY && process.stdout.isTTY),
  ask = async () => {
    const terminal = createInterface({ input: process.stdin, output: process.stdout })
    try {
      return await new Promise((resolve, reject) => {
        terminal.once('close', () => resolve(''))
        terminal.question(`Target DSH version [0.3 = ${DEFAULT_DSH_VERSION}]: `)
          .then(resolve, reject)
      })
    } finally {
      terminal.close()
    }
  },
} = {}) {
  if (value !== undefined) return exactDshVersion(value)
  if (interactive) {
    let answer
    try { answer = await ask() } catch { return DEFAULT_DSH_VERSION }
    if (answer?.trim()) return exactDshVersion(answer)
  }
  return DEFAULT_DSH_VERSION
}

export function dshCompatibility(target, minimum = target) {
  target = exactDshVersion(target)
  minimum = exactDshVersion(minimum)
  if (semver.gt(minimum, target))
    throw new Error(`Minimum DSH ${minimum} exceeds target ${target}.`)
  return minimum === target ? target : `>=${minimum} <=${target}`
}
