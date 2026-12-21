import { config } from 'dotenv'
import { fileURLToPath } from 'node:url'
import { configurePipKey } from './pipAI'
import { createWorld } from './world'

const { parsed } = config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) })
const port = Number(process.env.PORT || 3001)
const host = process.env.CAMWALK_HOST?.trim() || '127.0.0.1'
const database = process.env.DB_PATH || fileURLToPath(new URL('../camwalk.db', import.meta.url))
const current = process.env.CAMWALK_DIST
// A local project key can differ from the developer's machine-wide OpenAI key.
configurePipKey(current ? undefined : parsed?.OPENAI_API_KEY)
const world = createWorld(
  database,
  current ? { current, previous: process.env.CAMWALK_PREVIOUS_DIST } : undefined
)
world.http.listen(port, host, () => console.log('CamWalk API listening on', host, 'port', port))
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    if (signal === 'SIGTERM' && current && world.warnBeforeRestart(20))
      await new Promise((resolve) => setTimeout(resolve, 20_000))
    await world.close()
    process.exit(0)
  })
}
