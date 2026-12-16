import { config } from 'dotenv'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createWorld } from './world'

config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) })
const port = Number(process.env.PORT || 3001)
// Keep existing rooms and scrapbooks in place, including any active SQLite WAL.
const legacy = new URL('../camcozy.db', import.meta.url)
const current = new URL('../camwalk.db', import.meta.url)
const database = existsSync(current) || !existsSync(legacy) ? current : legacy
const world = createWorld(process.env.DB_PATH || fileURLToPath(database))
world.http.listen(port, () => console.log('CamWalk API listening on port', port))
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await world.close()
    process.exit(0)
  })
}
