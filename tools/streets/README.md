# Cambridge street review

This fixed sample tracks regressions. Use the [independent street review](../verification/README.md) for fresh camera positions at eye level in the game renderer.

Run these commands from the project root with the project dependencies and Chrome installed. The render process starts a local Vite server on loopback. It operates independently of the multiplayer server and does not enter a room.

```sh
npm run survey
npm run survey:walk
node tools/atlas/render.mjs --blocks trinity-north trinity-box-chapel trinity-pillar
node tools/atlas/render.mjs --blocks w166155959 w1288738592 trinity-rohan w273015950 w1546255792
npm run survey:report
npm run survey:check
```

Open `test-results/streets/index.html`. The self-contained page includes the 100 game frames, the local overhead map and a separate view of the chapel approach if it was rendered. Select a dot, search a street, filter by district, evidence or grade, or use the arrow keys. The address fragment selects a sample, e.g. `#n12`. External sources load only when opened. The report never republishes Street View imagery.

To rerender selected samples use `npm run survey -- n12 n13 s10` or a district letter such as `npm run survey -- w`. After changing a building, run `npm run blocks -- --write` and [refresh the in-game map](../../README.md#editing-a-single-cambridge-building). Run the survey again before updating the manual grades. The report builder checks for absent, corrupt and duplicate captures. It cannot judge visual similarity.

The optional `details` entries in the district files attach additional in-game views to individual reviews. These show the shop windows, relief and other details from a different angle. They do not contribute to the two grades or to the sample size.

## Sampling

The frozen sample includes 20 positions in each of five districts, spread across 59 distinct street or path names. `sample.mts` uses the project projection and seed 20261215. It samples clear metres along named ways, excludes designated private or indoor segments, favours distinct names first, and enforces a 14 m minimum spacing. It chooses one of the two street headings, subject to a clear target. Positions are near the centreline. The camera sits 1.68 m above the [local walking surface](../../client/src/three/walkHeight.ts), including raised pavements, bridges and landings. The game renders a 66° vertical field at 850 × 450 pixels. A Maps link passes the requested position, heading and an approximate field of view. Maps may snap to a different camera or date.

Run `npx tsx tools/streets/sample.mts` to generate a separate candidate after a street network update. The `--replace` option starts a different review by overwriting the sample. If used, reassess every image and keep its evidence paired with the new coordinates. Changes to the model have been informed by the current sample, so its scores cannot be extrapolated to the city.

## Grading

The extra Trinity Street view uses [Keith Edkins’ photograph beside CB2 10](https://theedkins.co.uk/postboxes/images/CB2_10a.jpg) and [the companion close-up](https://theedkins.co.uk/postboxes/images/CB2_10b.jpg), the Street View approach and the council’s [St John’s Street appraisal](https://www.greatercambridgeplanning.org/media/vfldahyb/st-john-s-street.pdf). It is excluded from the score.

Each district JSON file stores the source, the observed features, any remaining differences and two manual grades per site. An optional `references` object pairs link labels with further photographs and plans. Look for agreement in the material, laying pattern, lines, drainage and kerb geometry for the ground grade. Check the same side of the street, landmarks, built frontage, proportions and visible features for the whole-street grade. Small differences in season, traffic, bike counts or decoration are allowed. Exact matches to every pixel are not claimed.

* **Match** means the visible features agree at the level being assessed. A whole street must also pass the ground check.
* **Partial** means a material difference remains or the view confirms only part of the layout. A reverse or oblique image alone cannot verify the whole scene.
* **Miss** means the layout or materials contradict the evidence.
* **Unverified** means the images did not establish the comparison. An entrance photo cannot verify the inside of a passage.

Only whole-street matches count toward the requested 96 of 100. The page also counts samples that cite a Google Maps panorama, either as a primary reference or in a separate observation recorded in `panorama`. Using the generated Street View link alone does not count. The other references vary in date, direction and coverage.

Four links did not give usable Google views at the selected site. For e09 the [2026 Cambridge BID photographs](https://www.cambridgebid.co.uk/news/2026/2/26/the-king-street-mural-is-now-complete) show the wall side. For w05 and m01 separate street photographs face back along the lane. At s12, the photograph by the exchange shows the service fork but leaves the floor under the passage out of sight. Use the evidence filter to isolate these four sites.

## Continuous walk

`npm run survey:walk` spawns one Rapier capsule on King’s Parade, then visits the nearest outstanding sample using the game’s planner and movement controller. It simulates 60 physics steps per second on the city and college collision surfaces with no teleportation. Each step checks the walker’s feet against the height of the local walking surface. The output records distance, track coordinates and each arrival error. It excludes other players and movable props. The map can show the route and highlight the leg leading to each view. Rebuild the report after a walk.

The walking result is independent of both visual grades. `server/test/navigation.test.ts` also tests safe landings and forward progress at each position, walks both ways through all five covered sections and crosses Garret Hostel Lane Bridge.
