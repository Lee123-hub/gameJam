import { execFileSync } from 'node:child_process'
import { randomInt } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import Jam from './calendar.js'

const read = path => readFileSync(path, 'utf8')
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
const pathFor = round => 'themes/' + Jam.number(round.number) + '.json'

function surprise(rounds) {
  const quirks = ['借走星期三的', '只在梦里上班的', '拒绝落地的', '专吃回声的', '向月亮请假的',
    '永远晚到一秒的', '把重力卖掉的', '害怕许愿的', '不会隐身的', '倒着长大的', '假装是岛的', '偷偷养龙的']
  const things = ['飞翔罐头', '末班电梯', '口袋星球', '流浪城堡', '幽灵邮差', '自动售货机',
    '影子裁缝', '云朵牧羊人', '时间小偷', '深海灯塔', '天气预报员', '黑洞旅馆', '迷路指南针', '喷火雪人']
  const seeds = ['不可能逃脱', '明天禁止存档', '每跳一次就少一颗星', '请勿唤醒这座城', '令人讨厌的飞翔罐头',
    '最后一扇门通向昨天', '地板决定离家出走', '只有反派能暂停', '你的影子先到终点', '别让太阳掉进海里']
  const used = new Set(rounds.map(r => r.theme))
  const options = [...seeds, ...quirks.flatMap(a => things.map(b => a + b))].filter(t => !used.has(t))
  if (!options.length) throw Error('主题池已用完，请传入新主题')
  return options[randomInt(options.length)]
}

function replaceBlock(file, pattern, block) {
  const old = read(file)
  if (!pattern.test(old)) throw Error(file + ' 缺少自动更新标记')
  const updated = old.replace(pattern, () => block)
  if (updated !== old) writeFileSync(file, updated)
}

function publish(rounds) {
  const last = rounds.at(-1)
  if (!last) return
  const id = Jam.number(last.number)
  const next = Jam.windowAt(Date.parse(last.start)).next
  const note = last.closed
    ? `第 ${id} 期「${last.theme}」已结算。第 ${Jam.number(last.number + 1)} 期主题生成中，预计 ${Jam.china(next)}（UTC+8）公布。暂不接收投稿。`
    : `第 ${id} 期主题「${last.theme}」。开放时间为 ${Jam.china(Date.parse(last.start))} 至 ${Jam.china(Date.parse(last.end))}（UTC+8）。\n\n本期入口为 \`<成员名>/${id}/index.html\`。请将游戏和资源全部放在 \`<成员名>/${id}/\` 下。`
  replaceBlock('AGENTS.md', /<!-- jam:start -->[\s\S]*?<!-- jam:end -->/,
    '<!-- jam:start -->\n' + note + '\n<!-- jam:end -->')
  const data = JSON.stringify(rounds).replaceAll('<', '\\u003c')
  replaceBlock('index.html', /<script id="rounds" type="application\/json">[\s\S]*?<\/script>/,
    '<script id="rounds" type="application/json">' + data + '</script>')
}

export function copyGame(commit, player, id, directory, include = () => true) {
  const base = player + '/' + id + '/'
  const files = git('ls-tree', '-rz', commit, '--', base).split('\0').filter(Boolean).map(row => {
    const tab = row.indexOf('\t')
    const [mode, , hash] = row.slice(0, tab).split(' ')
    const name = row.slice(tab + 1).slice(base.length)
    return { mode, hash, name }
  })
  const entry = files.find(f => f.name === 'index.html')
  if (!entry) return
  // Never follow symlinks or run a submitted build. Copy immutable Git blobs.
  if (files.some(f => !/^100(644|755)$/.test(f.mode) || /\\|(^|\/)\.{1,2}(\/|$)/.test(f.name))) {
    console.warn(player, '含链接、子模块或无效路径，未收录')
    return
  }
  const html = git('cat-file', 'blob', entry.hash).replace(/<!--[\s\S]*?-->/g, '').trim()
  if (!html) return
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1].replace(/\s+/g, ' ').trim().slice(0, 80)
  for (const { hash, name } of files) {
    if (!include(name)) continue
    const dest = directory + '/' + name
    mkdirSync(dirname(dest), { recursive: true })
    const blob = execFileSync('git', ['cat-file', 'blob', hash], { maxBuffer: 128 * 1024 * 1024 })
    writeFileSync(dest, blob, { flag: 'wx' })
  }
  return { player, title: title || player + ' 的游戏' }
}

function settle(round) {
  if (git('rev-parse', '--is-shallow-repository').trim() !== 'false') throw Error('结算需要完整 Git 历史')
  const cutoff = Date.parse(round.end)
  // Skip late commits even if the job starts late. Use main's merge time, not a side branch's author time.
  const row = git('rev-list', '--first-parent', '--timestamp', 'HEAD').trim().split('\n')
    .find(line => Number(line.split(' ')[0]) * 1000 <= cutoff)
  if (!row) throw Error('截止时间之前没有可用的主线提交')
  const [stamp, commit] = row.split(' ')
  if (Number(stamp) * 1000 < Date.parse(round.start)) throw Error('找不到本期开期提交，请检查主分支与系统时间')
  const id = Jam.number(round.number)
  round.games = Jam.members.map(player => copyGame(commit, player, id, 'themes/' + id + '/' + player)).filter(Boolean)
  round.commit = commit
  round.closed = true
  writeFileSync(pathFor(round), JSON.stringify(round, null, 2) + '\n')
  console.log('已结算', id, commit, round.games.length, '个作品')
}

export function run(action, now = Date.now(), theme) {
  if (!['open', 'close'].includes(action)) throw Error('用法: node themes/system/jam.mjs open [主题] | close')
  if (git('branch', '--show-current').trim() !== 'main') throw Error('请在 main 的干净工作副本执行')
  if (git('status', '--porcelain').trim()) throw Error('工作区有未提交的修改，请使用干净的独立克隆')
  const rounds = readdirSync('themes').filter(f => /^\d{3,}\.json$/.test(f))
    .map(f => JSON.parse(read('themes/' + f))).sort((a, b) => a.number - b.number)
  const last = rounds.at(-1)
  // Organizer-approved one-off round 002: open during the otherwise off week.
  const bonusStart = Date.parse('2026-12-27T16:25:18+08:00')
  const bonusEnd = Date.parse('2027-01-02T18:00:00+08:00')
  const bonus = action === 'open' && last?.number === 1 && last.closed &&
    theme?.trim() === '会逃跑的行李箱' && now >= bonusStart && now < bonusEnd
  const { start, end } = bonus ? { start: bonusStart, end: bonusEnd } : Jam.windowAt(now)
  if (last && !last.closed && now >= Date.parse(last.end)) settle(last)
  if (action === 'open' && now >= Jam.first && now < end && (!last || Date.parse(last.start) < start)) {
    const number = (last?.number || 0) + 1
    const id = Jam.number(number)
    const topic = theme?.trim() || surprise(rounds)
    if (!/^[\p{L}\p{N} ，。！、？]{1,24}$/u.test(topic) || rounds.some(r => r.theme === topic)) {
      throw Error('请使用 1 至 24 字、不重复的短主题')
    }
    const round = { number, theme: topic, start: new Date(start).toISOString(), end: new Date(end).toISOString(), closed: false, games: [] }
    for (const member of Jam.members) {
      const dir = member + '/' + id
      mkdirSync(dir, { recursive: true })
      if (!existsSync(dir + '/index.html')) writeFileSync(dir + '/index.html', '', { flag: 'wx' })
    }
    writeFileSync(pathFor(round), JSON.stringify(round, null, 2) + '\n', { flag: 'wx' })
    rounds.push(round)
    console.log('已开放', id, topic)
  }
  publish(rounds)
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.chdir(fileURLToPath(new URL('../../', import.meta.url)))
  run(process.argv[2], Date.now(), process.argv[3])
}
