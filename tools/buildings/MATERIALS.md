# Shared materials for Cambridge

**Reuse the [Kit](../../client/src/three/kit.ts) finishes by default.** Keep the silhouette, recesses, glazing bars, sills, doors, displays and lettering in geometry or procedural detail. A shared surface supplies the grain and relief between those edges. Avoid whole-façade photos, photographic window crops and fake room backdrops. Keep good existing models and upgrade older placeholders as you work past them.

## Choose a finish and tint

Pass `finish:#rrggbb` as the colour argument. The finish selects the [surface](../../client/src/three/materials.ts). The tint varies each piece while the renderer shares maps and batches compatible shapes. Reuse the same finish for different colours of the same material. A plain hex value uses `matte`. Adjust the suggested tints to the evidence for your site.

| Part | Example | What to check |
| --- | --- | --- |
| Cambridge stock or red brick | `stock:#f1e5cb`, `brick:#b96e56` | Match bond, coursing and tint across returns. `paintedStock` keeps the relief under a coat of paint. |
| Dressed stone, flint or render | `stone:#e4d8c0`, `portland:#eee9df`, `flint:#ccccca`, `plaster:#efe7d8` | Distinguish stone dressings from render. Use `rubble` for irregular masonry where supported by evidence. |
| Roof and street | `slate:#9099a3`, `pantile:#ffac7a`, `flags:#e6e1d6`, `herringbone:#d7b59d` | Check slate direction, paving courses, kerb heights and the junction with the next surface. |
| Hedges, shrubs and grasses | `foliage:#5f7b3c`, `xuLeaves:#929fb2`, `blades:#cbb98d` | Start from the shared painters in [plants.ts](../../client/src/three/plants.ts), or `thicket` for a hedge. `foliage` covers a core in metres. `xuLeaves` and `blades` are cut-out pictures for one-triangle cards. |
| Windows and shop displays | `glass:#354153`, `plateGlass:#a1b7be` | Use reflective `glass` in a [sash](../../client/src/three/blocks/sashWindow.ts). Use a thin transparent `plateGlass` pane over [physical stock](../../client/src/three/blocks/shopDisplays.ts). Avoid stacked transparent panes. |
| Bare metal and painted iron | `metal:#a3a6a7`, `enamel:#263731` | Exposed metal reflects differently from a coated railing. Use `enamel` for glossy paint or a matte tint for dull paint. |
| Timber and painted joinery | `matte:#805a3e`, `#ede7d8` | Model rails, stiles and boards. Vary timber tints subtly. The walk has no dedicated wood scan. Unknown prefixes fall back to a plain material. |

## Keep a physical scale

Work in metres. A repeat is the width of one complete scan. The [source table](../../client/public/materials/README.md) records the sizes. For example, stock brick repeats every 2 m and sandstone every 3 m. The shared shader scales instanced masonry boxes to their dimensions. A 4 m stock-brick wall should show two repeats. Avoid changing a cached texture’s repeat or offset for one site.

```ts
// Wall space, with +Z facing the street. Four metres of stock brick under a stone cap.
k.box(0, 1.5, -0.12, 4, 3, 0.24, 'stock:#f1e5cb')
k.box(0, 3.09, -0.12, 4.08, 0.18, 0.3, 'stone:#e4d8c0')
```

- For triangles, `k.tri` projects gentle slopes onto the ground and uses local X and Y for upright faces by default. A vertical return along Z needs its own local wall frame or explicit UVs. For a tiled scan, give the three vertices matching UV pairs in metres. Keep colour, normal and roughness maps aligned. Match courses on either side of a seam and check for stretched or collapsed islands.
- Keep triangle winding consistent and normals facing out. The Kit computes flat normals for triangle faces. For custom meshes use finite unit normals, hard breaks at masonry corners and smooth shading around curves. Check both sides of an arch and look along the wall at a grazing angle.
- Walk up to the surface in daylight and inspect it at 1× and 4×. Compare the scale with doors and steps. Look for repeating stains, flicker, seams and flipped lighting. Keep distant detail inexpensive.

Pantiles need real rolls in geometry, because the scan alone looks flat at the eaves. `pantileUV` in [placeParts.ts](../../client/src/three/regional/placeParts.ts) puts each column of the scan on one roll. Use the finish only where a photograph shows pantiles.

## When a shared finish is missing

First check the existing palette with a different tint. If a new set is needed, coordinate with the shared renderer owner. Record the creator, original asset URL, licence and link, permission to redistribute originals and derivatives, credits, local files, edits and physical repeat in the [material sources](../../client/public/materials/README.md). Update [third-party notices](../../THIRD_PARTY_NOTICES.md) where required. Keep reference-only files out of shipped assets.

Follow the existing progressive 1K–2K pipeline. Colour is sRGB. Tangent-space OpenGL normals and greyscale roughness are linear data. Preserve small previews, upgrade on approach or zoom and check fallback loading. There is no 4K requirement. Use the [scene texture checks](../verification/README.md#scene-textures) and [district costs](../region/CONTRIBUTING.md#cost-as-detail-grows) to review new transfers, memory and frame times.

Shared roughness and metal presets, weathering and more Cambridge finishes can evolve separately. Benchmark KTX2/Basis and selective higher resolution on capable devices before adopting them. Street work can proceed with today’s surfaces.
