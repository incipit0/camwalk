# Standalone buildings

Run from the repository root with Node 22, Chrome and the installed workspace dependencies. The exporter uses its own local page. No running game, account, API key or Blender install is needed to make a GLB.

```sh
npm run export:buildings
npm run verify:exports
```

The default examples exercise three different kinds of building.

| Full map ID | Site | What to inspect |
| --- | --- | --- |
| `w158913878` | St John’s College Great Gate | Arch, towers, pinnacles and the adjoining wings |
| `w1222243457` | Fitzbillies, 15 King’s Parade | Lettering, window guards and bakery displays |
| `w5639400` | Cambridge Railway Station | Repeated arches, platform roof and frontage without the separate taxi rank |

Use `npm run areas` to find full footprint IDs. Keep any part suffix. For example, `npm run export:buildings -- --blocks r2196957 w149032875` exports two bookshops, G. David and Bodies in the Bookshop. The first includes the surrounding hostel block because it shares the same footprint. A footprint without standalone geometry can fail to export. The two layers use the same command.

Files go into the ignored `test-results/building-export/` directory. The exporter checks each binary before writing it. `npm run verify:exports` reopens all the GLBs there, checks mesh data and image references and checks each JSON placement against the current map. To check one pair, pass the path of its GLB after `--`.

Run `npm run export:buildings -- --check-all` to exercise every bespoke module and report the total size without saving the files. This runs the built-in structural checks in memory. Use the sample imports below to review what an artist or game engine will see.

## Open in Blender

Choose **File → Import → glTF 2.0** and open a GLB. Use Material Preview or Rendered shading to see the embedded images and vertex colours. For an automated check, run a separate Blender process from the project root. Substitute the path to Blender if needed.

```sh
blender --background --factory-startup --python-exit-code 1 --python tools/export/check_blender.py -- --render
```

The check imports each file into an empty scene, checks the packed images and compares the transformed vertex bounds against the manifest to within 1 mm. This tolerance measures transfer accuracy. The map and survey have their own uncertainties. `--render` saves a studio view beside each model. Omit it for a quicker import check. Append one or more GLB paths to select files.

## Engines that use material colours

The default GLB shares materials by finish and stores the colour of each brick, frame or trim in `COLOR_0`. Some importers discard this attribute or reserve it for lighting. Use a second copy with the tints in `baseColorFactor` for those engines.

```sh
npm run export:buildings -- --material-colors
npm run verify:exports -- test-results/building-export/material-colors
```

This mode accepts the same `--blocks` list and writes a separate `material-colors/` directory. It groups triangles by linear tint, keeps the texture references shared and can produce many more draw calls. For plain matte paint with scalar shading and no assigned UVs, a shared generated 2 × 2 black and white texture reproduces the shading with linear filtering. Other colour gradients still stop conversion to avoid losing them. The manifest records the colour source.

For Earth Online’s material range this copy limits the luminance of untextured dielectric paints to 0.02–0.90. Textured paints keep the same lower limit and allow a white multiplier to preserve texture brightness. The manifest flags adjustments. Affected materials keep the original linear tint in `extras.originalLinearRGB`. The default vertex-colour copy keeps the original tints.

### Optional Earth Online loader check

Use a trusted local checkout of [Earth Online](https://github.com/duolahypercho/earthonline), Rust with edition 2024 support and its native dependencies already in the Cargo cache. Run from CamWalk after the two commands above.

```sh
node tools/export/verify-earth.mjs ../earthonline
```

The command builds a small offline check under `test-results/earth-check/` using the checkout’s own `eo-assets` crate and a copy of its lockfile. It uses the [native GLB loader](https://github.com/duolahypercho/earthonline/blob/0bd551c5dfa089975f7ca89e18c89a8be5a72c32/native/eo-assets/src/glb.rs), compares the imported triangles and bounds with the manifest, runs the asset quality checks and tests mapped UVs at the renderer’s half-float precision. Repeated textures use local offsets to preserve detail far from the map origin. The loader can warn about the base colour of a material before factoring in its texture.

Append GLB paths to check specific files. For a default export this checks the separate colour stream too. Importing a mesh leaves placement, collision, lighting and the final in-game appearance to the receiving project.

## Placement and reuse

* The GLB uses metres with X east, Y up and Z south. Its pivot is the centre of the footprint’s axis-aligned bounds at the building’s floor. The floor stays at local Y = 0. A tower, canopy or below-ground footing can extend beyond the footprint.
* Add the JSON `origin` to local vertices once to recover CamWalk coordinates. Its Y component is the [foundation height](../../client/src/three/foundations.ts) above the Cam. This can differ from the [terrain](../terrain/README.md) at the centre of the site, especially on hills and quays. Blender converts the offset to `(x, -z, y)`. Re-export older flat-world pairs before checking them against the current map.
* The JSON includes latitude and longitude for this pivot, the map projection, local bounds and an optional atlas camera. Camera coordinates are world XZ pairs.
* Keep the manifest, source attribution and applicable licences with each exported asset. The root node repeats the ID, layer, origin and source credits in glTF extras. Individual scanned materials have their own credits. Review all warnings before sharing.
* The exporter runs the same building painters as the walk, including their deferred detail packs. It expands instances, bakes transforms and groups triangles by material. Normals, UVs, vertex colours, surface roughness and metalness survive the conversion. Recognisable glass and metal use `:glass` and `:metal` material suffixes. Test the receiving engine’s shading and scale before integrating.
* This is a static editing copy. It has no procedural controls, colliders or distance variants. Surveyed roof shapes are estimates. The exporter bakes the head-on view of [generic CC0 shop interiors](../../client/public/materials/README.md#window-backdrops) into the glazing. These do not depict tenants’ actual interiors. Separate photographic projections, reflections and weather are omitted or approximated. Embedded artwork includes generated signs and allowlisted CC0 images up to 1024 pixels on the longest side.
* Edit the original CamWalk block for changes to the game. The walk does not load these files. Avoid putting a single building at `client/public/models/cambridge.glb`, which is reserved for a [whole-world replacement](../../client/public/models/README.md).
