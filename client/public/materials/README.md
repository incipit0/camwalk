# Cambridge material sources

These original files come from [Poly Haven](https://polyhaven.com/license) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). They are stored locally under shorter names.

The 3D scene uses WebP copies of diffuse maps when they are smaller at the same resolution. The walk also uses [prepared versions of the two outdoor HDR panoramas](../../../tools/verification/README.md#scene-textures) at their original dimensions. The source files remain unchanged. The renderer uploads the grayscale roughness scans as single-channel R8 textures. [Scan tests](../../../server/test/scanMaterials.test.ts) check that the red and green samples agree before the shaders use red.

The walk bundle includes a 16 × 16 colour preview of each diffuse scan from the same photograph. Paving, planting and walls start with a flat normal and matte roughness. Nearby finishes load at full resolution during opening. More distant families use 512-pixel colour previews and 256-pixel normal and roughness previews until the camera can resolve more detail. The latter two are resampled as linear data and stored as lossless WebP. Approaching or zooming upgrades the same shared maps. Missing prepared images fall back to the originals, with one delayed retry on a failed JPEG. See [scene textures](../../../tools/verification/README.md#scene-textures).

| Local prefix | Source | Creator | Width per repeat |
| --- | --- | --- | --- |
| `stone` | [Sandstone Blocks 08](https://polyhaven.com/a/sandstone_blocks_08) | Rob Tuytel | 3 m |
| `brick` | [Brick Wall 006](https://polyhaven.com/a/brick_wall_006) | Jan Burghardt | 3 m |
| `pavement` | [Large Grey Tiles](https://polyhaven.com/a/large_grey_tiles) | Rob Tuytel | 1.74 m |
| `asphalt` | [Asphalt 04](https://polyhaven.com/a/asphalt_04) | Sergej Majboroda, photography, and Jenelle van Heerden, processing | 4.04 m |
| `slate` | [Roof Slates 03](https://polyhaven.com/a/roof_slates_03) | Rob Tuytel | 3 m |
| `cobble` | [Cobblestone Pavement](https://polyhaven.com/a/cobblestone_pavement) | Charlotte Baglioni | 2.15 m |
| `grass` | [Grass Path 2](https://polyhaven.com/a/grass_path_2) | Poly Haven | 2 m |

Each set contains a 2048 × 2048 sRGB diffuse map (`-diff.jpg`, 1024 for grass), a 1024 × 1024 OpenGL tangent-space normal map (`-normal.jpg`) and a 1024 × 1024 roughness map (`-rough.jpg`). Use the latter two as linear data. The warm sandstone approximates the local pale masonry.

`sky.hdr` is the 2K [Kloppenheim 06 pure sky](https://polyhaven.com/a/kloppenheim_06_puresky) by Greg Zaal and Jarod Guest. The clouds and sunlight are an artistic choice.

The 2048 × 1024 Radiance panorama `cambridge.hdr` is [Cambridge](https://polyhaven.com/a/cambridge) by Andreas Mischok, photographed in a university courtyard on an overcast day.

Additional 1K diffuse, normal and roughness sets are from the same CC0 library. The stock brick and flint tints are adjusted at render time.

| Local prefix | Source | Creator | Width per repeat |
| --- | --- | --- | --- |
| `stock` | [Yellow Brick](https://polyhaven.com/a/yellow_brick) | Rob Tuytel | 2 m |
| `plaster` | [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel | 1 m |
| `flint` | [Rock Wall 09](https://polyhaven.com/a/rock_wall_09) | Dimitrios Savva | 1.22 m |
| `rubble` | [Stone Brick Wall 001](https://polyhaven.com/a/stone_brick_wall_001) | Dimitrios Savva and Rico Cilliers | 2.5 m |
| `flags` | [Granite Tile 03](https://polyhaven.com/a/granite_tile_03) | Charlotte Baglioni | 1.802 m |
| `setts` | [Pavement 05](https://polyhaven.com/a/pavement_05) | Jan Burghardt | 3.45 m |
| `herringbone` | [Herringbone Pavement](https://polyhaven.com/a/herringbone_pavement) | Charlotte Baglioni | 2 m |
| `pavers` | [Herringbone Brick](https://polyhaven.com/a/herringbone_brick) | Rob Tuytel | 1.82 m |

The herringbone diffuse map is 2K, with 1K normal and roughness maps. The flagstone shader samples individual stones from the granite scan in 450 mm courses of varying length. These are photographic material samples laid to match Cambridge street references. They were not surveyed in place.

## Roof tiles and leaves

Only a few districts use these two sets, so they load with the first of them and not during opening.

| Local prefix | Source | Creator | Width per repeat |
| --- | --- | --- | --- |
| `pantile` | [Roof 09](https://polyhaven.com/a/roof_09), CC0 1.0 | Rob Tuytel | 3.2 m |
| `foliage` | Branch 30 of the [vegetation base texture pack](https://opengameart.org/content/paramecijs-vegetation-base-texture-pack), CC0 1.0 | paramecij | 1.2 m |

The `pantile` files are the unmodified 1K diffuse, OpenGL normal and roughness maps. Poly Haven gives a width of 4 m for the eleven columns. The walk uses 3.2 m, so that one tile is 0.29 m wide.

The `foliage` files are our own derivative, released under CC0 1.0 as well. `node tools/region/foliage.mjs` lays copies of the [branch picture](../vegetation/credits.html) over each other and writes a 1024 × 1024 diffuse map, a 512 × 512 normal map and an even roughness map. They fill the inside of hedges and shrubs between the separate leaf cards.

## Window backdrops

The room views use Poly Haven’s CC0 [Comfy Cafe](https://polyhaven.com/a/comfy_cafe) and [Decor Shop](https://polyhaven.com/a/decor_shop) by Sergej Majboroda, [Phone Shop](https://polyhaven.com/a/phone_shop) by Philip Modin, [Warm Restaurant](https://polyhaven.com/a/warm_restaurant) by Greg Zaal and Jarod Guest, and [Gear Store](https://polyhaven.com/a/gear_store) by Dimitrios Savva and Jarod Guest. These photographic interiors approximate depth behind the shop-specific glazing, fittings and merchandise. They do not document each tenant's actual interior.

The build resizes the three 8K JPEGs to 3072 × 1536 and tone maps the two HDR panoramas to sRGB at 2048 × 1024. Before encoding, it trims equal bands above and below the window views. The shader adjusts the vertical coordinate to keep the horizon and scale in place. Window reflections and night lighting remain dynamic.

| Panorama | Full WebP | Preview or fallback |
| --- | --- | --- |
| Comfy Cafe and Decor Shop | 3072 × 1152 | 768 × 288 WebP preview |
| Phone Shop | 3072 × 1024 | 768 × 256 WebP preview |
| Gear Store | 2048 × 896 | 768 × 336 JPEG fallback |
| Warm Restaurant | 2048 × 768 | 768 × 288 JPEG fallback |

The browser requests the tone-mapped JPEGs only if the corresponding WebP fails. Check the maximum pane heights in `client/roomBand.ts` when changing a shopfront that uses a panorama.
