# Bridge Street and All Saints’ Passage arrivals

Checked 18 December 2026 against core revision `cb1cdd4`. The [nine stops](../../client/src/geo/bridgeApproaches.ts) keep the original [OpenStreetMap](../../client/src/geo/README.md) nodes as pin targets. Each map marker sits on the street-facing wall. Walking and teleport use the same clear point on the 1.2 m navigation grid.

The extract has no public entrance nodes for these units. The targets are estimates from the shop locations, street numbers and [generic building bays](../../client/src/three/Architecture.ts). Lilac Rose has a dedicated entrance. Serena and Grace’s line up with rendered doors. The remaining six views show the relevant window bays. Level cameras stand 3.3–4.3 m from their wall targets to keep the ground floor in view.

## Bridge Street

Use the two sides of [w9042753](https://www.openstreetmap.org/way/9042753). This narrow shared street has little room between the modelled kerbs and walls. The cameras stand within 0.8 m of the street axis and face the appropriate row. The [Cambridge Historic Core Appraisal, pp. 5–6](https://www.greatercambridgeplanning.org/media/ajqhfgg0/bridge-street.pdf#page=5) records the two rows.

| Address and evidence | Node and building | Street view |
| --- | --- | --- |
| 3 · [Soho Fine Art](https://sohofineart.co.uk/gallery/cambridge/), with an exhibition listed for 5 December 2026 | `n2384354588` · [w965378225](https://www.openstreetmap.org/way/965378225) | North-east side, on the southern section nearest the Jesus Lane junction. |
| 4 · [Sevenwolves](https://sevenwolves.co.uk/pages/contact-us), [address history from 2011](https://capturingcambridge.org/centre/bridge-street/4-bridge-street/) | `n2384354592` · `w965378225` | North-east side, past the bend in the wall. The directory keeps Seven Wolves and accepts the single-word spelling. |
| 71 · [Lilac Rose](https://lilacrose.co.uk/) | `n2384364515` · [w1288738590](https://www.openstreetmap.org/way/1288738590) | South-west side. The [street elevation](../../client/src/three/blocks/w1288738590.ts) restores the entrance where the wall coincides with the St John’s range `w263621282`. |
| 72 · [Pure Source](https://www.puresourceonline.com/) | `n2384364519` · [w965378226](https://www.openstreetmap.org/way/965378226) | First window south of the join with 71. [Historic England groups 71–72](https://historicengland.org.uk/listing/the-list/list-entry/1126230). The mapped node lies inside the corner block. The precise division is uncertain. |
| 73 · [Serena Jewellery](https://www.serenajewellery.com/pages/contact-us) | `n2384364510` · `w965378226` | The node is nearer the passage. [Historic England’s 1972 listing](https://historicengland.org.uk/listing/the-list/list-entry/1126231) describes blank panels on the passage side. Aim at the door facing Bridge Street. |

At no. 71 the [Love Cambridge interview](https://www.love-cambridge.com/hidden-gems/meet-the-owners/meet-amanda-and-mark/) and its [June 2021 upload](https://www.love-cambridge.com/hidden-gems/wp-content/uploads/sites/2/2021/06/43419564-scaled-e1624547283158.jpg) show the central entrance, light fascia and two clothing displays. The photo’s capture date is unknown. The [1972 listing](https://historicengland.org.uk/listing/the-list/list-entry/1126230) records the painted plaster, sashes and paired dentil cornice. The [site record](../../tools/buildings/sites/w1288738590.json) notes the estimates. The door stays closed. The block preview and the directory share one camera.

## All Saints’ Passage

The [2016 appraisal, pp. 1–3](https://www.greatercambridgeplanning.org/media/s41a5lct/all-saints-passage.pdf) locates the surgery and shops on the north side of [w3993016](https://www.openstreetmap.org/way/3993016), opposite Whewell’s Court. The [August 2019 independent shops directory](https://www.love-cambridge.com/wp-content/uploads/2019/12/Map-JULY19-480x350mm-v1-_proof-5.pdf#page=1) records the older names. The stops follow the numbered frontages from the garden towards Bridge Street.

| Address and evidence | Node and building | Street view |
| --- | --- | --- |
| 2 · [Bridge Street Medical Centre](https://www.bridgestreetmedicalcentre.com/about-us) | `n2384369054` · [w965378230](https://www.openstreetmap.org/way/965378230) | Middle bay of the short wall on the passage, west of the cheese shop. |
| 4 · [The Cambridge Cheese Company](https://www.cambridgecheese.com/pages/faqs), [27 September 2025 inspection](https://ratings.food.gov.uk/business/1473252) | `n1248007975` · `w965378226` | Between two windows on the western part of the long wall. [The Indie, issue 17](https://indiecambridge.com/wp-content/uploads/2025/11/The-Indie-17-low-res.pdf#page=19) gives 4A, included as a search alias. |
| 5 · Prohibido in the 2019 directory | `n2384369077` · `w965378226` | Window between 4 and 6. The map retains a former tenant. [Cambridge Edition, 2 March 2020](https://cambsedition.co.uk/food-drink/the-sweet-spot/) reports the new chocolate shop and [Hill St.](https://www.hill.st/) lists this address. |
| 6 · [Grace’s Accessories](https://gracesaccessories.co.uk/pages/about-us) | `n2384369060` · `w965378226` | Door just west of the existing Jack’s Gelato stop at 7. The [May 2025 letting particulars](https://assets.savills.com/properties/GB1134L371064/4a848f2b246cbbe68e6cb54b38f5b12c-6-all-saints-passage.pdf) show a door to the right of the display. Current occupancy is uncertain. |

Keep the individual pins on `w965378226`. Redirecting its entire footprint to one street would put visitors to the other side around the corner. The [central shop navigation test](../../server/test/navigation.test.ts) checks searches, original nodes, wall pins, landing direction and a walk from King’s Parade for every stop.
