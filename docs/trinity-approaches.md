# Trinity Street shop arrivals

Checked 17 December 2026. The [seven stops](../client/src/geo/trinityApproaches.ts) use the street elevations in [trinityShops.ts](../client/src/three/trinityShops.ts) and the mapped building and POI IDs in the core layer. Each walk ends outside, looking at the entrance or display. Camera positions and door centres are estimated. The street numbers below follow shop addresses, which can span two footprints. The owners of overlapping college staircases have separate arrivals.

| Side | Entrance and evidence | Model and limitations |
| --- | --- | --- |
| East | 14A, [2648 farewell event on 8 November 2024](https://ra.co/events/2026789) | The basement doorway on w1288648571 is south of the main Free People sign at no. 14. Keep 2648 searchable by its old name. The current use is unconfirmed. |
| East | 23–24, [Clarendon Fine Art](https://trade.clarendonfineart.com/collections/cambridge) | w1288648586 opposite Great Gate. The 30 September 2023 Junior Parlour photograph shows the gallery entrance on the right of its central pilaster. |
| West | 27–28, [Jigsaw](https://www.jigsaw-online.com/blogs/news/jigsaw-visits-cambridge), [2022 record](https://www.geograph.org.uk/photo/7782902) | w1288738591. The shop occupies both numbers. Replacement glazing and doors conceal the bank posters and cash machine in the older photograph. Door widths and shop fittings are estimates. The separate college entrances at the back remain distinct. |
| West | [29–30](https://www.fashyas.com/GB/Cambridge/100411348850040/Seasalt-Cornwall), [Seasalt Cambridge](https://www.seasaltcornwall.com/locations/cambridge) and the [Cambridge shop team's streetscape](https://www.seasaltcornwall.com/blog/hometown-guide-cambridge) | w1288738585 and the north part of w1288738589. The model estimates the blue joinery, glazed fanlights and clothing displays. The camera targets no. 29. |
| West | 31, [SageBrown](https://sagebrown.co.uk/pages/shops) | The southern bay of w1288738589. The 1983 photograph of 30–31 establishes the bay division. The later shop photograph shows 31 on the fascia. |
| West | 32, [Monsoon Boutique](https://www.monsoon.co.uk/stores/?country=GB) | w1288738586. [18 November 2023 reference](https://www.geograph.org.uk/photo/7725460) for the dark fascia, warm lettering and illuminated arches. Display details are estimates. |
| West | 38, [Sweaty Betty](https://www.sweatybetty.com/shop-details/cambridge-024) | w1288738587. The door is set between the display bays south of Rohan. |

[Trinity photo credits](../client/public/trinity/credits.html) identify the existing photographs. No external image is shipped by this change. The old Buckles and children's clothing signs in the 1983 image are excluded. The upper windows use that image as an estimate of the repeated upper bays. The Arthur Shepherd shopfront in the no. 32 photograph is replaced with a model of Monsoon. Display figures, door widths and glazing divisions are estimates.

Review with `node tools/atlas/render.mjs --blocks approach-n302359385 approach-n2379150443 approach-n2379150454 approach-n2379150455 approach-n2379150435 approach-n2379150440 approach-n2379150446`. The [navigation test](../server/test/navigation.test.ts) checks the physical pin, original POI, aliases, arrival yaw and a capsule walk to every shop.
