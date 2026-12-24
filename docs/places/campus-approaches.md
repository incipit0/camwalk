# Central Cambridge campus arrivals

Checked on 17 December 2026 against the core extract and the sources below. [Indoor stops](../../client/src/geo/indoorStops.ts) lists the individual node, way and relation IDs. Each entry keeps the original geographic pin. The walk, teleport and **Entrance preview** use the same street-side camera. The **Exterior only** label means the route ends at the entrance. Access beyond it depends on the institution and may be restricted.

| Destination group | Where the walk ends | Evidence |
| --- | --- | --- |
| Christ’s College rooms | Great Gate on St Andrew’s Street, n1607012452 | [College visitor directions](https://www.christs.cam.ac.uk/facilities/plumb-auditorium) and [Yusuf Hamied Centre](https://www.christs.cam.ac.uk/facilities/yusuf-hamied) |
| Parker and Taylor libraries | Corpus Christi’s Main Gate on Trumpington Street, n1619379466 on w148880379 | [Old House plan](https://www.corpus.cam.ac.uk/sites/default/files/downloads/old_house.pdf) |
| St Catharine’s College buildings | Trumpington Street facing the Porters’ Lodge, n1698310115 on w157588854. The ornamental Main Court gate is farther north. | [Visitor map](https://www.caths.cam.ac.uk/sites/default/files/StCatharines-VisitorMap.pdf) |
| Sidney Sussex main site | Porters’ Lodge opposite Sainsbury’s | [Visitor directions](https://www.sid.cam.ac.uk/about-sidney/visiting-sidney) and [grounds map](https://www.sid.cam.ac.uk/sites/default/files/2019-12/guest_information_brochure.pdf#page=7) |
| Trinity Great Court and Nevile’s Court rooms | Great Gate, west side of Trinity Street | [Trinity visitor directions](https://www.trin.cam.ac.uk/about/visiting-trinity-college/) and [college plan](https://www.trin.cam.ac.uk/download/download-main-college-map/) |
| Blue Boar, Wolfson and Winstanley | Whewell’s Court, r3240 on the east side of Trinity Street | [University directions to Winstanley](https://www.damtp.cam.ac.uk/research/hep/fpuk-iv-practical-information) |
| Downing Site laboratories and Haddon Library | Arches on the south side of Downing Street, n311289669 on w131636315 | [Plant Sciences](https://www.plantsci.cam.ac.uk/about-us/contact-us), [Psychology](https://www.memlab.psychol.cam.ac.uk/bcni_map.html) and [Haddon Library](https://www.haddon.lib.cam.ac.uk/about-the-library/visiting) |
| New Museums Site south and east | Pembroke Arch, w131662340 | [Zoology visitor guide](https://www.museum.zoo.cam.ac.uk/system/files/museum_guide_highlights_october_2023.pdf#page=5) and [Cockcroft directions and site plan](https://help.uis.cam.ac.uk/files/media/titans_handbook.pdf#page=4) |
| New Museums Site west and north | Free School Lane at the Old Cavendish Laboratory, w119569820 | [Rayleigh Wing](https://www.cfr.cam.ac.uk/about/find-us), [Student Services Centre](https://www.studentsupport.cam.ac.uk/location) and [university site plan](https://www.undergraduate.study.cam.ac.uk/files/2026-06/UoC-Open-Day-maps-2026.pdf#page=2) |
| Social Anthropology | Its own door, n921621548 on w500707195, farther south on Free School Lane | [Department access information](https://www.socanth.cam.ac.uk/about-us/disability-access-information) |

For buildings with several possible approaches, the choice is an estimate based on the site plans. A gate is a common meeting point. It does not establish the shortest route to every room or its opening hours. The college courtyards and chapels that already have their own inside views retain those views. Some remain disconnected from King’s Parade.

## Gates and courts checked on 18 December 2026

The [river colleges](river-college-stops.md), [southern colleges](south-college-stops.md), [eastern courts](east-court-stops.md), [university departments](downing-stops.md) and [courtyard artworks](artwork-approaches.md) have separate feature lists, references and limitations. The [other street approaches](core-shop-approaches.md) include shared entrances on Mill Lane, Post Office Terrace and in Grand Arcade.

For an enclosed view, the map checks the route from the player’s current position. A player inside St Catharine’s Main Court can walk to its chapel and Sherlock Library. From the street, **Walk to gate** goes to the Porters’ Lodge. **Teleport** retains the individual viewpoint. The same choice applies to Trinity Chapel and Nevile’s Court, Christ’s Chapel, Corpus Christi Chapel and the Marlowe and Fletcher plaque when their respective gates are reachable. [Restricted passages](core-junctions.md) without a dedicated interior view use an exterior stop.

For changes, check the model and evidence by ID using `npm run buildings -- <id>`. Regenerate only the core block cameras, then check the actual street preview, search aliases and walking route. The [destination audit](../../tools/verification/README.md#destination-checks) counts a shared entrance separately from a dedicated room preview. The [navigation tests](../../server/test/navigation.test.ts) move the player capsule to the entrances and check the pin, yaw and preview for each room.
