#!/usr/bin/env node
/**
 * Install or sync this skill into a DSH skills directory.
 *
 * Usage:
 *   node scripts/install.mjs [--user | --project | --dest <dir>] [--check] [--dry-run] [--link] [--clean]
 *
 *   --user       ~/.dsh/skills/dsh-official-ui（默认）
 *   --project    <当前目录>/.dsh/skills/dsh-official-ui
 *   --dest <dir> 指定目标目录
 *   --check      只比较，不写入；落后或缺失时返回 1
 *   --dry-run    只打印计划，不写入
 *   --link       用符号链接/junction 指向本仓库（开发用）
 *   --clean      先删除目标目录再复制（避免残留旧文件）
 *
 * Exit codes: 0 ok, 1 check mismatch, 2 bad usage.
 */

import { createHash } from 'node:crypto'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SKILL_NAME = 'dsh-official-ui'
const SKIP_TOP = new Set(['.git', '.dsh', 'node_modules', '.github', '.gitignore', '.gitattributes', 'package.json', '.dsh-ui-check.json'])
const SKIP_ANY = new Set(['node_modules', '.git', '.DS_Store'])

const HELP = `
dsh-official-ui install

  --user       安装到 ~/.dsh/skills/${SKILL_NAME}（默认）
  --project    安装到 <当前目录>/.dsh/skills/${SKILL_NAME}
  --dest <dir> 指定目标目录（与 --user/--project 互斥）
  --check      只校验已安装副本，不写入；落后或缺失返回 1
  --dry-run    只打印计划
  --link       用符号链接/junction 指向仓库（开发时改完即生效）
  --clean      先清空目标目录再复制
  --help       显示帮助
`

function parseArgs(argv) {
  const opts = { mode: '', dest: '', check: false, dryRun: false, link: false, clean: false, help: false }
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '--help' || arg === '-h') opts.help = true
    else if (arg === '--user') opts.mode = 'user'
    else if (arg === '--project') opts.mode = 'project'
    else if (arg === '--dest') opts.dest = argv[++i] ?? ''
    else if (arg.startsWith('--dest=')) opts.dest = arg.slice(7)
    else if (arg === '--check') opts.check = true
    else if (arg === '--dry-run') opts.dryRun = true
    else if (arg === '--link') opts.link = true
    else if (arg === '--clean') opts.clean = true
    else return { error: '未知参数: ' + arg }
  }
  if (opts.dest && opts.mode) return { error: '--dest 不能与 --user/--project 同时使用' }
  return opts
}

function walk(root, skip) {
  const out = []
  const visit = (dir) => {
    let entries = []
    try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return }
    for (const entry of entries) {
      if (SKIP_ANY.has(entry.name)) continue
      const path = join(dir, entry.name)
      const rel = relative(root, path)
      if (skip.has(rel.split(sep)[0])) continue
      if (entry.isDirectory()) visit(path)
      else if (entry.isFile()) out.push(rel)
    }
  }
  visit(root)
  return out.sort()
}

function hashFile(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

function resolveDest(opts) {
  if (opts.dest) return resolve(opts.dest)
  if (opts.mode === 'project') return join(process.cwd(), '.dsh', 'skills', SKILL_NAME)
  return join(homedir(), '.dsh', 'skills', SKILL_NAME)
}

function check(target) {
  if (!existsSync(target)) {
    process.stdout.write('未安装: ' + target + '\n')
    return 1
  }
  const sourceFiles = walk(repoRoot, SKIP_TOP)
  const targetSet = new Set(walk(target, new Set()))
  const missing = []
  const outdated = []
  for (const rel of sourceFiles) {
    const path = join(target, rel)
    if (!targetSet.has(rel)) { missing.push(rel); continue }
    if (hashFile(join(repoRoot, rel)) !== hashFile(path)) outdated.push(rel)
  }
  const extra = [...targetSet].filter((rel) => !sourceFiles.includes(rel))

  if (missing.length === 0 && outdated.length === 0 && extra.length === 0) {
    process.stdout.write('已是最新: ' + target + '\n')
    return 0
  }
  const preview = (list) => list.slice(0, 10).join('\n    ') + (list.length > 10 ? '\n    …还有 ' + (list.length - 10) + ' 个' : '')
  if (missing.length) process.stdout.write('缺失 ' + missing.length + ' 个文件:\n    ' + preview(missing) + '\n')
  if (outdated.length) process.stdout.write('落后 ' + outdated.length + ' 个文件:\n    ' + preview(outdated) + '\n')
  if (extra.length) process.stdout.write('目标端多出 ' + extra.length + ' 个文件（--clean 可清理）:\n    ' + preview(extra) + '\n')
  process.stdout.write('提示：重新运行安装命令即可同步。\n')
  return 1
}

function install(target, opts) {
  const plan = [
    '源目录: ' + repoRoot,
    '目标:   ' + target,
    '方式:   ' + (opts.link ? '符号链接' : opts.clean ? '清空后复制' : '覆盖复制'),
  ]
  if (opts.dryRun) {
    process.stdout.write(plan.join('\n') + '\n（dry-run，未写入）\n')
    return 0
  }
  if (opts.link) {
    if (existsSync(target)) {
      process.stderr.write('目标已存在: ' + target + '（先用 --clean 删除，或换 --dest）\n')
      return 2
    }
    mkdirSync(dirname(target), { recursive: true })
    symlinkSync(repoRoot, target, process.platform === 'win32' ? 'junction' : 'dir')
    process.stdout.write(plan.join('\n') + '\n完成。\n')
    return 0
  }
  if (opts.clean && existsSync(target)) rmSync(target, { recursive: true, force: true })
  mkdirSync(target, { recursive: true })
  // Copy top-level entries one by one: `--project` installs into <repo>/.dsh,
  // and fs.cpSync refuses to copy a directory into its own subdirectory.
  for (const entry of readdirSync(repoRoot, { withFileTypes: true })) {
    if (SKIP_TOP.has(entry.name)) continue
    const from = join(repoRoot, entry.name)
    if (target === from || target.startsWith(from + sep)) continue
    cpSync(from, join(target, entry.name), { recursive: true, force: true })
  }
  process.stdout.write(plan.join('\n') + '\n完成。DSH 会在下一次模型步骤自动发现，无需重启。\n')
  return 0
}

function main() {
  const opts = parseArgs(process.argv.slice(2))
  if (opts.error) {
    process.stderr.write(opts.error + '\n\n' + HELP)
    return 2
  }
  if (opts.help) { process.stdout.write(HELP); return 0 }
  const target = resolveDest(opts)
  if (opts.check) return check(target)
  return install(target, opts)
}

process.exitCode = main()
