# CamWalk

**Walk Cambridge, from anywhere.**

Explore central Cambridge in Three.js and Rapier as a guest, on a signed-in public or private walk, or in a team of up to six. Ask Pip about the view, follow friends on the map and hear other walkers with your microphone off. Use a browser with WebGL 2 and hardware acceleration.

For parallel development, see the [roadmap and assignments](ROADMAP.md) and [contributor guide](AGENTS.md).

See [Releasing CamWalk](deploy/README.md) for pull request checks, one-time production setup and rollback.

## Run locally

Use Node.js 22 LTS and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). Vite proxies the API and Socket.IO to Express on port 3001. No key, database setup or image downloads are needed. If a native SQLite binary isn't available for your platform, npm needs the local Node native build tools.

CamWalk stores accounts, player profiles, friendships and direct messages in `server/camwalk.db` by default. If your database has a different filename, set `DB_PATH` to its path before starting the server. On upgrade, CamWalk permanently removes the old room, team, ticket and photo tables and compacts the database.

1. Pick a name and coat. **Explore as guest** and **Explore solo** take you straight into the public city. After signing in, **Create a walk** opens a team lobby for one to six players. Choose an open seat to invite a friend. The host can choose **Start walk** to share the public city or **Start exclusive walk** for a [city just for your team](#exclusive-walks). Both buttons work immediately, even when you’re alone. If the host leaves, the next player becomes host.
2. Walk and look around with a mouse and keyboard, touchscreen or controller.
   - **Mouse** — Left-click the scene to look around. Right-click or press **Tab** or **Esc** to release the cursor. With the cursor free, **right-click open ground** to walk there. Three green arrows converge on the spot and fade. Right-click another spot to change course, or choose **Stop walking** to stop. If your browser blocks pointer lock, drag the scene to look around. Scroll the wheel to zoom (1×–4×) and middle-click to reset. Mouse hints fade after 10 seconds. This browser remembers which controls you’ve used across visits. You can always review them in **How to play**.
   - **Keyboard** — Walk with **WASD** and look around with the **arrow keys**. Hold **Shift** to walk faster, press **Space** to jump and press **0** to reset zoom. Any movement key takes over from auto-walk.
   - **Touchscreen** — Move with the left stick, swipe to look and tap to jump or interact. Spread two fingers on the scene to zoom in and pinch them together to zoom out.
   - **Controller** — On a standard-mapped Xbox or PlayStation controller, move with the left stick and look with the right stick. Hold **RT / R2** to sprint. Tap **A / Cross** to hop or hold it to jump higher. Press **Y / Triangle** to interact and **B / Circle** to blink. Hold **X / Square** to charge Rizz and release to cast at 2, 5, or 8 m depending on the hold. **View / Create / Share** opens or closes the map.
   - **Controller settings** — Press **Menu / Options** to open settings. Use the D-pad or left stick **up / down** to move focus and **left / right** to adjust a slider. Press **A / Cross** to select. Press **Menu / Options** again or **B / Circle** to close.
   - **Controller map** — Pan with the **right stick**, zoom out with **LT / L2** and zoom in with **RT / R2**. Aim the crosshair near a map label to highlight it, then press **A / Cross** to select it. Use the **left stick or D-pad** to browse the place list. Press **up** from the first place to return to the travel buttons. Move **left / right** between travel actions and press **A / Cross** to confirm. **X / Square** drops a pin at the map centre. **Y / Triangle** teleports when the Teleport button is shown. Otherwise it centres on you. **B / Circle** closes the map.
   - **B** — Blink up to 10 m through obstacles. Aim with the free cursor or use mouse look to go in the direction your character faces. If the target is blocked, Blink looks back along that line for open ground. Use the map to teleport out of an enclosed spot.
   - **Camera settings** — The camera keeps your avatar centred. Use the gear to adjust look sensitivity (10–200%) for the mouse, touch and arrow keys, and walking speed (1–8 m/s) for manual and automatic walking. **Comfort Mode** starts at 40% sensitivity and 2 m/s. Adjust either slider while it’s on, then switch it off to restore your previous values. Your browser saves these settings.
   - **Audio settings** — Use the same gear to set **Game volume** and **Voice volume** independently from 0% to 100%. Your browser remembers both levels. Voice volume only affects what you hear from other walkers. Setting it to 0% leaves your microphone unchanged.
3. Approach an object and centre it in your view. When the action prompt appears, press **E** or click the prompt. The crosshair turns gold in mouse look or on touchscreens. It stays hidden while the mouse cursor is free. Look down at a café chair to sit. Press **E** again to stand. Press **P** or tap **Pip** to [ask about your surroundings](#ask-pip). Press **G** to put down a held item.
   - In Market Square, look for the food stalls with overhead menu signs. Face a counter and press **E**, tap **Order**, or press **Y / Triangle**. Choose a free dish with **1**, **2** or a tap. On a controller, browse with the **D-pad or left stick**, order with **A / Cross**, or close the menu with **B / Circle**. Use **Eat**, **Drink**, or **LB / L1** for each of three bites or sips. Press **RB / R1** to put down what you’re holding.
4. Open the map with **M** and search for “Old Cavendish Laboratory”, “The Eagle” or “Scudamore’s”. These are street-level views of real sites. The buildings are exteriors.
5. On public walks, listening starts on. Open the headphones menu to turn voice off or switch channels. CamWalk remembers the voice audio setting. Your microphone always starts off. Only the mic button requests access. An orange arc around the yellow mic button shows your speaking volume, measured locally. Muting releases your microphone while you keep listening.
6. Open the city map with **M**, **T**, the minimap or the location name. Pan and zoom, search a street or landmark, or click any point. **Walk here** follows the displayed route. With the map open, select a pin and press **T** or click **Teleport** to move to the closest safe spot. Shop pins on King’s Parade use the pavement in front of the shop.
7. Open **Team** on the map to see how far away each teammate is. Select a name or a marker to follow them. **Follow on foot** walks via the street network. With a teammate selected, press **T** or choose **Teleport & follow** to join them, walk after them and mirror their future teleports. Use a movement key or the stop button to take over. Following also ends if the leader leaves.
8. In the public city you see walkers in your area, walkers up to 120 metres away across area boundaries and teammates anywhere. The **online** count includes only other players in public walks. The green badge counts other walkers within 25 metres, including teammates and guests. **Walkers nearby (1/3)** means one of three other players is nearby. Tap the count to see who’s nearby, mute someone or send a friend request if you’re both signed in. Rain and moon buttons set local weather and lighting. For a clean screenshot, press **H** to hide the controls, map and player names. Use your device’s screenshot shortcut, then press **H** again to restore the HUD. CamWalk never receives the screenshot.

## Exclusive walks

Choose **Create a walk** and then **Start exclusive walk**. Your team gets a separate Cambridge with its own seats, punts and street activity. Only invited players can join you. Friends can join before or after the walk starts. Pedestrians, music, market stalls and Pip are still there.

Team chat and Team voice work even when you’re alone. The microphone starts off. When AI is available, turn on your mic and choose **Let Pip listen** to ask Pip a question out loud. If your last teammate leaves, your mic keeps its current setting. Exclusive walks have no Global chat or Nearby voice.

An exclusive walk keeps strangers out of your city. To appear offline to friends too, choose **Invisible** next to your name in **Friends**. To start another walk, choose **Leave this walk** in the gear menu or on the map (**M**).

## Walk chat

In public walks, press **Enter** to open **Global** or **Shift+Enter** to open **Team**. In an exclusive walk, both shortcuts open **Team**. Tapping **Chat** returns to your last channel. Global sends to everyone in public walks, including guests. It also shows your team’s private messages and Pip replies, marked **[Team]**. Team reads and sends only within your walk. Each channel keeps its own draft. Press **Enter** to send. Press **Enter** with an empty message to close chat or **Esc** to close it and keep your draft. While walking, you’ll see up to three recent messages, including your own. Each starts fading five seconds after it arrives, even if you open and close chat.

Walk chat sends everything you type to the selected channel. To ask Pip a question, press **P** or tap the **Pip** bell. Guests can send in Global and see their own private Pip replies. Lobby chat, direct messages and voice have separate audiences.

Scroll up to read messages received since you joined. CamWalk keeps the latest 1,000 messages per channel in memory. Team messages and Pip replies share a limit and clear when you change teams. Reloading the page or starting a new session clears both channels.

## Ask Pip

Press **P** or tap the **Pip** bell at the bottom right to call your guide. Press **P** again to close Pip. Pip leaves after 45 seconds of inactivity or three minutes in total.

- **1 · Short story** picks a written story for your location. It works without an API key.
- **2 · What am I looking at?** asks Pip to identify the view. Aim at the landmark first. Pip uses an estimate from the game camera, so the answer can be wrong. AI is off by default. In that mode, this choice and speech on a live mic trigger a temporary reply. Pip uses only the existing local speech indicator and sends no audio to OpenAI.

On a team walk, Pip greets the caller and opens a dialog for the team. With AI enabled, anyone can type in **Ask Pip** or choose **2** for their own view, even with voice off. Pip answers in order. The other walkers see the asker's name beside the reply in the dialog and team chat. Guests and solo walkers have private conversations.

To speak, turn on your mic and choose **Let Pip listen**. Each teammate can opt in to share their own speech for that visit, regardless of distance or voice channel. **Pip listening** appears during speech. Choose **Stop listening** to stop sharing your mic with Pip.

**What Pip remembers.** Reopen Pip to continue the same conversation. The server keeps up to eight recent exchanges in memory for the walk. When that fills up, the next AI reply also summarizes older exchanges. A summary can miss details. Anyone on the team can ask follow-ups, so keep questions suitable for the whole team. Joining or leaving the walk clears Pip’s context and cancels pending questions. Changes to the listening group during a visit also clear memory that includes speech. Past replies already shown in chat can still be visible to their recipients.

For [AI replies](#enable-pip-ai), the server sends OpenAI the question, the asker's display name and team slot, their in-game position, heading, activity, estimated camera view, nearby landmarks, a local story and the conversation context. Each speaker who opts in also sends short clips through the server for transcription. Screenshots, account identifiers and ordinary chat history stay out of the request. CamWalk sets `store: false` for Responses. [OpenAI’s data retention rules](https://developers.openai.com/api/docs/guides/your-data) still apply to requests already sent.

## Cambridge map

Press **M** to open the street map at walking scale. Choose **Full map** to see the whole area, then **City centre** to return to the detailed core. Select a place or drop a pin anywhere inside the dashed line. Lighter streets and parks beyond it are visible scenery. Search for **Eddington**, **Cambridge station**, **Cambridge Junction** or **Cambridge Central Mosque**. From King’s Parade, the walking route to the mosque crosses the railway on Mill Road Bridge. **Aerial** shows the central 3D model with an outer street map. Click a street preview to enlarge it. Google Maps links open in a separate tab.

The street layer uses local OpenStreetMap data. The overhead tiles and street previews are rendered locally from the game. No map API key is required. After changing city geometry, run `node tools/atlas/render.mjs` and `node tools/atlas/render.mjs --street` from the repository root with Chrome installed. Each command accepts optional zero-based tile or view indices. Photo attributions for the reconstructed blocks are linked from `client/public/reconstructions/credits.html`.

To compare the game at 100 fixed sites, run `npm run survey`, `npm run survey:walk` and `npm run survey:report`, then open `test-results/streets/index.html`. The [street review guide](tools/streets/README.md) explains the photographic evidence, grading and controls.

For a fresh sample, run `npm run verify:streets` with Chrome installed. The [independent review](tools/verification/README.md) selects 100 new cameras away from the fixed survey and map previews, then captures the street at eye level with the game renderer. Open the printed report to compare against dated photos and record grades. A successful render alone leaves a site unverified.

Run `npm run verify:baseline` to see the archived photo comparison for seed 4231354212. Run `npm run verify:destinations` to check the current map directory and open `test-results/destinations.html` for the searchable route and landing report. [How to interpret these checks](tools/verification/README.md#destination-checks).

Search for **Stephen Perse**, **William Pitt**, **Hitcham Cloister** or **DNA plaque** to see a memorial up close. You can also search for the **Whipple**, **Sedgwick**, **Zoology**, **Corpus Playroom** and **Town and Gown** exterior approaches. Zoology stops at the gated Pembroke Arch. The Marlowe and Fletcher tablet is in an enclosed court reachable by teleport. The Cripps stop shows the exterior of Queens’ College. Its memorial is inside the building and is not visible.

When the nearest walkable point is more than two metres from a pin, the map shows where the blue route ends and how far that is from the pin. An arrival message reports the remaining distance if a walk or teleport stops short.

### Editing a single Cambridge building

Run `npm run export:buildings` to try three [standalone building exports](tools/export/README.md) in Blender. Each binary glTF comes with a placement and credits file. These are offline assets. The walk still builds its own view of each building from source.

The renderer groups the city into 100 m districts for culling. Both the centre and the outer region use one independently discovered module per detailed building in `client/src/three/blocks`. The shared map and height survey stay read-only during building work. Use `npm run buildings -- --all w5639400` to look up a footprint across both layers. [Cambridge Railway Station](client/src/three/blocks/w5639400.ts) is a regional example.

Run `npm run buildings:review` and open `test-results/buildings.html` for the [building atlas](tools/buildings/README.md). Select an outline or search for a shop, address or OpenStreetMap ID. Use **Locate** to see the preview camera and **Compare in Street View** to check a model against street photography. Missing heights and unresolved questions are filterable. Run `npm run buildings -- "King Street"` to inspect the same records at the command line.

The King Street modules separate the corner pub, the 7–21 shop row and New Court. Their shop widths, interiors and merchandise are estimates. The [Malcolm Street terrace](https://historicengland.org.uk/listing/the-list/list-entry/1347815) shares joinery across fourteen mapped houses. The [Great Gate](https://www.christs.cam.ac.uk/great-gate) and [Christ’s Lane](https://panterhudspith.com/project/christs-lane/) use simplified architectural details. The reference photographs span different years, so tenancy and signage can differ from a current visit.

Search the map for “11 King Street” for the post office or “Morresi” for the opposite side. King’s Dough, Tindalls and Flannels have individual viewing positions on King Street.

The shopping streets have separate frontage models for Market Street, Petty Cury, Rose Crescent and 13–22 King’s Parade. Shop signs belong to an explicit elevation. A nearby map marker alone does not place a sign. Give a single storefront its address and trading name in the block title or `aliases`. For multiple entrances along one building, use individual viewing positions in `walkingRoute.ts`. Check both the current business and the date of its reference photograph before replacing a sign. The former TGJones and Claire’s units show shutters, and Freckleface retains its photographed fit-out.

The paving sections in [ShoppingStreets.ts](client/src/three/ShoppingStreets.ts) follow the [Market Street curve](https://www.geograph.org.uk/photo/7393550), [Market Hill approach](https://www.geograph.org.uk/photo/8164910), [Petty Cury bands](https://www.love-cambridge.com/wp-content/uploads/2025/12/Petty-Cury-scaled.jpg) and [Rose Crescent channel](https://www.geograph.org.uk/photo/5293036). The [St Mary’s Street appraisal](https://www.greatercambridgeplanning.org/media/uezg0gez/st-mary-s-street-market-street.pdf) describes the stone kerbs, flagged footways and brick carriageway. The dimensions, shop interiors and patterns are visual estimates. See the [material sources](client/public/materials/README.md) for the photographic samples.

1. Check placement with `node client/src/geo/convert.mjs --check`. This compares mapped outlines and inner courts with an OpenStreetMap extract. An optional file path uses a saved OSM API response. Run `npm run blocks -- --inventory` for the district, footprint ID, first vertex, height survey and map link, or `npm run blocks -- "Peas Hill"` to filter the list.
2. Assign one ID per editor. For example, `w165500554.ts` owns the Arts Theatre. The default export follows `blocks/types.ts`. Geometry uses metres east and south of the map origin. Each elevation is centred at ground level on the wall, with local +X along the edge and +Z facing out. Return true to replace the standard trim. The optional `extra` function works in map coordinates and can also augment existing hand-built landmarks. Record references and estimates in the module.
3. Run `node tools/atlas/render.mjs --blocks w165500554` to render just this site to `test-results/blocks`. Omit the ID for all site models or add `--night` or `--rain` for weather checks. Inspect adjoining walls, roof junctions, door positions and the approach at eye level.
4. Check ownership with `npm run areas -- <id>`. Use `npm run blocks -- --write --core` or `npm run blocks -- --write --region` to refresh your layer’s [viewpoints](client/src/geo/README.md). This validates IDs, camera clearance and aim and checks routes from King's Parade. Enclosed courts can still be visited by teleport. Run `npm test` after integration. Refresh the atlas tiles and street previews for affected central sites. Regional viewpoints use local block renders for review.

## Getting around

Open the map with **M**. Click a name to select its destination or click open ground for a pin. If a label or marker covers the spot you want, choose **Drop pin** and tap the spot. This works once, then normal selection returns. Press **Esc** to cancel. Use **Walk here** or **Teleport** to travel. Buildings, water and other obstacles can move the arrival to nearby safe ground.

With a teammate in the walk, **Alt + click** a spot on the map, or choose **Ping** and tap the spot. Your latest ping stays on the team's maps for one minute, even if someone opens the map later. A radio symbol on the minimap signals a teammate’s ping. Select their name beside the radio symbol below map search to centre the view on their ping. Your own route stays selected.

Search **Street saxophonist** or **busker** to hear [After the Rain](client/src/audio/music/README.md) beside Holy Trinity Church, where Market Street meets Sidney Street. Face the open case and press **E** or tap **Tip a coin**. You have unlimited virtual £1 coins. The case keeps the last ten tips from players and passers-by.

Search the map for **Xu Zhimo** or **徐志摩** to visit the engraved stone by King’s College Bridge. Choose **Xu Zhimo memorial garden** for the circular walk beyond it. The stone uses its [mapped position](https://www.openstreetmap.org/node/7344664781) and [a photograph of the inscription](client/public/reconstructions/credits.html#xu-zhimo). Its depth, the path widths, tablet layout and planting are estimates informed by [photographs of the garden](https://howardguest.co.uk/xu-zhimo-garden/).

Search the map for **Mill Lane self-hire punts**, **The Anchor self-hire punts** or **Granta Place self-hire punts**. Granta Place is on a separate stretch above the weir. Walk along the landing and step onto any moored hire punt. If a teammate is already aboard, select them on the map and press **T** to join as a standing passenger, even while the punt is moving. Walk beside a cushion and press **E** or tap **Sit down** to take one of four passenger seats.

On the deck marked with arrows, press **E** or tap **Take control**. Hold **S** to back out of the berth and **W** to go forward. Hold **Shift** on keyboard or **RT / R2** on controller while poling to pick up speed. **A** pushes the stern left and turns the bow right. **D** pushes the stern right and turns the bow left. On a touchscreen, move the stick in the direction you want the stern to go. Aim for the middle of the arches. Your character lowers the pole automatically. Release control to let another player stand up, walk to the arrows and take over.

To go ashore along the river, slow down beside a low, reachable bank and choose **Moor & release** to stop the punt. Walk along the deck until **Jump ashore** appears, then press **Space**, **A / Cross**, or tap the jump button. You can also bring either end back to your home berth, choose **Moor & release** and walk onto the landing. Anyone still aboard can continue the trip. An empty punt stays where you left it for one minute, then returns home when the berth is clear.

The mouse orbits around your character. **WASD** moves relative to the view. Your character faces the direction of travel and keeps that heading when you stop, so you can look at them from any angle. Auto-walk leaves the camera under your control, even around corners.

Search the map for a place or address. Press **Enter** to select the first result, then choose **Walk here** or **Teleport**. During auto-walk you can turn to look around. Press a movement key, jump or use **Stop walking** to take over. Opening a panel pauses the walk. Select a different pin to change the route. Obstacles can interrupt a walk. Teleport is also available for isolated features with no connected walking route.

Search **King’s College Gate**, **King’s Parade shops**, **Senate House**, **The Old Schools**, **Gonville & Caius College**, **Cambridge University Press Bookshop**, **Cambridge Guildhall**, **Market Hill shops**, **Market House**, **Great St Mary’s** or **Corpus Clock** for a street-level view of a [photographed building or object](client/public/market-photo/credits.html). The game projects real photos onto the model. Some parts repeat where source imagery is incomplete. The interiors behind generic shop windows use [Comfy Café](https://polyhaven.com/a/comfy_cafe) and [Decor Shop](https://polyhaven.com/a/decor_shop) by Sergej Majboroda (CC0).

For a walking tour through the newer reconstructions, search for **Trinity Great Gate**, **Heffers Bookshop** and **Trinity Street shops**. Follow King’s Parade south to **Cambridge Chop House**, then turn into Bene’t Street for **The Eagle**, **St Bene’t’s Church** and **Free School Lane**. **Silver Street** and **Queens’ College** give two angles on the approach to the Mathematical Bridge.

The [Trinity Street](client/public/trinity/credits.html), [Bene’t Street](client/public/benet/credits.html) and [Queens’](client/public/queens/credits.html) textures come from photographs taken in different years. The shops reflect the dates of the photographs. [Tree crowns](client/public/vegetation/credits.html) combine LiDAR estimates, mapped trees and placements based on street views. The positions of individual trunks are approximate.

## Explore Cambridge

You arrive on King's Parade facing north. The map tracks both walkers. Follow the eastern pavement to Cambridge Wine Merchants, The Copper Kettle, Indelibly Cambridge and Fudge Kitchen. Continue past Great St Mary’s to Market Square to see the fountain remnant and the market stalls. The historic Cavendish gateway is on Free School Lane.

Head south along Trumpington Street and take the turn towards Pembroke. Pass through the arch into Old Court and ring Pip on the lawn to hear about the college. Walk back through the arch, head north to Silver Street and turn west towards the Cam. For Scudamore’s, take Mill Lane to Granta Place. For a second crossing, follow the route through King's College to King's Bridge and the Backs. These are game routes. They do not indicate public access.

The bundled [map database](client/src/geo/README.md) uses 606 central building outlines and 1,034 road and path features from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under ODbL 1.0. The city uses metres. An [Environment Agency LiDAR survey](tools/heights/README.md) covers 538 of the 606 mapped outlines with height estimates and 524 with roof profiles. The scan took place in December 2019. Surveyed heights guide generic buildings, with separate models for prominent landmarks, manual photo alignments and estimates where coverage is missing. Terrain and some façades are simplified. Access through colleges is simplified. Street photographs span different years and show some previous tenants.

The [regional layer](tools/region/README.md) covers roughly 16.4 km² of playable streets and land. It adds 19,872 building outlines and 10,048 street and path segments, including 320 m of scenery beyond the walkable edge. The detailed centre remains the focus for individual reconstructions. In the surrounding districts the street layout follows OpenStreetMap, and most building heights, shopfronts and planting are approximate. The rail crossings use level decks. Railings, bollards and planting mark the limits of travel in the game. The game map does not establish real-world public access.

### Cambridge in 3D

The city renders locally from the map, elevation data and licensed images. No map key or streaming imagery is required. The sources span several years. Shops, stonework, traffic markings and signs can differ from the current streets. Where photography covers one elevation, portions of it may recur on the other sides.

- Search for **St Andrew’s Street** with **M**. The section between Christ’s Lane and Emmanuel Street has 18 destinations on eight mapped buildings, including the banks, Magistrates’ Court and Cambridge Central Post Office. Try **66 St Andrew’s Street** for Zara or **Grand Arcade** for the main entrance. Walk under the sign up to the glazed doors. The gallery beyond them is scenery. **St Tibb’s Row** keeps its separate approach on the other side of the mall.
- The [Christ’s Lane architects’ photographs](https://panterhudspith.com/project/christs-lane/), [St Andrew’s House street view](https://www.geograph.org.uk/photo/7414775), [Grand Arcade entrance](https://commons.wikimedia.org/wiki/File:Cambridge_Grand_Arcade_entrance.jpg) and [UNIQLO opening photographs](https://www.uniqlo.com/us/en/news/sp/topics/2026110901/) guided this stretch. The bus shelters, kerb curves, upper storeys and displays use estimated dimensions.
- Search for **Green Street** with **M**. The street and its Trinity Street corners have 27 destinations on 21 mapped buildings. Try **11 Green Street** for Wex Photo Video or **28 Green Street** for Knoops. **TK Maxx** defaults to Market Street. **TK Maxx Green Street** leads to the second entrance. [40 Green Street](https://www.40greenstreet.com/) is the shop name. Stoakley & Son identifies the old lettering above the loading bay.
- On Sidney Street the [Boots and Petty Cury photographs](client/public/sidney-south/credits.html) guide the limestone bays, MODO gallery, pharmacy windows and Wasabi corner. Press **M** and search for **Charles Darwin plaques** to see the two markers for [Darwin’s lodgings](https://www.christs.cam.ac.uk/about/history/darwin-and-christs-college). Zoom in to read the upper plaque. Signs and displays reflect several years of photography. The merchandise and obscured sections of the Petty Cury frontage are reconstructed.
- The [Sidney Street](client/public/sidney-south/credits.html) and [Market Passage](client/public/sidney-north/credits.html) shopfronts use the [street survey](https://greatercambridgeplanning.org/media/1544/historic-core-appraisal-2016-sidney-street.pdf#page=6), the roof elevation grid and ground-level photos. The two corner buildings use separate display cases, window frames, fascia boards and shop signs. The plate glass reflects the opposite street photograph. Shelf layouts, hidden details and merchandise are approximations.
- See [King’s Parade photographs](client/public/parade-photo/credits.html) for the shop windows and upper floors at Nos. 2–12A. The six restored shopfronts use photographs from 2023. Numbers 9 and 10 are labelled by address because occupants have changed. The Yorkstone footways, aggregate street, granite channels and [Richardson Candles](https://historicengland.org.uk/listing/the-list/list-entry/1400896) follow the street appraisal and local listings.
- [Senate House Hill photographs](client/public/senate/credits.html) cover the [Senate House](https://historicengland.org.uk/listing/the-list/list-entry/1322818), Old Schools, Waterhouse Building and University Press Bookshop. Projected window bays, cornices, columns and the projecting entrance have different depths to preserve parallax while walking.
- On supported WebGL devices, `Optics.tsx` uses the scene depth for contact shading and rain reflections. Reflections are limited to objects visible in the frame. A direct render path is retained for browsers without floating-point colour attachments.

### Reconstruction references

- The [Green Street appraisal](https://greatercambridgeplanning.org/media/iqkh5sid/green-street.pdf#page=1), [Cambridge BID street photographs](https://www.cambridgebid.co.uk/news/2025/4/30/brand-new-sky-garden-has-arrived-on-green-street-for-the-summer) and [Café au Chocolat view](https://www.geograph.org.uk/photo/7416908) informed the granite setts, drainage channels, stone footways, hanging signs and lighting. [Replay the four Green Street views](tools/verification/README.md#replaying-a-street) to inspect changes.
- The Trinity Street corners draw on [White Stuff](https://www.whitestuff.com/shop-finder/cambridge), [Free People](https://www.freepeople.com/stores/Cambridge/) and [Space NK](https://www.geograph.org.uk/photo/5484200). The [November 2023 photograph of CSL](https://www.geograph.org.uk/photo/7725457) shows its three-pane display and right-hand door. The [Cloud & Co listing](https://cloudandcocambridge.co.uk/contact-us) confirms the address at No. 14. Salon interiors, displays, paving wear and some paint and lettering are estimates.
- The [King's Parade historic core appraisal](https://greatercambridgeplanning.org/media/1510/historic-core-appraisal-2016-kings-parade-senate-house-hill.pdf) and [King's College guide](https://www.kings.cam.ac.uk/sites/default/files/documents/about/accessibility-guide.pdf) informed the frontage and street scene. See the [chapel and screen photographs](client/public/chapel/README.md).
- The [college site plan](https://www.pem.cam.ac.uk/sites/default/files/downloads/postgraduate_pembroke_map_ip.pdf), [Historic England's Pembroke listing](https://historicengland.org.uk/listing/the-list/list-entry/1125509) and [Andreas Mischok's courtyard photograph](https://polyhaven.com/a/cambridge) informed the arch, cloisters and court. Portions of the photograph are projected onto geometry. The [earlier photo reconstruction experiments](tools/reconstruction/README.md) are archived.
- See [Free School Lane](client/public/free-school-lane/credits.html) for the Old Cavendish stone portal and [Mill Lane](client/public/mill-lane/credits.html) for the river landing. [Market Hill](client/public/market-hill/credits.html) lists the photographs behind the market frontages.
- See the listings for [King's Bridge](https://historicengland.org.uk/listing/the-list/list-entry/1125535) and the [Market Hill fountain](https://historicengland.org.uk/listing/the-list/list-entry/1101735), and the [city council's punting locations](https://www.cambridge.gov.uk/punting). Stone paving uses [Poly Haven cobblestones](https://polyhaven.com/a/cobblestone_pavement). See [material credits](client/public/materials/README.md) and [photo credits](client/public/reconstructions/credits.html).

### World and physics

`client/src/three/WorldModel.tsx` selects the bundled city or a [Blender GLB](client/public/models/README.md) at startup. The [terrain survey](tools/terrain/README.md) uses the Cam as the vertical origin. The client and server share [ground heights](shared/terrain.ts) in metres. Streets and planting follow the land. Buildings have rigid floors and extended foundations. Bridge decks, waterfront terraces and hire punts have separate support heights. Rapier uses heightfields on dry land and triangle meshes for the shoreline, pavements, walls, sloped decks and college geometry.

Rapier runs at 60 Hz with gravity of −20 m/s². The player capsule, step height and slope settings live in `motor.ts`. `Pilot.tsx` handles controls and the camera. Socket.IO shares poses, dropped items and messages. Rigid body motion after a drop or bump is simulated locally and can differ between devices.

## Optional configuration

Copy `.env.example` to `.env` at the repository root if you need to configure the server, Pip or sign-in providers. Keep existing settings if you already have a `.env` file.

`npm run build` typechecks and bundles the client. `npm start` serves the built game and API from one Express process on port 3001. For remote play, serve that process at a shared HTTPS address with WebSocket forwarding and persistent storage for SQLite. Keep players on one server instance because rooms, invitations and sign-ins live in memory. Both friends must use the same server. Voice uses peer-to-peer WebRTC with STUN and no bundled TURN relay. Some networks will require text chat.

### Enable Pip AI

Create an [OpenAI project API key](https://platform.openai.com/api-keys) in the funded organization. Set `OPENAI_API_KEY` and a positive `CAMWALK_PIP_DAILY_LIMIT` in the root `.env` and restart `npm run dev`. During development the local key setting takes precedence, even when blank. Remove that line entirely to use a key from your shell. Keep the key out of browser code and version control. Set the limit to zero for the built-in guide alone. For the GCP VM, follow [Pip on the production VM](deploy/README.md#pip-on-the-production-vm).

The server defaults to `OPENAI_MODEL=gpt-6-luna` for text replies and `OPENAI_TRANSCRIBE_MODEL=gpt-transcribe` for speech. To check the setup, call Pip with **P**, aim at a landmark, choose **2** and type a follow-up. Speech is optional.

`CAMWALK_PIP_DAILY_LIMIT` caps AI turns across all walks on one server. It defaults to 0, which blocks all AI turns. Set it to a positive number such as 250 to enable them. The in-memory count resets at midnight UTC or when the server restarts. A separate limit allows 10 turns per IP address per minute. One spoken turn can make two API requests, one for transcription and one for the answer. Monitor [API usage](https://platform.openai.com/usage) separately.

### Team accounts

Choose **Create account** and continue with Google, or enter an email address, username and password. Usernames accept 3–24 letters, digits, underscores or hyphens. Passwords accept 12–128 characters. Enter the six-digit code from your inbox to finish. Codes expire after 10 minutes or five incorrect attempts. You can resend after 60 seconds. Only the latest successfully sent code works. Restarting the server clears pending sign-ups.

For password accounts, sign in with either username or verified email. Both are case-insensitive. Older accounts without email can still sign in with their username. Connecting Google to an existing password account with the same address requires that password once. Google-only accounts use **Continue with Google**. SQLite stores the verified email and Google subject separately from the public profile. Passwords are salted and hashed with scrypt. Verification codes and unfinished registrations never enter SQLite.

If you forget your password, select **Forgot password?** on the sign-in screen and enter your verified email. Enter the six-digit code from your inbox and choose a new password. Each new request replaces the previous reset code. You can resend after 60 seconds. Codes expire after 10 minutes, five incorrect attempts or a server restart. A successful reset signs you out everywhere, including active walks. Sign in again to use your existing player ID, profile, friends and linked Google account.

Email resets require the same sender as registration. The form gives the same response for all valid addresses. Only password accounts with a verified email receive a reset code. Older accounts without a verified email cannot use this option.

For local development, set the following values in the repository root `.env` and restart Express with `npm run dev`. For the VM, follow [production account setup](deploy/README.md#account-providers) before merging.

- **Email** — [Verify a sender domain with Resend](https://resend.com/docs/dashboard/domains/introduction), then set `RESEND_API_KEY` to a sending-only key scoped to that domain and `CAMWALK_EMAIL_FROM` to a sender such as `CamWalk <accounts@example.org>`. Resend receives the destination address and verification message. Keep the key out of Git and the browser.
- **Google** — [Create a Google web client](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) with the exact authorised JavaScript origins you use, such as `http://localhost:5173`, `http://localhost:3001` and `https://camwalk.app`. Set `GOOGLE_CLIENT_ID` to the public client ID. The server [verifies the ID token](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) and identifies returning players by Google subject. No client secret is needed.

With neither provider configured, new registration is unavailable. Guest walks and existing password sign-ins still work. For an isolated browser check without credentials, run `npm run test:accounts`. This uses a temporary in-memory database, a simulated inbox and a Google test double. No email is sent. Real delivery and Google consent still need a check in the configured environment.

Each account can have one active lobby or walk at a time. Only the tab that joined controls that avatar. Guest walks are independent. Account sessions are per tab, live in server memory for up to 24 hours and end on server restart. Choose **Leave this walk** in the gear menu or on the map to return home. You stay signed in until you select **Sign out** or your session ends. Lobby chat, walk chat and avatar positions are transient. The MVP has no moderation tools.

### Friends

Sign in and open **Friends** from the home screen, lobby or any signed-in walk to copy your permanent ID. Each account has an eight-character ID that works with or without the hyphen. **In this walk** lists teammates and signed-in walkers in your area. Choose **Add friend** there or search by exact ID. **Requests** lets you accept, decline or cancel. You can remove someone from your friends list. A friendship alone grants no access to a team or live location.

On the home screen, open **Friends** and select **Invite** beside an accepted friend to create a team and send the invitation in one step. In the lobby or on a walk, use **Friends → Invite**. **Explore solo** starts at **1/6**. When a friend accepts, you stay where you are and they arrive on safe ground nearby or on the deck of your punt. Joining a team mid-walk keeps the 3D map loaded. If the team is waiting in a lobby, the scene pauses until the walk starts. You can also select an open seat in the lobby. The recipient can join, decline or close the notification and find it later in the friends list. If already on a team, choose **View invite** and **Leave & join** to switch. Select **Invited** to cancel an outgoing invitation.

Only the invited account can join with that invitation. It expires after ten minutes, when the inviter leaves, when the team fills, when the friendship ends or when the server restarts. Room links no longer work.

Open **Friends** and choose **Online** or **Invisible** next to your display name. Online is the default, including on the home screen. CamWalk saves your choice with your account so it applies across devices. Only accepted friends see your status. Invisible shows you as **Offline** in friend lists and direct messages. You can still send and receive invitations and messages. People sharing your walk can still see your avatar. Live presence stays in memory and CamWalk stores no last-seen history.

Starting a signed-in walk or joining a lobby saves your display name and coat colour to your account. Both are filled in the next time you sign in, even on another device. You can change them before your next walk. Other walkers see your display name when they search your ID. Neither your username nor your Google account details are part of the public profile.

Guest walks remember your name and coat only in that browser. Signing out restores the browser’s guest choices.

### Direct messages

Open **Friends** and choose **Message** beside a friend to start a conversation. A badge counts unread messages, including messages that arrived while you were offline. Open the conversation and scroll to the newest message to clear the count. **Earlier messages** loads another 50 at a time.

Only signed-in players with an accepted friendship can send or retrieve messages. Removing a friend blocks access for both players. Becoming friends again restores access to messages still within the 30-day window. Each message holds up to 500 characters of plain text. The server stores the text in SQLite, so a database administrator can read it. Use HTTPS for online deployments.

Messages disappear from history and unread counts after 30 days. The server deletes expired rows on startup and hourly while running. Walk and lobby sockets notify the two accounts of changes without broadcasting the message text. The home screen checks for updates periodically.

### Testing voice before an online playtest

Guests and players who choose **Explore solo** start in **Nearby**. Walkers in different groups can hear each other when both use Nearby. Voices pan with the camera and fade to silence at 25 metres. A pulsing badge identifies a speaking avatar. Walks started from the friends lobby use **Team**, which sends only to teammates at full volume anywhere. After **Explore solo**, you can select Team immediately. When your first friend joins, you switch to Team and your mic stays on or off as you set it. Teammates can still hear Team speakers while using Nearby.

Choosing **Team** or **Nearby** keeps your mic on or off and preserves your choice to let Pip listen. If you switch to Nearby with a live mic, walkers in range can hear you immediately. Moving to another walk turns your mic off and stops sharing speech with Pip.

The nearby count works even when voice is off. It counts walkers on all channels. The waveform beside a name and the badge above an avatar appear when you can hear that player speaking. Distant teammates appear separately in the player list.

Use **Mute** beside a chat message or in the player list to silence that player’s voice and hide their Global and Team messages. You can unmute them in Chat even with voice off. The mute applies to that player’s current connection and leaves lobby chat and direct messages alone.

Two silent listeners do not connect. Voice chat goes directly between browsers, which can expose network addresses to peers. Speech activity is measured locally. [Talking to Pip](#ask-pip) separately sends speech clips for transcription when you opt in. Turning off voice disconnects all peers. The game sound button controls effects separately.

1. Run `npm run test:browser` to check public listening with denied microphone permission, individual mute and voice opt-out. Run `npm run test:team` to check two-way audio and channel switching. Chrome uses simulated microphones and temporary accounts.
2. For a manual check, open localhost in two separate browser profiles with different accounts. Add each other as friends, then invite one account from the other’s lobby and join. Use headphones to avoid feedback. Enable one mic, check Team across a teleport, then switch both to Nearby. Check that only the original speaker stays live and try distances below and above 25 metres.
3. For a private online test, use an access-controlled HTTPS staging address with WebSocket forwarding and a dedicated SQLite file on a persistent disk. Keep test accounts separate from the local database. Try two devices on different networks, e.g. home Wi-Fi and a mobile hotspot. Verify voice in both directions, mute, leaving, rejoining and a friend request.

Browsers allow [microphone access on localhost or HTTPS](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia). A second device visiting the first device’s plain HTTP LAN address may be unable to use the microphone. WebRTC currently uses STUN. Some networks will need a [TURN relay](https://webrtc.org/getting-started/turn-server) for reliable connections.

## Checks

- `npm run typecheck` runs `tsc --noEmit`.
- `npm test` runs SQLite, Socket.IO, walking routes, Rapier collision and Pip tests, including mocked AI replies and transcription.
- `npm run test:browser` builds the client and exercises two browser tabs against an isolated in-memory server. It checks motion and look angles in both directions, jumping, camera controls, map navigation, dropped items, Pip, HUD visibility, real landmark search and voice. It uses installed Chrome and simulated microphones. Set `BROWSER_CHANNEL=msedge` to use installed Edge.
- `npm run test:team` builds and exercises registration, exclusive solo and team walks, account visibility, one-click team entry, inviting friends on the street, separate lobbies, direct invitations, retired links, leader transfer, chat, immediate host starts, friends, direct messages, offline delivery, map selection, both follow modes and voice switching in two browser tabs with simulated microphones.

The npm workspaces are `shared` (types, poses, zones and events), `server` (Express, Socket.IO, SQLite and Pip) and `client` (React, Three.js, React Three Fiber, Drei, Rapier, Tailwind and Web Audio). The walk uses WebGL.

## Licence

Copyright 2026 [Ji Zhang](https://github.com/jizhang495). CamWalk’s original source code is licensed under the [Apache License, Version 2.0](LICENSE). See [NOTICE](NOTICE).

Map data, LiDAR surveys, photographs, textures, fonts and third-party software retain their own licences. See [third-party notices](THIRD_PARTY_NOTICES.md) for sources, credits and reuse terms.
