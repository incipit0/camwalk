import type { SharedEntrance } from './indoorStops'

// The POIs stay inside their courts. See docs/places/artwork-approaches.md for the gates.
export const artworkStops: SharedEntrance[] = [
  {
    entrance: 'Christ’s College',
    address: 'Christ’s College · Artwork unverified',
    rooms: [['n3625255545', 'Christ’s College Darwin artwork']],
  },
  {
    entrance: 'Senate House',
    address: 'Senate House Yard · King’s Parade gate',
    rooms: [['n1106313196', 'Warwick Vase', 'Urn on Senate House Lawn']],
  },
  {
    entrance: 'Corpus Christi College',
    address: 'Corpus Christi · Main Gate',
    rooms: [['n1620674764', 'Corpus Christi Pelican', 'Kwee Court Pelican']],
  },
  {
    entrance: 'Whewell’s Court, Trinity College',
    address: 'Trinity College · Whewell’s Court',
    rooms: [['n1776209183', 'Hermes', 'Mercury statue', 'Whewell’s Court Mercury']],
  },
]
