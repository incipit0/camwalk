import { config } from 'dotenv'
import { fileURLToPath } from 'node:url'
import { createWorld } from './world'

config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) })
const port = Number(process.env.PORT || 3001)
const database = process.env.DB_PATH || fileURLToPath(new URL('../camwalk.db', import.meta.url))
const world = createWorld(database)
world.http.listen(port, () => console.log('CamWalk API listening on port', port))
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await world.close()
    process.exit(0)
  })
}
