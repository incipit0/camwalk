# Sussex Street and Hobson Street

Checked 18 December 2026 against base `cb1cdd4`. The [16 stops](../../client/src/geo/sussexApproaches.ts) cover 17 source shop nodes along the pedestrian way `w3993029` and the northern part of `w80997314`. All six building outlines are in the [central OpenStreetMap extract](../../client/src/geo/README.md). The building catalogue has no individual frontage records for them. The coordinates estimate street-level views in game metres. They do not establish exact door positions, opening hours or indoor access.

## Reading the street

The [Sussex Street appraisal](https://www.greatercambridgeplanning.org/media/3fqhk3q4/sussex-street.pdf#page=1) shows the arcade, the private upper gallery and the bridge near Hobson Street. The [Hobson Street appraisal](https://www.greatercambridgeplanning.org/media/a2njyths/hobson-street.pdf#page=1) places the Sussex House shops on the west side. The [street survey](../../tools/streets/east.json) records the September 2020 view at 29 Hobson Street and July 2024 views at 8 and 14 Sussex Street.

Use [EastFrontages](../../client/src/three/EastFrontages.ts) for modelled shop doors and [EastPaving](../../client/src/three/EastPaving.ts) for kerbs, columns and the bridge. Where a rendered wall spans several units, use the order of the numbered shop nodes along that wall. Only the named nodes and façade pins should redirect. Whole-building redirects would also catch college rooms and shops on other streets.

## Sussex Street

Walk from Sidney Street towards Hobson Street on the south side, then return along the north side.

| Units | Building | Address evidence and sight line |
| --- | --- | --- |
| 1 | `w135595261` | [Cambridge Leather Bags](https://www.yell.com/biz/cambridge-leather-bags-cambridge-1288641/) has a named modelled frontage before the stairs. The directory and local node agree on the number. Current tenancy is unconfirmed. |
| 3–4, 5–7, 8 | `w13863738` | [Clinica](https://clinicaskin.co.uk/contact/), [Dogfish](https://www.dogfishmen.com/) and [Ricci Rizzo](https://riccirizzo.com/opening/) share one rendered window run. Use the central Dogfish door and estimate the other two positions along the arcade. The views clear the gallery supports and [café furniture](../../client/src/three/SussexCourt.ts). |
| 9, 10–11 | `w147456536` | [Robert Graham](https://robertgraham1874.com/stores/) lists 9 in its December 2026 hours. Aim at the short return before the private stairs. [Tatties Café](https://ratings.food.gov.uk/business/1473374/tatties-cafe-cambridge) was inspected at 10–11 on 24 March 2026. Its camera faces the exposed side of the modelled door beside the bridge pier. |
| 12 | `w147456505` | [Roundhouse](https://roundhousedesign.com/about-us/showrooms/roundhouse-cambridge/) gives 12 Sussex Street. Use the short, unsigned face of Hobson Court at the corner. |
| 13, 14 | `w147456534` | [Lucy & Yak](https://lucyandyak.com/pages/cambridge-store) moved from Green Street to 13 in [March 2025](https://www.theindustry.fashion/lucy-yak-to-relocate-and-upsize-cambridge-store/). [Millers Music](https://millersmusic.co.uk/pages/book-a-demonstration) gives 14. Its [closure notice](https://millersmusic.co.uk/pages/opening-hours) says the showroom closed permanently from 11 December. Keep the former showroom searchable on the Sidney Street side of the bridge. The old model still shows a Millers sign on the Hobson Street side, where Lucy & Yak is now mapped. |
| 15–16, 17–19, 20 | `w147456534` | [Trotter & Deane](https://trotteranddeane.co.uk/pages/cambridge), [Bravissimo](https://www.bravissimo.com/shops/cambridge/) and [Cambridge Framing Centre](https://www.cambridgeframingcentre.co.uk/contact-us) follow the three signed bays back towards Sidney Street. |

The salon's [2025 opening hours](https://riccirizzo.com/opening/) give one address, 8 Sussex Street. The addressed node `n4566837193` reads **Riccrizzo** in Harrington House. The unnumbered node `n13630126403` reads **Riccirizzo** in adjoining Sussex House, closer to Hobson Street. Both names and both source pins lead to the Sussex Street frontage. A second public entrance is unverified.

## Hobson Street

| Units | Building | Address evidence and sight line |
| --- | --- | --- |
| 29, 31 | `w147456536` | [Arthan Furniture](https://www.arthanfurniture.co.uk/) and [Tattoo Crazy](https://www.tattoocrazy.co.uk/contact.html) face east. Use the two southernmost shop doors on the long west elevation. Both bays are unsigned in the model. |
| 42, 44 | `w1038002873` | The [21 November 2025 inspection](https://ratings.food.gov.uk/business/1878668) lists the whole 40–44 range for Lei Yue Mun. Its [August 2025 filing](https://find-and-update.company-information.service.gov.uk/company/16489440/filing-history) and local node use 42. [Reeds Hair](https://www.reedshair.com/contact/reeds-hair-cambridge/) gives 44. The restaurant occupies the southern signed bay in the model and the salon the northern bay. Face both across the road from the wider west pavement. |

## Checks

The [central shop navigation test](../../server/test/navigation.test.ts) checks names, addresses, pins, viewing direction and a simulated walk from King’s Parade. A local Rapier check also covered the second salon pin and walked the list in both directions. Across these 16 stops, the largest planned endpoint gap from King’s Parade was 0.76 m. The largest simulated walking gap was 0.83 m. These figures measure arrival accuracy in the game. The unsigned units and the outdated sign still need visual work.
