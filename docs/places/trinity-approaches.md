# Trinity Street shop arrivals

Checked 17 December 2026. The [seven stops](../../client/src/geo/trinityApproaches.ts) use the street elevations in [trinityShops.ts](../../client/src/three/trinityShops.ts) and the mapped building and POI IDs in the core layer. Each walk ends outside, looking at the entrance or display. Camera positions and door centres are estimated. The street numbers below follow shop addresses, which can span two footprints. The owners of overlapping college staircases have separate arrivals.

| Side | Entrance and evidence | Model and limitations |
| --- | --- | --- |
| East | 14A, [2648 farewell event on 8 November 2024](https://ra.co/events/2026789) | The basement doorway on w1288648571 is south of the main Free People sign at no. 14. Keep 2648 searchable by its old name. The current use is unconfirmed. |
| East | 23–24, [Clarendon Fine Art](https://trade.clarendonfineart.com/collections/cambridge) | w1288648586 opposite Great Gate. The 30 September 2023 Junior Parlour photograph shows the gallery entrance on the right of its central pilaster. |
| West | 27–28, [Jigsaw](https://www.jigsaw-online.com/blogs/news/jigsaw-visits-cambridge), [2022 record](https://www.geograph.org.uk/photo/7782902) | w1288738591. The shop occupies both numbers. Replacement glazing and doors conceal the bank posters and cash machine in the older photograph. Door widths and shop fittings are estimates. The separate college entrances at the back remain distinct. |
| West | [29–30](https://www.fashyas.com/GB/Cambridge/100411348850040/Seasalt-Cornwall), [Seasalt Cambridge](https://www.seasaltcornwall.com/locations/cambridge) and the [Cambridge shop team's streetscape](https://www.seasaltcornwall.com/blog/hometown-guide-cambridge) | w1288738585 and the north part of w1288738589. The model estimates the blue joinery, glazed fanlights and clothing displays. The camera targets no. 29. |
| West | 31, [SageBrown](https://sagebrown.co.uk/pages/shops) | The southern bay of w1288738589. The 1983 photograph of 30–31 establishes the bay division. The later shop photograph shows 31 on the fascia. |
| West | 32, [Monsoon Boutique](https://www.monsoon.co.uk/stores/?country=GB) | w1288738586. [18 November 2023 reference](https://www.geograph.org.uk/photo/7725460) for the dark fascia, warm lettering and illuminated arches. Display details are estimates. |
| West | 38, [Sweaty Betty](https://www.sweatybetty.com/eu/shop-details/cambridge-024) | w1288738587. The entrance is recessed between the two displays. The south window turns onto Trinity Lane. |

No. 38 was rechecked on 21 December 2026. The shop’s listing supplies its name and number. [Smb1001’s photograph](../../client/public/trinity/38.jpg) supplies the two displays, entrance and leaded fanlights. [Jo Edkins’ view of 23 July 2019](https://www.theedkins.co.uk/jo/walks/listed/martr38.jpg) shows the window return below the lane plate. [Historic England 1400890](https://historicengland.org.uk/listing/the-list/list-entry/1400890) lists the wall-mounted Richardson Candle at No. 38. The photograph places the lantern and the iron guards. The depth of the lobby, bay angles, lantern dimensions and paint are estimates. The entrance on the lane is modelled once on the overlapping Angel Court footprint (w680923107).

[Trinity photo credits](../../client/public/trinity/credits.html) identify the existing photographs. No external image is shipped by this change. The old Buckles and children's clothing signs in the 1983 image are excluded. The upper windows use that image as an estimate of the repeated upper bays. The Arthur Shepherd shopfront in the no. 32 photograph is replaced with a model of Monsoon. Display figures, door widths and glazing divisions are estimates.

Review with `node tools/atlas/render.mjs --blocks approach-n302359385 approach-n2379150443 approach-n2379150454 approach-n2379150455 approach-n2379150435 approach-n2379150440 approach-n2379150446`. The [navigation test](../../server/test/navigation.test.ts) checks the physical pin, original POI, aliases, arrival yaw and a capsule walk to every shop.

## Separate entrances at 6 and 35–37

Checked 18 December 2026 against core revision `cb1cdd4`. The [four additional stops](../../client/src/geo/trinityUnits.ts) keep each shop’s name, street number and original OpenStreetMap node together. The block views for Giles & Co at no. 4 and the full 35–37 row remain separate. All four door targets are estimates from the model.

| Side | Address and evidence | Door target |
| --- | --- | --- |
| East | 6 · [Cambridge Contemporary Art](https://www.cambridgegallery.co.uk/about-us/), [2014 Cambridge Art Map](https://www.cambridgeartsalon.org.uk/wp-content/uploads/2014/07/Map-listing-v4.pdf#page=1) | `n2379150444` on [w1099847936](../../client/src/three/blocks/w1099847936.ts). The recessed entrance lies between the gallery displays, north of the blue door that separates the gallery from Giles & Co. |
| West | 35 · [Aesop](https://www.aesop.com/stores/gb/cambridge/2037.html) | `n4566835981` on `w1288738592`. The brown recessed door is immediately left of the curved glass when facing the shop. |
| West | 36 · [Up & Running](https://upandrunning.co.uk/pages/up-running-cambridge) | `n2379150439` on `w1288738592`. Aim under the narrow arch numbered 36, to the right of the running display. The directory also accepts “Up and Running”. |
| West | 37 · [Rohan](https://www.rohan.co.uk/our-shops/cambridge/) | `n2379150453` on `w1288738592`. The grey arch numbered 37 is between the Rohan display and the next shop’s black frame. |

The upper windows at Nos. 35–37 were checked again on 21 December 2026. The two views from May locate the hanging sign and the empty projecting brackets on the brick piers. The fine loops on the guards come from the existing photographs. Where an arm crosses the view, adjacent brickwork or glazing supplies the obscured part. The depth and shape of the metalwork are estimates.

The [site record](../../tools/buildings/sites/w1288738592.json) links the two west-side photographs from 23 May 2026. The [Aesop photograph](../../client/public/trinity/aesop.jpg) also shows the separate doorway at 36. The [Rohan photograph](../../client/public/trinity/rohan.jpg) shows 37. The three targets follow the projected openings in [trinityWest.ts](../../client/src/three/trinityWest.ts). Review them and the gallery with `node tools/atlas/render.mjs --blocks approach-n2379150444 approach-n4566835981 approach-n2379150439 approach-n2379150453`.
