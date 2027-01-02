import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import Jam from './calendar.js'
import { run } from './jam.mjs'

const open = Date.parse('2026-12-21T08:00:00+08:00')
const deadline = Date.parse('2026-12-26T18:00:00+08:00')
const restMonday = Date.parse('2026-12-28T08:00:00+08:00')
const restSaturday = Date.parse('2027-01-02T18:00:00+08:00')
const next = Date.parse('2027-01-11T08:00:00+08:00')
const nextDeadline = Date.parse('2027-01-16T18:00:00+08:00')
const third = Date.parse('2027-01-25T08:00:00+08:00')
const read = path => readFileSync(path, 'utf8')
const metadata = id => JSON.parse(read('themes/' + id + '.json'))

function project(t) {
  const root = process.cwd()
  const repo = mkdtempSync(join(tmpdir(), 'gamejam-'))
  t.after(() => {
    process.chdir(root)
    rmSync(repo, { recursive: true, force: true })
  })
  process.chdir(repo)
  mkdirSync('themes')
  for (const path of ['index.html','AGENTS.md']) copyFileSync(new URL('../../'+path,import.meta.url), path)
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim()
  git('init', '-qb', 'main')
  git('config','user.email','test@example.org')
  git('config','user.name','Game Jam Test')
  git('config','commit.gpgsign','false')
  function commit(time) {
    const date = new Date(time).toISOString()
    git('add', '.')
    execFileSync('git', ['commit', '-qm', 'fixture'], {
      env: { ...process.env, GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date }
    })
    return git('rev-parse','HEAD')
  }
  commit(open - 10000)
  return { git, commit }
}

test('two-week cycle keeps the 130-hour deadline and skips the rest week across New Year', () => {
  assert.deepEqual(Jam.windowAt(open), {start:open, end:deadline, next})
  assert.deepEqual(Jam.windowAt(next), {start:next, end:nextDeadline, next:third})
  assert.equal(Jam.state(open - 1, []).target, open)
  assert.equal(Jam.state(open + 5000, []).target, open)
  const round = { start: new Date(open), end: new Date(deadline), number:1 }
  assert.equal(Jam.state(open, [round]).playing, true)
  assert.equal(Jam.state(deadline - 1, [round]).playing, true)
  const waiting = { number: 2, target: next, playing: false }
  assert.deepEqual(Jam.state(deadline, [round]), waiting)
  round.closed = true
  for (const now of [deadline, restMonday, restSaturday, next - 1, next + 5000]) {
    assert.deepEqual(Jam.state(now, [round]), waiting)
  }
  assert.equal(Jam.clock(deadline - open), '130:00:00')
  assert.equal(Jam.clock(59_999), '00:01:00')
  assert.equal(Jam.clock(-1), '00:00:00')
  assert.equal(Jam.clock(next - deadline), '374:00:00')
  assert.equal(Jam.clock(next - restMonday), '336:00:00')
  assert.equal(Jam.clock(third - nextDeadline), '206:00:00')
  const bonus = { number: 2, start: '2026-12-27T08:25:18.000Z', end: new Date(restSaturday), closed: true }
  for (const now of [restSaturday, Date.parse('2027-01-04T08:00:00+08:00'), Date.parse('2027-01-09T18:00:00+08:00'), next - 1, next]) {
    assert.deepEqual(Jam.state(now, [round, bonus]), {number:3, target:next, playing:false})
  }
  assert.equal(Jam.windowAt(Date.parse(bonus.start)).next, next)
  assert.equal(Jam.clock(next - restSaturday), '206:00:00')
})

test('open only once, publish cutoff snapshot and retain previous games', t => {
  const { git, commit } = project(t)
  run('open', open - 1)
  assert.equal(git('status','--porcelain'), '')
  run('open', open, '令人讨厌的飞翔罐头')
  for (const member of Jam.members) assert.equal(read(member+'/001/index.html'), '')
  assert.equal(metadata('001').number, 1)
  assert.match(read('AGENTS.md'), /令人讨厌的飞翔罐头/)
  assert.match(read('AGENTS.md'), /<成员名>\/001\/index.html/)
  commit(open)
  run('open', open + 90000, '不要换题')
  run('close', deadline-1)
  assert.equal(git('status','--porcelain'), '')
  writeFileSync('sanjin/001/index.html','<title>飞呀</title><canvas></canvas>')
  mkdirSync('sanjin/001/assets')
  writeFileSync('sanjin/001/assets/飞 翔.bin', Buffer.from([0,255,42]))
  writeFileSync('afa/001/index.html','   <!-- 还没写完 -->')
  writeFileSync('superman/001/index.html','<title></script><script>bad()</script></title>')
  const onTime = commit(deadline)
  writeFileSync('sanjin/001/index.html','<title>赛后修改</title>')
  writeFileSync('lige/001/index.html','<title>迟交</title>')
  commit(deadline + 1000)
  run('close', deadline + 600000)
  const result = metadata('001')
  assert.equal(result.commit, onTime)
  assert.equal(result.closed, true)
  assert.deepEqual(result.games.map(g=>g.player), ['sanjin','superman'])
  assert.equal(result.games[0].title, '飞呀')
  assert.doesNotMatch(read('index.html'), /<script>bad/)
  assert.equal(read('themes/001/sanjin/index.html'),'<title>飞呀</title><canvas></canvas>')
  assert.deepEqual([...readFileSync('themes/001/sanjin/assets/飞 翔.bin')], [0,255,42])
  assert.equal(existsSync('themes/001/lige'), false)
  assert.match(read('AGENTS.md'), /第 002 期主题生成中，预计 2027-01-11 08:00/)
  commit(deadline + 601000)
  run('close', deadline + 602000)
  run('open', restMonday, '休赛周不出题')
  run('close', restSaturday)
  run('open', Date.parse('2027-01-04T08:00:00+08:00'), '休赛不出题')
  run('close', Date.parse('2027-01-09T18:00:00+08:00'))
  run('open', next - 1)
  assert.equal(git('status','--porcelain'), '')
  assert.throws(() => run('open', next, result.theme), /不重复/)
  run('open', next)
  assert.equal(metadata('002').number, 2)
  assert.equal(metadata('002').start, new Date(next).toISOString())
  assert.equal(metadata('002').end, new Date(nextDeadline).toISOString())
  assert.notEqual(metadata('002').theme, result.theme)
  assert.deepEqual(metadata('001'), result)
  assert.equal(read('sanjin/002/index.html'), '')
  assert.equal(read('sanjin/001/index.html'), '<title>赛后修改</title>')
})

test('a missed Saturday closes on Monday and an empty round stays empty', t => {
  const { commit } = project(t)
  run('open',open)
  commit(open)
  run('open',next)
  assert.deepEqual(metadata('001').games, [])
  assert.equal(metadata('001').closed, true)
  assert.equal(metadata('002').closed, false)
  assert.match(read('AGENTS.md'),/\/002\//)
  assert.throws(() => run('open',next), /未提交/)
})

test('direct links follow main without listing games early or changing settled snapshots', t => {
  const { commit, git } = project(t)
  const publish = () => execFileSync(process.execPath, [fileURLToPath(new URL('./previews.mjs', import.meta.url))])
  run('open', open)
  const homepage = read('index.html')
  const entry = 'jiange/001/index.html'
  const html = '<title>试玩版</title><img src="assets/月亮.png">'
  writeFileSync(entry, html)
  mkdirSync('jiange/001/assets')
  writeFileSync('jiange/001/assets/月亮.png', Buffer.from([0, 255, 1]))
  writeFileSync('jiange/001/.env', 'private')
  writeFileSync('jiange/001/example.test.js', 'throw Error()')
  writeFileSync('superman/001/index.html', '<!-- placeholder -->')
  writeFileSync('lige/001/index.html', '<title>有链接的作品</title>')
  symlinkSync('../../index.html', 'lige/001/link.html')
  mkdirSync('jiange/002')
  writeFileSync('jiange/002/index.html', '还未开期')
  commit(open + 1000)
  publish()
  assert.equal(read('_site/' + entry), html)
  assert.deepEqual([...readFileSync('_site/jiange/001/assets/月亮.png')], [0, 255, 1])
  for (const path of ['jiange/001/.env', 'jiange/001/example.test.js', 'jiange/002', 'superman', 'lige', 'afa', 'themes']) {
    assert.equal(existsSync('_site/' + path), false, path)
  }
  assert.equal(read('index.html'), homepage)
  assert.deepEqual(metadata('001').games, [])
  rmSync('_site', { recursive: true })
  assert.equal(git('status', '--porcelain'), '')

  run('close', deadline)
  const settled = read('index.html')
  assert.deepEqual(metadata('001').games, [{ player: 'jiange', title: '试玩版' }])
  writeFileSync(entry, '<title>更新版</title>')
  commit(deadline + 1000)
  publish()
  assert.equal(read('_site/' + entry), '<title>更新版</title>')
  assert.equal(read('themes/001/jiange/index.html'), html)
  assert.equal(read('index.html'), settled)
})

test('the special 002 remains frozen while 003 resumes January 11', t => {
  const { git, commit } = project(t)
  run('open', open, '测试主题一')
  commit(open)
  run('close', deadline)
  commit(deadline)
  const bonusStart = Date.parse('2026-12-27T16:25:18+08:00')
  run('open', bonusStart, '会逃跑的行李箱')
  commit(bonusStart)
  run('close', restSaturday)
  const historical = [metadata('001'), metadata('002')]
  assert(historical.every(r => r.closed))
  assert.match(read('AGENTS.md'), /第 003 期主题生成中，预计 2027-01-11 08:00/)
  commit(restSaturday)
  run('open', Date.parse('2027-01-04T08:00:00+08:00'), '测试休赛')
  run('close', Date.parse('2027-01-09T18:00:00+08:00'))
  assert.equal(git('status','--porcelain'), '')
  assert.equal(existsSync('themes/003.json'), false)
  run('open', next, '测试主题三')
  assert.equal(metadata('003').start, new Date(next).toISOString())
  assert.equal(metadata('003').end, new Date(nextDeadline).toISOString())
  for (const member of Jam.members) assert.equal(read(member+'/003/index.html'), '')
  assert.deepEqual([metadata('001'), metadata('002')], historical)
})
