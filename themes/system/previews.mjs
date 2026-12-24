import { readdirSync } from 'node:fs'
import Jam from './calendar.js'
import { copyGame } from './jam.mjs'

// Only publish tracked game files. Never change the homepage manifest or the cutoff snapshots.
const publicFile = name => !/(^|\/)(\.|node_modules\/)/.test(name)
  && !/(^|\/)README\.md$|\.test\.[cm]?js$/i.test(name)

for (const file of readdirSync('themes')) {
  const id = /^(\d{3,})\.json$/.exec(file)?.[1]
  if (!id) continue
  for (const player of Jam.members) {
    const path = player + '/' + id
    if (copyGame('HEAD', player, id, '_site/' + path, publicFile)) {
      console.log('已生成试玩入口', path + '/')
    }
  }
}
