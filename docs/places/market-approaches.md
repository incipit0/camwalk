# Market Hill, Market Passage and the two food vans

Checked 18 December 2026 against base `cb1cdd4`. The [eleven stops](../../client/src/geo/marketApproaches.ts) use the [central OpenStreetMap extract](../../client/src/geo/README.md). Each marker is on a frontage or serving hatch. The player stands on the public side facing it. The coordinates are estimates in CamWalk metres. The sources below establish addresses and relative positions. None establishes an exact threshold or guarantees access.

## Market Hill

| Frontage | Source and placement |
| --- | --- |
| North side, `w13864148` | [GAIL’s](https://gails.com/pages/cambridge-market-hill) and its [3 June 2025 inspection](https://ratings.food.gov.uk/business/1615492) give 20–21. Use the centre bay below the bakery sign at the St Mary’s Street end. [Mappin & Webb](https://www.mappinandwebb.com/rolex-certified-pre-owned/contact/cambridge) gives 17. The mapped 17–18 range remains searchable. Aim at the recessed entrance between the watch cases in the [St Michael’s Court model](../../client/src/three/blocks/w13864148.ts). Barbour at 16 keeps its own stop. |
| East side, `w1211948489` and `w1211948490` | The [6 February 2025 inspection](https://ratings.food.gov.uk/business/1589503) places Popeyes at 3–4. The original node `n2382470246` is inside no. 4. The [photograph used by the model](../../client/public/market-hill/145.jpg) shows the signed opening on the southern half, no. 3. The game repeats some of the lower glazing. |
| East side, `w1211948488` | [lululemon’s store listing](https://www.lululemon.co.uk/en-gb/stores?storeId=60200) and the [2025 property particulars, p. 2](https://fmx.co.uk/wp-content/uploads/FMX_Cambridge-2-Market-Hill-FINAL.pdf#page=2) give 2 Market Hill. Two adjacent outlines carry that number. Node `n2382470244` sits in the northern one. Aim at the open double door between the white display windows in [the Market Hill photograph](../../client/public/market-photo/1-3.webp), 54% along this wall from the north. |
| East side, `w1211948487` | [Stazione](https://www.stazionecambridge.co.uk/contact-us/) lists 1 Market Hill and a second entrance on Petty Cury. Its [14 March 2026 inspection](https://ratings.food.gov.uk/business/1472776) gives 2A, retained as an alias. Use the narrow dark door between lululemon and Optical Express. [Optical Express](https://www.opticalexpress.co.uk/clinic-finder/cambridge-petty-cury) identifies the corner clinic as 39–41 Petty Cury. Keep its existing stop and the 1–3 Market Hill overview separate. |
| West side, `r2196957` | [Hugo Boss](https://www.hugoboss.com/uk/boss-store-30-market-hill-cambridge/) occupies the [corner at 30](https://www.greatercambridgeplanning.org/media/zeacox4s/st-mary-s-passage.pdf#page=2). The [21 February 2017 photo](../../client/public/market-hill/20.jpg) shows its door facing the square. [Anthropologie](https://www.anthropologie.com/en-gb/stores/cambridge-england) gives 31–33, further south towards Peas Hill. The [model](../../client/src/three/blocks/marketHostel.ts) separates the dark-framed Boss shop beneath the turret from the white frontage to its south. The Boss stop looks towards the corner window, with the entrance to its left. Shop widths and door positions are estimates. |

Photo credits are in [Market Hill](../../client/public/market-hill/credits.html) and [Market Hill shops](../../client/public/market-photo/credits.html).

## Market Passage

Both mapped nodes are inside `w1288730359` and carry the range 10–15. [Ta Bouche](https://tabouche.co.uk/) uses that range. Its stop faces the west wall on the stretch leading to Market Street, estimated from `n302365014`. The [west elevation](../../client/src/three/blocks/w1288730359.ts) follows the paired arches and pale pilasters in the [2016 appraisal, p. 1](https://greatercambridgeplanning.org/media/1521/historic-core-appraisal-2016-market-passage.pdf#page=1). [Jo Edkins’s southward view](https://theedkins.co.uk/jo/walks/lamarket2b.jpg) from 6 August 2010 shows the awnings and the long dark shopfront opposite. The glazed doors line up with the existing stop. Their exact position remains uncertain.

[Mash](https://mashcambridge.com/contact) gives 15. Use the door below the MASH sign on the north-facing wall in [EastFrontages.ts](../../client/src/three/EastFrontages.ts), opposite Town and Gown. The bar, club and theatre each have a separate stop.

## Market Square

The [14 July 2026 Cambridge Alumni article](https://www.alumni.cam.ac.uk/magazine/issue-108/trailer-of-life) identifies the two vans and their nicknames. A [Varsity guide, p. 25](https://archive.varsity.co.uk/823.pdf#page=25) places the Van of Life towards Rose Crescent and Uncle Frank’s towards Grand Arcade. These are mobile traders. Their nightly positions and serving sides can vary.

The local map names the outlines directly. [Architecture.ts](../../client/src/three/Architecture.ts) draws hatches on both long sides. Use the north-west hatch of Trailer of Life (`w400160677`) towards Market Street and the south hatch of Frank’s Burgers (`w400160686`) towards the Guildhall. Both stops face the counter at eye level. Keep Coe’s separate in the covered aisle to the north of Frank’s.
