# Central Cambridge public approaches

Checked 17 December 2026 against base `34d519a`. The [shop list](../../client/src/geo/shopApproaches.ts) pairs each building ID with its source node, street address, pavement stop and sight line. All coordinates are estimates in CamWalk metres from the [local OpenStreetMap extract](../../client/src/geo/README.md) and the rendered frontages. The addresses below establish the street side. They do not establish exact door coordinates or present-day access.

## Street evidence

| Location | Address checks and modelling notes |
| --- | --- |
| Trinity Street, east | [9 Astrid & Miyu](https://www.astridandmiyu.com/pages/cambridge-boutique), [15 Hobbsons](https://www.hobbsons.co.uk/), [16 The Ivy](https://ivycollection.com/restaurants-near-me/the-ivy-south-east/the-ivy-cambridge-brasserie/), [17 Permit Room](https://www.permitroom.co.uk/locations/), [18 Cubitts](https://cubitts.com/blogs/stores/cambridge), [19 TOAST](https://www.toa.st/pages/toast-cambridge). See [trinityShops.ts](../../client/src/three/trinityShops.ts). Nos. 17 and 18 share a wall. The Blue Boar accommodation overlaps nos. 15–19. Redirect only the individual shop nodes and frontage markers there. |
| Sidney Street, west | 52 Lakeland from the local node and [NorthSidney.tsx](../../client/src/three/NorthSidney.tsx), [53 Ryman](https://www.ryman.co.uk/storefinder/ryman-cambridge/stationery/arts-crafts/art-materials), [54 Blank Street](https://www.blankstreet.com/en-US/locations). The split between 53 and 54 follows the rendered wall. The current tenancy of 52 needs independent confirmation. |
| Bene’t Street and All Saints’ Passage | [3 The Bath House](https://www.greeneking.co.uk/pubs/cambridgeshire/bath-house/find-us), [Jack’s Gelato at 6 Bene’t Street and 7 All Saints’ Passage](https://www.jacksgelato.com/opening-times). The unqualified name still leads to Bene’t Street. The projecting frontage is modelled in [BenetStreet.tsx](../../client/src/three/BenetStreet.tsx). |
| Peas Hill and St Mary’s Passage | [10 Peas Hill](https://pintshop.co.uk/locations/cambridge/) shares the Pint Shop entrance at node `n1643402550`. On the south side of the passage, [1 The Senate](https://towncentre.app/cambridge/the-senate), [3 Sahara](https://saharalondon.com/pages/cambridge) and [4 Iris & Violet](https://www.visitcambridge.org/place/iris-violet/) face the church. No. 4 shares a large footprint with G. David on a different street. |
| Rose Crescent, inside bend | [12 Dulcis](https://www.dulcis-cambridge.co.uk/), [13 L’Occitane](https://uk.loccitane.com/store?id=27OCST004), [14 Jo Malone](https://www.theukhighstreet.com/store/5660/137753/325/), [17 The Department of Magical Gifts](https://www.findglocal.com/GB/Cambridge/2261171867442720/The-Department-of-Magical-Gifts) and [18 The Little Gift Shop](https://capturingcambridge.org/centre/trinity-street/18-rose-crescent-the-little-gift-shop-on-the-corner/). [The block](../../client/src/three/blocks/w137017433.ts) has a single rendered shop at 17. Keep [Once Upon a Time](https://towncentre.app/cambridge/once-upon-a-time) searchable at the same address. The relationship between the two names is unverified. |
| King Street, south | [2, 13 Weeks](https://find-and-update.company-information.service.gov.uk/company/12805775) is a registered address, with no confirmation of walk-in service. [2–4 d’Arry’s](https://www.darrys.co.uk/contact-us/) also hosts [The Cheesemonger](https://thecheesemonger.co.uk/the-cheesemonger/). [6–8 The Handsome Prince](https://www.thehandsomeprince.co.uk/), [10–12 Kimchili](https://www.kimchili.co.uk/) and [14–16 Corpus Gallery](https://www.corpus-gallery.com/) follow [YusufHamied.ts](../../client/src/three/YusufHamied.ts). The gallery’s own address takes precedence over the map node tagged 18. |
| Market Square | For Coe’s, use the sign over counter 83 in [Stalls.ts](../../client/src/three/Stalls.ts) and the aisle between roofs `w400160683` and `w400160684`. The approach is from the north. Frank’s Burgers occupies the south end. The current real-world stall allocation is unverified. |

## Additional storefront checks · 17 December 2026

See the separate [King’s Parade and Bene’t Street](parade-approaches.md) and [Trinity Street](trinity-approaches.md) notes for the door positions and named aliases. Each camera is an estimate at pedestrian height. The original mapped node and the marker on the public door both lead to the same walkable position.

### Rose Crescent

The outside of the bend shares a single terrace, [w1288730353](../../client/src/three/blocks/w1288730353.ts). The [nine stops](../../client/src/geo/roseApproaches.ts) follow its window bays from Trinity Street to Market Hill. No whole-building redirect is safe on either side of this lane.

| Door | Evidence |
| --- | --- |
| 1, 3 and 4 | [Neal’s Yard Remedies](https://www.nealsyardremedies.com/a/stores/locations/cambridge-store), [Joseph Cheaney & Sons](https://www.cheaney.co.uk/cambridge-i119) and [Cellini](https://cellini.co.uk/contact-us) |
| 5, 5A and 6 | [Molton Brown](https://www.locaji.co.uk/cambridgeshire/cambridge/molton-brown-cambridge/343445/) and [Jimmy Fairly](https://www.jimmyfairly.com/en-gb/pages/stores/cambridge) have street-level shops. [La Raza](https://laraza.co.uk/) gives 4–6 as its address. The in-game stair door between the two shops is also searchable at 5A, following n302366787. |
| 7–8, 9 and 11 | [R.M.Williams](https://www.rmwilliams.com/uk/cambridge.html) spans two bays. Use its southern door. [McDonald’s](https://www.mcdonalds.com/gb/en-gb/location/cambridge/cambridge/9-rose-crescent/8260451.html) is north of the carriage doors. [Loake](https://www.alumni.cam.ac.uk/benefits/camcard/loake-shoemakers-cambridge) faces the south end. |

### Sidney Street, Market Street and Downing Street

- [Next](https://www.next.co.uk/storelocator/cambridge-sidneystreet/0568) at 13–15 Sidney Street occupies w1047150807. Its vertex average falls deep in the rear of the shop. Use the central opening below the gable instead. The door frame, window divisions and colours are estimates from [Mr Ignavy’s photograph](https://www.geograph.org.uk/photo/5293057). The [existing textures and credits](../../client/public/sidney-south/credits.html) cover different years. Window stock and signage can change.
- [Pizza Pilgrims](https://www.pizzapilgrims.co.uk/pizzerias/cambridge/) at 59 Sidney Street occupies the corner of w1099846442. Aim at the door on the Market Street return. Search for Unit A to distinguish it from Unit B and the building’s own viewpoint. [Scribbler](https://www.cambridgeonline.co.uk/listings/60368/) at 2 Market Street uses n2382449978 on w1288730363. Both targets follow [the photographed elevations](../../client/src/three/SouthernSidney.tsx).
- [Tapi](https://www.tapi.co.uk/stores/cambridge-within-john-lewis) is a concession inside John Lewis at 10 Downing Street. Keep the pin on n13343462329 and show the exterior of w40937939. There is no separate shopfront on Downing Street.

## Exterior stops

- The [Great Gate](https://www.christs.cam.ac.uk/great-gate) on St Andrew’s Street is the main entrance to Christ’s College. Node `n1607012452` on `w147487949` is the subject. The [Upper Hall](https://www.christs.cam.ac.uk/facilities/canteen) and [library](https://www.christs.cam.ac.uk/library-and-archives/third-court-library) retain their own geographic markers. Both visits end at the gate. The cycle court and chapel retain separate destinations.
- The [Whale Café](https://www.museum.zoo.cam.ac.uk/visit-us) shares the museum’s [approach through Pembroke Arch](https://www.museum.zoo.cam.ac.uk/visit-us/access-information). The playable walk ends outside the arch on Downing Street.

## Additional approaches checked on 18 December 2026

The street notes list the source IDs, dated evidence and remaining visual gaps against `cb1cdd4`.

| Area | What to check |
| --- | --- |
| [Bridge Street and All Saints’ Passage](bridge-approaches.md) | The Lilac Rose doorway, passage shops and uncertain tenancies |
| [Trinity Street](trinity-approaches.md) | No. 6 and the three separate doors on the 35–37 frontage |
| [Market Square and Market Passage](market-approaches.md) | Opposite sides of the square and shared retail buildings |
| [Sidney Street](sidney-approaches.md) | Shared footprints, upper floors and the former cinema on Hobson Street |
| [Sussex Street](sussex-approaches.md) | Two salon nodes, the passage and the former music showroom |
| [Grand Arcade and Lion Yard](arcade-approaches.md) | The Premier Inn lobby, the BPP recess, both photo booths and Post Office Terrace |
| [Guildhall Street and the lanes](guildhall-approaches.md) | Short views, street corners and [Parsons Court](core-junctions.md) |
| [Southern streets and Mill Lane](southern-approaches.md) | Shop bays, shared college entrances and the Dolby Quarter gatehouse |

An authored approach has a subject on the map and a safe place to stand. [Original shop nodes](../../client/src/geo/frontageNodes.ts) bind older or duplicate labels to a particular stop by ID. Clicking a label uses the exact stop. A free pin on clear ground keeps its position. On a blocked surface the nearest registered subject within 17 cm is accepted to cover pointer rounding at search zoom. Only documented single-frontage buildings redirect an entire footprint.

### Shared and conflicting addresses

Checked on 18 December 2026. The [catalogue](../../tools/buildings/README.md) links the individual street views to the site records. The physical shop order and map nodes determine which side of the street to face.

- At [Radcliffe Court](../../tools/buildings/sites/w212711605.json), [Five Guys](https://restaurants.fiveguys.co.uk/east-of-england/18-market-street) and the [2025 Tortilla inspection](https://ratings.food.gov.uk/business/1472671) both give 18 Market Street. [Tortilla’s directory](https://www.tortilla.co.uk/restaurants) gives Unit 1, 18 Market Hill. Both restaurants appear for 18 Market Street. Either spelling with Unit 1 selects Tortilla, one door east of Five Guys. The unqualified 17–18 Market Hill frontage belongs to [Mappin & Webb](market-approaches.md).
- The [three shops at 19–22 Market Street](../../tools/buildings/sites/w1211951046.json) have separate numbers and a shared building view. [Taco Bell’s inspection](https://ratings.food.gov.uk/business/1527807/tacobell-cambridge-cambridge) gives 10 Market Street. The source node says Market Passage. Both resolve to the same frontage.
- The [Sidney Street supermarket](https://stores.sainsburys.co.uk/0728/sidney-street) and [Heffers](https://www.lib.cam.ac.uk/files/1abuymap.pdf#page=1) are on opposite sides of the Blue Boar complex. Use 20 Trinity Street for Heffers. No. 19 retains [TOAST](https://www.toa.st/pages/stores).
- [Bodies in the Bookshop](https://bodiesinthebookshop.co.uk/pages/contact) uses 1A Botolph Lane, next to [Espresso Lane](https://www.espressolane.co.uk/find-us/) at no. 1. The surgery [confirms 56 Trumpington Street](https://www.trumpingtonstreetmedicalpractice.co.uk/contact). The number plate and pull are approximate visual cues.

## Review

Run `npm run verify:destinations` for the directory and `npm test` for simulated walks. Use `node tools/atlas/render.mjs --blocks approach-n2382422540 approach-w149032883 approach-n2712508021 christs-gate w131662340` for example eye-level checks. For other shops, append the node ID to `approach-`, using the building ID when the approach has no node. Independent block cameras also accept the bare building ID. Captures stay in `test-results/blocks`.

These checks cover navigation and camera direction. Some photographs still show older tenants, especially on Trinity Street and at 54 Sidney Street. Some St Mary’s Passage and All Saints’ Passage units have generic windows. Do not treat the approach checks as a street-fidelity grade.
