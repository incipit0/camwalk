# Grand Arcade, Lion Yard and St Andrew’s Street

Checked 18 December 2026 on `cb1cdd4`. The [approach list](../../client/src/geo/arcadeApproaches.ts) uses the [local OpenStreetMap data](../../client/src/geo/README.md) committed 16 December in `bb7dbc6`. Positions are estimates in CamWalk metres. The map can accept a click on the original shop node or on its frontage. Indoor destinations keep their own geographic pins. All walks here end outside.

## Grand Arcade

The [August 2023 centre plan](https://www.grandarcade.co.uk/wp-content/uploads/2023/08/Grand-Arcade-Cambridge-Map-August-2023.pdf) shows the public entrance on St Andrew’s Street, the internal lifts, lower-ground cycle park and neighbouring street units. Use the [existing entrance](../../client/src/geo/stAndrews.ts) on `w273015950` for both Photo-Me booths. The St Tibb’s Row service road and the car ramp on Corn Exchange Street have separate destinations.

- The original **Photo-Me** result is `n14028804623` on level 2. The ground-floor machine `n14028804624` appears as **Photo-Me · Grand Arcade ground floor**. The [25 September 2026 machine register](https://photobooth.joelin.cc/en/uk/idphoto/cb/) lists multiple machines at this centre. Floors come from the local nodes. The register does not verify individual locations or operation.
- [Primo Cycles](https://www.primocycles.co.uk/primo-cycles-grand-arcade-store/) gives 10 Corn Exchange Street. [Camcycle’s directions](https://www.camcycle.org.uk/resources/cycleparking/grandarcade/) place the shop in the cycle park beyond the car ramp when approaching from Downing Street. From `n10314003652`, aim at cycle entrance `n12656779316` on `w5236376`, where `w516601011` ends. The matching building name on `w1095394771` at 1–2 Wheeler Street conflicts with this address. Keep that building independent. See the [October 2024 street checks](../../tools/streets/market.json) at m02 and m03.

## Street doors

On the west side of St Andrew’s Street, numbers increase southwards from the arcade towards Downing Street. The café door is mapped. For the next three shops, the sight line ends at the middle of the individual street wall. The units at 23 and 25 retain their own frontages.

| Address | Source node and building | Evidence |
| --- | --- | --- |
| 19–20 St Andrew’s Street | `n2052643524`, `w1212210960` | [Caffè Nero, inspected 22 April 2026](https://ratings.food.gov.uk/business/1473087). The café extends across no. 19, `w1212210961`. Door `n12046569944` is on no. 20. The unqualified café name still leads to King’s Parade. |
| 21 St Andrew’s Street | `n9568018493`, `w1212210964` | [Moana Poké](https://www.moanapoke.co.uk/) and [14 May 2026 inspection](https://ratings.food.gov.uk/business/1696773). |
| 22 St Andrew’s Street | `n2052643523`, `w1212210963` | [Bloom Juice Co.](https://bloomjuice.co.uk/stores/) specifies an outside unit. See the [30 October 2024 inspection](https://ratings.food.gov.uk/business/1752810). |
| 24 St Andrew’s Street | `n2779090721`, `w1212210962` | [Cambridge Online](https://www.cambridgeonline.co.uk/listings/60499/) and the centre plan place Clarins here. Current tenancy is unconfirmed. Clarins also lists a [John Lewis counter](https://www.clarins.co.uk/express-skin-services-bookings/). |
| 20 Downing Street | `n11417917790`, `w40939407` | [Bar -OH](https://bar-oh.com/) describes its own entrance beside the Hilton. Use the [hotel’s second arch from the east](../../client/src/three/blocks/w40939407.ts), closest to the bar node, on the north side of Downing Street. The specific bay is an estimate. |

## Lion Yard

**Premier Inn** (`n498627149`, upper floor) and **Premier Inn - Cambridge City Centre** (`n12542727631`) share one lobby. [Whitbread’s opening announcement](https://www.whitbread.co.uk/premier-inn-opens-at-cambridges-lion-yard/) identifies the dedicated entrance on Guildhall Street. The [council’s June 2026 design statement, p. 52](https://www.cambridge.gov.uk/media/2g3nfadb/appendix-9-market-square-and-public-realm-designs-and-access-statement-addendum.pdf#page=52) places the recessed entrance by the sculpture. The camera looks past the south side of Talos (`n3620410818`) at the [west face of `w137152223`](../../client/src/three/blocks/w137152223.ts).

The [5 December 2018 planning report, §1.1 and §2.2](https://democracy.cambridge.gov.uk/documents/s44546/180829FUL%20-Report.pdf#page=2) distinguishes the hotel entrance beside Fisher House from BPP’s separate access to Lion House. [Section 6.12](https://democracy.cambridge.gov.uk/documents/s44546/180829FUL%20-Report.pdf#page=8) describes replacing brickwork with glazing above the hotel doors. The [July 2024 street check](../../tools/streets/market.json) at m05 predates opening.

Image descriptions for the [Hotels.com listing](https://tw.hotels.com/en/ho3399543488/) and [Tripadvisor gallery](https://www.tripadvisor.co.uk/Hotel_Review-g186225-d28668188-Reviews-Premier_Inn_Cambridge_City_Centre_corn_Exchange_lion_Yard-Cambridge_Cambridgeshire_En.html) indicate purple signage over paired glass doors and tan brick. The former also records a separate brown door on the left. The model uses plain text. The door centre, dimensions, colours and glazing divisions are estimates pending a dated photograph.

[**BPP**](https://www.bpp.com/about-bpp/locations/cambridge) occupies floor 3 of Lion House (`n13149447005`). Its [visitor directions](https://s3-eu-west-1.amazonaws.com/bppassets/public/assets/pdf/brochures/bpp-cambridge-directions.pdf) and [2019–20 student handbook, p. 32](https://www.bppstudents.com/pageassets/university_services/download-centre/Student-Handbook-2019-2020-incorporating-Student-Induction-Guide-Final-Interactive.pdf#page=32) put the entrance beside St Andrew the Great. Door `n13149410972` at the end of `w1430545687` is inside the solid outline of `w40937938`. Stop on footway `w137152218`, west of the church fence, looking towards the door. The first wall at [266.85, −123.64] hides the door itself.

## Post Office Terrace

[Capturing Cambridge](https://capturingcambridge.org/centre/post-office-terrace/post-office-terracest-andrews-street/) identifies the arch beside 4 St Andrew’s Street. The [council’s 2016 consultation response, p. 54](https://democracy.cambridge.gov.uk/documents/s39004/HistoricCore_reps_2016%20Appendix%201.pdf#page=54) describes Post Office Terrace as private access. The [exchange survey](https://telephone-exchanges.org.uk/exchanges/cambridge-exchanges/) and [local check s12](../../tools/streets/south.json) locate Cambridge Central Telephone Exchange (`w273016497`) in the yard beyond. Keep its geographic pin. Stand on the St Andrew’s Street pavement facing the [covered opening](../../client/src/three/coveredWalks.ts) through `w274090660` on `w1039074776`. The camera stops short of the road junction and gives no access to the exchange.

## Navigation checks

The [navigation tests](../../server/test/navigation.test.ts) exercise shop aliases, original pins and landing direction. In the [destination audit](../../tools/verification/README.md#destination-checks), check that both Photo-Me results show the Grand Arcade entrance and different pins. The original level 2 landing shifted 42.56 m towards the service road. The revised audit measures arrival at the public entrance. The indoor distance to the machine remains outside the playable walk.
