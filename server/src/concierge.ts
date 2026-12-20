import type { Player } from '@camwalk/shared'

// Pip uses the walker's location and a fixed set of local facts.
// https://www.kings.cam.ac.uk/history-chapel
// https://www.pem.cam.ac.uk/college/about-pembroke
// https://www.phy.cam.ac.uk/about/our-history/
// https://www.sid.cam.ac.uk/about-sidney/visiting-sidney
// https://history.queens.cam.ac.uk/college/mathematical-bridge
// https://www.scudamores.com/punting-mill-lane
// https://cambridge.gov.uk/cambridge-market
// https://www.greeneking.co.uk/pubs/cambridgeshire/eagle
// https://fitzmuseum.cam.ac.uk/about-us/our-history
// https://www.cambridgewine.com/our-stores/
// https://www.copperkettlecambridge.co.uk/
// https://www.fudgekitchen.co.uk/pages/cambridge-fudge-kitchen
// https://www.corpus.cam.ac.uk/sites/default/files/files/Development%20Files/Pelicans%203/Pelican-Easter-08-v15.pdf
const guide = {
  west: 'West Cambridge is home to the University Library and West Hub.',
  northwest: 'Eddington and Darwin Green are two neighbourhoods in the northwest of Cambridge.',
  north: 'Jesus Green and Castle Mound both lie north of Cambridge’s historic centre.',
  east: 'This side of Cambridge stretches east from the Grafton towards the Cambridge Museum of Technology.',
  southeast:
    'On the way from King’s Parade to Romsey and Cambridge Central Mosque, Mill Road Bridge carries the road over the railway.',
  south: 'Cambridge Railway Station and the Botanic Garden both lie south of the city centre.',
  court:
    'Pembroke College began with a Christmas Eve charter in 1347. Its first buildings stood around what’s now called Old Court.',
  museum:
    'The Fitzwilliam Museum on Trumpington Street grew from Richard Fitzwilliam’s gift of books and art to the University in 1816.',
  centre:
    'King’s Parade runs north towards Great St Mary’s Church. The market stalls stand just east of the church.',
  parade:
    'Look west from King’s Parade for King’s College Chapel. Henry VI laid its foundation stone on 25 July 1446.',
  market:
    'Cambridge Market fills the square on Market Hill. Look west across the stalls for Great St Mary’s Church.',
  trumpington:
    'Trumpington Street runs south from King’s Parade towards Pembroke College. Silver Street branches off to the west and crosses the River Cam.',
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
  sidney:
    'Sidney Street runs north from the junction with St Andrew’s Street. Look for Sidney Sussex College’s main gate across from Sainsbury’s.',
  shops:
    'On the east side of King’s Parade you’ll find Cambridge Wine Merchants at number 2, the Copper Kettle at 4 and Fudge Kitchen at 11.',
}

function nearby({ zone, x, z }: Pick<Player, 'zone' | 'x' | 'z'>): keyof typeof guide {
  // These landmarks share a broader multiplayer voice zone.
  if (Math.hypot(x - 20, z + 77) < 9) return 'shops'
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

export function localStory(player: Pick<Player, 'zone' | 'x' | 'z'>) {
  return guide[nearby(player)]
}
