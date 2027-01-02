// Monday 08:00 at UTC+8 is exactly Monday 00:00 UTC, independent of host TZ.
const Jam = (() => {
  const members = ['jiange', 'sanjin', 'superman', 'afa', 'meijie', 'lige']
  const hour = 3_600_000
  const cycle = 14 * 24 * hour
  const first = Date.parse('2026-12-21T08:00:00+08:00')
  // Rounds 001–002 keep their recorded dates; the regular cycle resumes on Jan 11.
  const regularFirst = Date.parse('2027-01-11T08:00:00+08:00')
  const number = n => String(n).padStart(3, '0')
  function windowAt(now) {
    if (now >= first && now < regularFirst) {
      return { start: first, end: first + 130 * hour, next: regularFirst }
    }
    const anchor = now < first ? first : regularFirst
    const start = anchor + Math.floor((now - anchor) / cycle) * cycle
    return { start, end: start + 130 * hour, next: start + cycle }
  }
  function clock(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000))
    return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
      .map(n => String(n).padStart(2, '0')).join(':')
  }
  const china = ms => new Date(ms + 8 * hour).toISOString().slice(0, 16).replace('T', ' ')
  function state(now, rounds) {
    const latest = rounds.at(-1)
    const active = latest && !latest.closed && now >= Date.parse(latest.start) && now < Date.parse(latest.end)
    if (active) return { round: latest, target: Date.parse(latest.end), playing: true }
    const { start, end, next } = windowAt(now)
    // If the publish job is late, stay at zero and wait for the actual topic.
    const currentEnded = latest && Date.parse(latest.start) === start && (latest.closed || now >= Date.parse(latest.end))
    const target = now < first ? first : now < end && !currentEnded ? start : next
    return { number: (latest?.number || 0) + 1, target, playing: false }
  }
  return { members, first, number, windowAt, clock, china, state }
})()
if (typeof module !== 'undefined') module.exports = Jam
