import OpenAI from 'openai'
import type { PipAction, PipReply, Zone, Pose } from '@camwalk/shared'

// Only facts from the local guide can be delivered as location information.
// The model can pick a topic but cannot make up an attraction or opening hours.
// https://www.kings.cam.ac.uk/history-chapel
// https://www.pem.cam.ac.uk/college/about-pembroke
// https://www.phy.cam.ac.uk/about/our-history/
// https://www.sid.cam.ac.uk/about-sidney/visiting-sidney
// https://history.queens.cam.ac.uk/college/mathematical-bridge
// https://www.scudamores.com/punting-mill-lane
// https://cambridge.gov.uk/cambridge-market
// https://www.greeneking.co.uk/pubs/cambridgeshire/eagle
// https://people.ast.cam.ac.uk/~ioalib/guides/
// https://fitzmuseum.cam.ac.uk/about-us/our-history
// https://www.cambridgewine.com/our-stores/
// https://www.copperkettlecambridge.co.uk/
// https://www.fudgekitchen.co.uk/pages/cambridge-fudge-kitchen
// https://www.corpus.cam.ac.uk/sites/default/files/files/Development%20Files/Pelicans%203/Pelican-Easter-08-v15.pdf
const guide = {
  west: 'You’re in West Cambridge. Try the University Library or West Hub on the map.',
  northwest: 'You’re in northwest Cambridge. Look for Eddington and Darwin Green on the map.',
  north: 'You’re north of the city centre. Search for Jesus Green or Castle Mound on the map.',
  east: 'You’re east of the historic centre. Try the Cambridge Museum of Technology or the Grafton.',
  southeast: 'You’re in southeast Cambridge. Look for Romsey or Cambridge Central Mosque on the map.',
  south: 'You’re south of the centre. Try the Botanic Garden or Cambridge Railway Station.',
  court:
    'Pembroke College began with a Christmas Eve charter in 1347. Its first buildings stood around what’s now called Old Court.',
  museum:
    'The Fitzwilliam Museum on Trumpington Street grew from Richard Fitzwilliam’s gift of books and art to the University in 1816.',
  centre:
    'You’re in central Cambridge. For a good starting point, look up King’s Parade on the map and follow it north towards Great St Mary’s.',
  parade:
    'Look west from King’s Parade for King’s College Chapel. Henry VI laid its foundation stone on 25 July 1446.',
  market:
    'Cambridge Market fills the square on Market Hill. Look west across the stalls for Great St Mary’s Church.',
  trumpington:
    'Trumpington Street runs south from King’s Parade. Turn west at Silver Street for the River Cam or keep going south for Pembroke College.',
  river:
    'The River Cam winds behind the colleges through the Backs. At Queens’ College the wooden Mathematical Bridge spans the river.',
  bridge:
    'The Mathematical Bridge at Queens’ College was built in 1749 to William Etheridge’s design. The structure you see today is a 1905 rebuild.',
  mill: 'For the punts on the River Cam, look for Scudamore’s Mill Lane Punting Station at Granta Place, close to Silver Street.',
  eagle:
    'The Eagle is a pub on Bene’t Street, opposite St Bene’t’s Church. Look just east of the Corpus Clock.',
  clock:
    'Look for the Corpus Clock on the corner of Bene’t Street and Trumpington Street. The creature above the dial is called the Chronophage.',
  lab: 'The Old Cavendish Laboratory is on Free School Lane. James Clerk Maxwell was its first director when it opened in 1874.',
  astronomy:
    'The Cambridge Observatory is on Madingley Road. For science history in the centre, try the Old Cavendish Laboratory on Free School Lane.',
  sidney:
    'Sidney Street runs north from the junction with St Andrew’s Street. Look for Sidney Sussex College’s main gate across from Sainsbury’s.',
  shops:
    'On the east side of King’s Parade you’ll find Cambridge Wine Merchants at number 2, the Copper Kettle at 4 and Fudge Kitchen at 11.',
  directions:
    'Open the map and search for a street or landmark, then choose “Walk here”. Try King’s College Chapel or the River Cam.',
}

type Topic = keyof typeof guide
type Location = Pick<Pose, 'x' | 'z'>
type WalkingAction = Extract<PipAction, { kind: 'spawn_item' | 'tell_cambridge_lore' }>
const places: [RegExp, Topic][] = [
  [/\b(cavendish|free school lane|prisms?|discovery hall)\b|cavendish_prism/i, 'lab'],
  [/\b(observatory|stargazing|stargaze|rooftop|astronomy)\b/i, 'astronomy'],
  [/\b(s[iy]dney|sainsbury[’']?s|lloyds|waterstones|montagu house)\b/i, 'sidney'],
  [/\b(eagle|pub|lantern|bene[’']?t street)\b/i, 'eagle'],
  [/\b(corpus clock|chronophage)\b/i, 'clock'],
  [/\b(pembroke|old court)\b/i, 'court'],
  [/\b(fitzwilliam|museum)\b/i, 'museum'],
  [/\b(mathematical bridge|queens[’']? college)\b/i, 'bridge'],
  [/\b(punts?|punting|dock|mill lane|scudamore[’']?s)\b/i, 'mill'],
  [/\b(river|cam|backs|silver street)\b/i, 'river'],
  [/\b(market|great st mary)\b/i, 'market'],
  [/\b(trumpington|little rose|terraces?)\b/i, 'trumpington'],
  [
    /\b(shops?|copper kettle|fudge kitchen|primavera|indelibly|lawson gallery|cambridge wine merchants)\b/i,
    'shops',
  ],
  [/\b(king|parade|chapel)\b/i, 'parade'],
]

function nearby(zone: Zone, position?: Location): Topic {
  // These small points of interest share a broader multiplayer voice zone.
  if (position) {
    const { x, z } = position
    if (Math.hypot(x - 79, z - 60) < 10) return 'lab'
    if (
      Math.hypot(x - 234.9, z + 191.2) < 14 ||
      Math.hypot(x - 212, z + 240) < 14 ||
      Math.hypot(x - 196.5, z + 297) < 14 ||
      Math.hypot(x - 166, z + 347) < 14
    )
      return 'sidney'
    if (Math.hypot(x - 31, z - 17) < 10) return 'eagle'
    if (Math.hypot(x - 10, z - 23) < 8) return 'clock'
    if (Math.hypot(x + 132, z - 232) < 13) return 'mill'
    if (Math.hypot(x + 173, z - 203) < 13) return 'bridge'
  }
  switch (zone) {
    case 'west':
    case 'northwest':
    case 'north':
    case 'east':
    case 'southeast':
    case 'south':
    case 'court':
    case 'parade':
    case 'river':
    case 'market':
    case 'trumpington':
    case 'museum':
      return zone
    default:
      return 'centre'
  }
}
function lore(topic: string, current: Topic): PipReply {
  const requested = places.find(([pattern]) => pattern.test(topic))?.[1]
  const destination =
    requested ?? (/\b(game|games|tickets?|booth|pass|unlock|admission)\b/i.test(topic) ? 'directions' : current)
  return { action: { kind: 'tell_cambridge_lore', topic }, message: guide[destination] }
}
function reply(action: WalkingAction, current: Topic): PipReply {
  return action.kind === 'tell_cambridge_lore'
    ? lore(action.topic, current)
    : { action, message: action.description }
}

const props: [RegExp, string, string][] = [
  [
    /hot choc|cocoa|coffee|latte|cappuccino|mocha|espresso/,
    '☕',
    'Mind the steam. It’s rather proud of itself.',
  ],
  [/\b(tea|teas|earl grey|chai|matcha)\b/, '🍵', 'Brewed for exactly the length of a good sigh.'],
  [/scone|cake|pastry|croissant|bread|muffin/, '🥐', 'Still warm. Crumbs are included.'],
  [/biscuit|cookie|chocolate/, '🍪', 'Dunking is encouraged by the management.'],
  [/juice|lemonade|milk|smoothie|soda|water/, '🥤', 'I’ve persuaded the straw to behave.'],
  [/\b(ales?|beers?|pints?|ciders?)\b/, '🍺', 'The head is precisely one moustache deep.'],
  [/sandwich|toast/, '🥪', 'I’ve cut it into its most flattering triangles.'],
  [/ice cream|gelato/, '🍦', 'Melting has been postponed until further notice.'],
  [/pizza/, '🍕', 'The cheese has agreed to stretch.'],
  [/umbrella|parasol/, '☂️', 'Rain is entirely optional.'],
  [/balloon/, '🎈', 'Tied with a very dependable knot.'],
  [/flower|rose|tulip|bouquet/, '💐', 'The bees send their regards.'],
  [/duck/, '🦆', 'It has excellent references.'],
  [/sparkler|fairy wand/, '✨', 'A pinch of starlight. I checked the expiry date.'],
  [/book|novel|poetry/, '📕', 'The bookmark has agreed to keep your place.'],
  [/telescope|spyglass/, '🔭', 'All the better to admire those distant ducks.'],
]

function normalize(request: string) {
  return request
    .trim()
    .replace(/^(?:\/pip\b|(?:hey\s+)?pip\b)[!,\s]*/i, '')
    .replace(/\s+/g, ' ')
    .toLowerCase()
}
function guideRequest(text: string, current: Topic) {
  const question =
    !text ||
    /^(hi|hello|hey|help)[!?. ]*$/.test(text) ||
    /\b(lore|story|tale|anecdote|facts?|history|tell (?:me|us) about|trivia|where|what|which|how do|show me|visit|entry|gate|enter|directions)\b/.test(
      text
    )
  const retired =
    /\b(play|games?|mini[- ]?games?|start|tickets?|booth|unlock|pass|admission|cavendish|discovery hall|prisms?|stargaze|observatory|lantern)\b|cavendish_prism/.test(
      text
    )
  const wantsProp = /\b(hold|carry|miniature|toy|prop|handheld|give|bring|can i have|two)\b/.test(text)
  const destination = !wantsProp && places.some(([pattern]) => pattern.test(text))
  if (question || retired || destination) return lore(text || 'nearby', current)
}

export function localConcierge(request: string, zone: Zone, position?: Location): PipReply {
  const current = nearby(zone, position)
  const currentText = normalize(request)
  return guideRequest(currentText, current) ?? orderItem(currentText, current)
}
function orderItem(text: string, current: Topic): PipReply {
  const targetPlayers = /\b(both|two|2|each|us|we|our|share|pair)\b/.test(text)
    ? 'both'
    : /\b(partner|friend|them|him|her)\b/.test(text)
      ? 'partner'
      : 'me'
  const itemName =
    text
      .replace(
        /^(?:(?:please|could (?:you|i|we)|can (?:you|i|we)|may (?:i|we)|i(?:'d|’d) like|i want|we want|have|get|give|send|make|summon|spawn|bring|me|us|both|my (?:partner|friend)|a pair of|two|2|some|an?)\b[,\s]*)+/,
        ''
      )
      .replace(/\s+(?:for (?:me|two|both(?: of us)?|us(?: both)?|my (?:partner|friend))|each)\b/, '')
      .replace(/[, ]*please[.!? ]*$|[.!? ]+$/, '')
      .slice(0, 60) || 'surprise parcel'
  const [, emoji, note] = props.find(([pattern]) => pattern.test(itemName)) ?? [
    null,
    '🎁',
    'I’ve waived the delivery fee of zero pence.',
  ]
  return reply(
    {
      kind: 'spawn_item',
      itemName,
      emoji,
      targetPlayers,
      description: itemName.charAt(0).toUpperCase() + itemName.slice(1) + '! ' + note,
    },
    current
  )
}

const string = { type: 'string' }
function tool(name: WalkingAction['kind'], description: string, properties: Record<string, object>) {
  return {
    type: 'function' as const,
    function: {
      name,
      description,
      strict: true,
      parameters: {
        type: 'object',
        properties,
        required: Object.keys(properties),
        additionalProperties: false,
      },
    },
  }
}

const tools = [
  tool(
    'spawn_item',
    'Give free food, drinks or whimsical props. Use both for two servings. Combine multiple foods into a single itemName.',
    {
      itemName: string,
      emoji: string,
      description: string,
      targetPlayers: { ...string, enum: ['me', 'partner', 'both'] },
    }
  ),
  tool('tell_cambridge_lore', 'Share a story about the nearby landmark or a requested place.', {
    topic: string,
  }),
]

// Treat the model response as untrusted, even when the provider enforces strict schemas.
function decode(name: string, json: string): WalkingAction {
  const schema = tools.find((t) => t.function.name === name)?.function.parameters.properties
  const args = JSON.parse(json)
  if (!schema || !args || Object.keys(args).length !== Object.keys(schema).length) throw Error('Invalid tool')
  for (const [key, field] of Object.entries(schema)) {
    const value = args[key]
    if (
      typeof value !== 'string' ||
      !value.trim() ||
      value.length > 160 ||
      ('enum' in field && Array.isArray(field.enum) && !field.enum.includes(value))
    )
      throw Error('Invalid argument')
  }
  return { ...args, kind: name }
}

export async function concierge(request: string, zone: Zone, position?: Location): Promise<PipReply> {
  const current = nearby(zone, position)
  const currentText = normalize(request)
  const info = guideRequest(currentText, current)
  if (info) return info
  const apiKey = process.env.OPENAI_API_KEY?.trim()
  if (apiKey) {
    try {
      const ai = new OpenAI({ apiKey, timeout: 6500, maxRetries: 0 })
      const result = await ai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        tools,
        tool_choice: 'required',
        parallel_tool_calls: false,
        messages: [
          {
            role: 'system',
            content:
              'You are Pip, a Cambridge walking guide. For destinations, greetings, tickets, games or questions, choose tell_cambridge_lore. All information comes from our local guide. Only spawn items for requested food, drinks or portable props. Keep descriptions under 100 characters and avoid claims about places, tickets or games. Nearby information: ' +
              guide[current],
          },
          { role: 'user', content: request },
        ],
      })
      const call = result.choices[0]?.message.tool_calls?.[0]
      if (call?.type === 'function') return reply(decode(call.function.name, call.function.arguments), current)
    } catch {
      // A timeout, invalid tool call or unavailable model must not interrupt the walk.
    }
  }
  return orderItem(currentText, current)
}
