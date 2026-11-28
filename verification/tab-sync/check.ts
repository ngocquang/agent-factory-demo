import { execFile } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

const TLC_VERSION = 'TLC2 Version 2.19 of 08 August 2024'
const JAR = process.env.TLA2TOOLS_JAR ?? join(homedir(), '.local/lib/tla/tla2tools.jar')
const SPEC = new URL('./TabSync.tla', import.meta.url).pathname
const KNOWN = new URL('./known-findings.json', import.meta.url)

type Browser = { readonly sharedRead: boolean; readonly renderBetweenEvents: boolean }
type Rule = 'NoStaleEcho' | 'NoLostChange' | 'Converge'
type Run = { readonly name: string; readonly browser: Browser; readonly rule: Rule }
type Outcome = { readonly run: Run; readonly verdict: 'pass' | 'violated'; readonly output: string; readonly states: string }

const BROWSERS: Record<string, Browser> = {
  'fifo-cache': { sharedRead: false, renderBetweenEvents: false },
  'render-between-events': { sharedRead: false, renderBetweenEvents: true },
  'shared-read': { sharedRead: true, renderBetweenEvents: false },
}
const RULES: readonly Rule[] = ['NoStaleEcho', 'NoLostChange', 'Converge']
const RUNS: readonly Run[] = Object.entries(BROWSERS).flatMap(([browserName, browser]) =>
  RULES.map((rule) => ({ name: browserName + ': ' + rule, browser, rule })),
)

function config(run: Run): string {
  return [
    'SPECIFICATION Spec',
    'CONSTANTS',
    '  Tabs = {"A", "B"}',
    '  Writers = {"A"}',
    '  MaxChanges = 3',
    '  SharedRead = ' + String(run.browser.sharedRead).toUpperCase(),
    '  RenderBetweenEvents = ' + String(run.browser.renderBetweenEvents).toUpperCase(),
    'INVARIANT TypeOK',
    (run.rule === 'Converge' ? 'PROPERTY ' : 'INVARIANT ') + run.rule,
    '',
  ].join('\n')
}

function trace(output: string): string[] {
  const start = output.search(/Error: The (behavior up to this point is|following behavior constitutes a counter-example):/)
  if (start === -1) return []
  const blocks = output.slice(start).split(/\n(?=State \d+:|Back to state \d+)/).slice(1)
  let previous = new Map<string, string>()
  return blocks.map((block) => {
    const [head, ...lines] = block.trim().split('\n')
    const title = head.replace(/ line \d+, col \d+ to line \d+, col \d+ of module TabSync/, '').replace(/[<>]/g, '')
    const values = new Map<string, string>()
    for (const line of lines) {
      const match = /^\/\\ (\w+) = (.*)$/.exec(line.trim())
      if (match !== null) values.set(match[1], match[2])
    }
    const changed = [...values].filter(([key, value]) => key !== 'view' && key !== 'lastWrite' && previous.get(key) !== value)
    if (values.size > 0) previous = values
    return title + (changed.length === 0 ? '' : '   ' + changed.map(([key, value]) => key + ' = ' + value).join(', '))
  })
}

async function check(run: Run, dir: string, index: number): Promise<Outcome> {
  const runDir = join(dir, String(index))
  const cfg = join(runDir, 'TabSync.cfg')
  const spec = join(runDir, 'TabSync.tla')
  mkdirSync(runDir)
  copyFileSync(SPEC, spec)
  writeFileSync(cfg, config(run))
  const args = ['-Djava.io.tmpdir=' + runDir, '-XX:+UseParallelGC', '-Xmx512m', '-cp', JAR, 'tlc2.TLC', '-workers', '1', '-metadir', join(runDir, 'states'), '-config', cfg, spec]
  const { stdout, stderr } = await promisify(execFile)('java', args, { maxBuffer: 64 * 1024 * 1024 }).catch((error: { stdout?: string; stderr?: string }) => ({ stdout: error.stdout ?? '', stderr: (error.stderr ?? '') + String(error) }))
  if (!stdout.includes(TLC_VERSION)) console.log('warning: ' + run.name + ' did not run on ' + TLC_VERSION)
  const states = /(\d[\d,]*) distinct states found/.exec(stdout)?.[1] ?? '?'
  if (stdout.includes('Model checking completed. No error has been found.')) return { run, verdict: 'pass', output: stdout, states }
  if (/Error: (Invariant \w+ is violated|Temporal properties were violated)/.test(stdout)) return { run, verdict: 'violated', output: stdout, states }
  throw new Error(run.name + ': TLC did not finish the check (jar: ' + JAR + ')\n' + stdout + stderr)
}

if (!existsSync(JAR)) throw new Error('tla2tools.jar not found at ' + JAR + '. Set TLA2TOOLS_JAR to its path.')
const dir = mkdtempSync(join(tmpdir(), 'tab-sync-'))
const started = Date.now()
const outcomes = await Promise.all(RUNS.map((run, index) => check(run, dir, index)))
rmSync(dir, { recursive: true, force: true })

const known: string[] = JSON.parse(readFileSync(KNOWN, 'utf8'))
console.log('bounds: tabs A and B, only A takes changes, 3 changes, TLC ' + TLC_VERSION + ', ' + (Date.now() - started) + ' ms')
let fresh = 0
for (const { run, verdict, output, states } of outcomes) {
  const isKnown = known.includes(run.name)
  const tag = verdict === 'pass' ? (isKnown ? 'GONE ' : 'PASS ') : isKnown ? 'KNOWN' : 'NEW  '
  if (tag === 'NEW  ') fresh += 1
  console.log('\n' + tag + ' ' + run.name + '   (' + states + ' distinct states)')
  if (verdict === 'violated') for (const line of trace(output)) console.log('  ' + line)
}
console.log(fresh === 0 ? '\nPASS: no new violation' : '\nFAIL: ' + fresh + ' new violation(s)')
process.exitCode = fresh === 0 ? 0 : 1
