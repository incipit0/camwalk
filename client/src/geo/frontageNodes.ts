// Original mapped POIs for authored street views. Match by feature ID:
// an old label, a branch across town, or a room over the shop may share a
// name without sharing a door. Keys are the exact source IDs in city.json.
export const frontageNodes: Record<string, string> = {
  n11379204626: 'Boots', // 28 Petty Cury
  n298290443: 'King’s Parade shops', // 6 King's Parade (Inner Space)
  n298290444: 'King’s Parade shops', // 5 King's Parade (Nomads)
  n2382470226: 'Costa Coffee · Market Hill', // 14 Market Hill
  n6902716033: 'Five Guys', // 18 Market Street
  n302367672: 'Tortilla', // Unit 1, Radcliffe Court
  n9629100242: 'iMobile', // 19-20 Market Street
  n6326938286: 'Ben’s Cookies', // 21 Market Street
  n302365773: 'Pret A Manger', // 22 Market Street
  n2382470228: 'Taco Bell', // 10 Market Passage
  n847875741: 'Waterstones', // 22 Sidney Street
  n634995716: 'Sainsbury’s', // 42-45 Sidney Street
  n2379150449: 'Heffers Bookshop', // 20 Trinity Street
  n1762331504: 'Cambridge University Press Bookshop', // 1 Trinity Street
  n302367653: 'Market House', // 12 Market Hill
  n298290448: 'Corpus Clock',
  n298290440: '10 King’s Parade', // 10 King's Parade (Primavera)
  n2382470233: 'House of Wizard', // 5 Market Hill
  n2204957910: 'David Clulow', // Unit C, 59 Sidney Street
  n2204957911: 'Superdrug', // Unit B, 59 Sidney Street
  n4306205452: 'MODO', // 62 Sidney Street
  n2204920900: 'Wasabi', // 23 Petty Cury
  n2379150436: 'Giles & Co · 4 Trinity Street', // 4 Trinity Street
  n2382470239: 'Optical Express · 39–41 Petty Cury', // 39-41 Petty Cury
  n2377969476: '24 Petty Cury · Whittard of Chelsea', // 24 Petty Cury
  n2377969450: '30–31 Petty Cury · Superdry', // 30-31 Petty Cury
  n443668951: '26–27 Petty Cury · Nationwide', // 25-27 Petty Cury
  n5649477462: '35 Petty Cury · Timpson', // 35 Petty Cury
  n2377969465: '37–38 Petty Cury · Trailfinders', // 37-38 Petty Cury
  n3542170058: '25 Petty Cury · Phone Boss', // 25 Petty Cury
  n3520695132: '29 Petty Cury · Nanna México', // 29 Petty Cury (Nanna Mexico)
  n302365518: 'Flat Iron & Butch Annie’s', // 23 Market Street
  n847875738: 'Flat Iron & Butch Annie’s', // 23 Market Street (Flat Iron Cambridge)
  n5649477461: '36 Petty Cury · POP MART', // 36 Petty Cury
  n2377969459: '34 Petty Cury · Fone World', // 34 Petty Cury
  n1376847012: '32–33 Petty Cury · Halifax', // 32-33 Petty Cury
  n2382470227: 'Amorino · 9 Market Street', // 9 Market Street
  n2382449977: 'Cambridge Gift Shop · 3–6 Market Street', // 3 Market Street
  n1425102785: 'Héfaure · 16 Market Street', // 16 Market Street
  n298290455: 'Franco Manca · 15 Market Hill', // 15 Market Hill
  n2382470249: 'FatFace · 7–8 Market Street', // 8 Market Street
  n127048054: 'Honest Burgers · Corn Exchange Street', // 10 Guildhall Street
  n2379168670: 'Barbour · 16 Market Hill', // 16 Market Hill
  n3619684962: 'Bodies in the Bookshop · Botolph Lane', // 1a Botolph Lane
  n298290435: 'Ede & Ravenscroft · Silver Street', // 71 Trumpington Street
  n2379150445: 'Reiss · 26 Trinity Street', // 26 Trinity Street
  n2382470251: 'Henry Martyn Hall & size?', // 24 Market Street
  n298290450: 'University Museums Shop', // 18 King's Parade (University of Cambridge Museums Shop)
  n262797752: 'King Street Brew House', // 1 King Street (The Cambridge Brew House)
  n302352733: 'Yippee Noodle Bar', // 7-9 King Street
  n1832309359: 'King Street Post Office', // 11 King Street (Kings Convenience Shop)
  n3542170061: 'King Street Post Office', // 11 King Street
  n9560646353: 'Morresi', // 20 King Street
  n1832309362: 'King’s Dough', // 13 King Street
  n1832309352: 'Tindalls Art', // 15-21 King Street
  n1832287963: 'Flannels', // 24-32 King Street
}

// Existing atlas views outside shopApproaches. Keep the address displayed
// in the map and the one accepted by chat together. See docs/places/core-shop-approaches.md.
export const frontageAddresses: Record<string, string> = {
  'Costa Coffee · Market Hill': '14 Market Hill',
  'Five Guys': '18 Market Street',
  Tortilla: 'Unit 1, 18 Market Hill',
  iMobile: '19–20 Market Street',
  'Ben’s Cookies': '21 Market Street',
  'Pret A Manger': '22 Market Street',
  'Taco Bell': '10 Market Street',
  'Sainsbury’s': '42–45 Sidney Street',
  'Heffers Bookshop': '20 Trinity Street',
  Wasabi: '23–23A Petty Cury',
  'The Copper Kettle': '3–4 King’s Parade',
  'Indelibly Cambridge': '7–8 King’s Parade',
  'The Eagle': '8 Bene’t Street',
  'Bodies in the Bookshop · Botolph Lane': '1A Botolph Lane',
  'Ede & Ravenscroft · Silver Street': '70–72 Trumpington Street',
  'Honest Burgers · Corn Exchange Street': '1–6 Corn Exchange Street',
}
