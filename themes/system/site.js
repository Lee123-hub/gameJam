const el = id => document.getElementById(id)
let data = el('rounds').textContent
let rounds = JSON.parse(data)
let closed = []
let selected = 0
let current
let screenKey = ''
let timer
const archive = () => location.hash === '#archive'

function showMembers() {
  const round = closed[selected]
  const showGames = Boolean(round && (archive() || !current.playing))
  el('section-title').textContent = archive() ? '往期作品' : showGames ? '最新作品' : '参赛阵容'
  el('past').hidden = archive() || showGames
  el('controls').hidden = !showGames
  el('prev').disabled = selected <= 0
  el('next').disabled = selected >= closed.length - 1
  el('issues').selectedIndex = selected
  el('summary').hidden = !showGames
  if (showGames) el('summary').textContent = round.theme + ' · ' + round.games.length + ' 款游戏'
  el('players').replaceChildren(...Jam.members.map((player, i) => {
    const item = document.createElement('li')
    const game = showGames && round.games.find(g => g.player === player)
    const parent = game ? document.createElement('a') : item
    if (game) {
      parent.href = 'themes/' + Jam.number(round.number) + '/' + player + '/index.html'
      parent.className = 'game'
      parent.target = '_blank'
      parent.rel = 'noopener noreferrer'
      parent.setAttribute('aria-label', '新标签页试玩 ' + player + ' 的「' + game.title + '」')
      item.append(parent)
    }
    const avatar = document.createElement('canvas')
    avatar.className = 'avatar'
    avatar.setAttribute('aria-hidden', 'true')
    Pixels.player(avatar, i)
    const name = document.createElement('span')
    name.className = 'name'
    name.textContent = player
    parent.append(avatar, name)
    if (showGames) {
      const text = document.createElement('span')
      text.className = game ? 'play' : 'missing'
      text.textContent = game ? game.title + ' ↗' : '未提交'
      parent.append(text)
    }
    return item
  }))
  el('empty').hidden = !archive() || showGames
  el('empty').textContent = '还没有已结算的作品，第一期结束后就能在这里试玩。'
}

function showPage() {
  const id = Jam.number(current.round?.number ?? current.number)
  el('round').textContent = '第 ' + id + ' 期'
  el('phase').textContent = current.playing ? '开发中' : '等待开赛'
  const topic = current.round?.theme || '主题生成中'
  el('topic').textContent = topic
  el('dots').hidden = current.playing
  document.querySelector('h1').className = topic.length > 11 ? 'longer' : topic.length > 7 ? 'long' : ''
  el('counter-label').textContent = current.playing ? '距离提交截止' : '距离主题公布'
  const [day, time] = Jam.china(current.target).split(' ')
  el('date').textContent = day.replaceAll('-', '.') + (current.playing ? ' 周六 ' : ' 周一 ') + time
  el('date').dateTime = new Date(current.target).toISOString()
  const nextTopic = current.playing ? Jam.windowAt(Date.parse(current.round.start)).next : current.target
  el('next-topic').textContent = Jam.china(nextTopic)
  el('next-topic').dateTime = new Date(nextTopic).toISOString()
  el('path').textContent = '<成员名>/' + id + '/index.html'
  Pixels.logo(el('logo'))
  el('icon').href = el('logo').toDataURL()
  Pixels.scene(el('scene'), current.playing)
  closed = rounds.filter(r => r.closed)
  selected = Math.max(0, closed.length - 1)
  el('issues').replaceChildren(...closed.map(r => new Option('第 ' + Jam.number(r.number) + ' 期', r.number)))
  for (const link of document.querySelectorAll('nav a')) {
    if ((link.hash === '#archive') === archive()) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  showMembers()
}

function tick() {
  clearTimeout(timer)
  const now = Date.now()
  current = Jam.state(now, rounds)
  const key = [current.playing, current.target, archive(), data, Pixels.night.matches].join('|')
  if (screenKey !== key) {
    screenKey = key
    showPage()
  }
  const value = Jam.clock(current.target - now)
  el('time').textContent = value
  Pixels.clock(el('clock'), value)
  timer = setTimeout(tick, 1000 - Date.now() % 1000 + 5)
}

// Refresh just the embedded manifest, keeping the page usable on a weak connection or file://.
async function refresh() {
  if (location.protocol === 'file:' || document.hidden) return
  try {
    const response = await fetch('./index.html', { cache: 'no-store' })
    if (!response.ok) return
    const html = await response.text()
    const raw = html.match(/<script id="rounds" type="application\/json">([\s\S]*?)<\/script>/)?.[1]
    if (!raw || data === raw) return
    const updated = JSON.parse(raw)
    if (!Array.isArray(updated)) return
    rounds = updated
    data = raw
    tick()
  } catch {
    // Keep the previous manifest and retry on the next interval.
  }
}

el('prev').onclick = () => { selected--; showMembers() }
el('next').onclick = () => { selected++; showMembers() }
el('issues').onchange = event => { selected = event.target.selectedIndex; showMembers() }
el('help').onclick = () => el('guide').showModal()
for (const link of document.querySelectorAll('a[href^="#"]')) {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (link.hash !== location.hash) history.pushState(null, '', link.hash)
    tick()
    if (archive()) el('archive').scrollIntoView({ block: 'start' })
    else window.scrollTo(0, 0)
  }
}
window.addEventListener('hashchange', tick)
Pixels.night.addEventListener('change', tick)
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); refresh() } })
tick()
new ResizeObserver(() => Pixels.scene(el('scene'), current.playing)).observe(el('scene'))
setInterval(refresh, 30000)
