# Optional Cambridge model

Place a self-contained Blender glTF binary at `client/public/models/cambridge.glb`. Reload the game in development or rebuild before serving a production copy. The file is optional. The game checks `HEAD /models/cambridge.glb` once on entry and loads a successful non-HTML response using Drei's `useGLTF`. Serve the file as `model/gltf-binary` and support GET and HEAD. Missing files and loader errors select the procedural city.

## Export contract

- Export the complete static environment as triangle meshes with materials and textures embedded. Apply transforms, export with +Y up, and use metres. At runtime +X points east, −Z north and +Y up. The ground origin is 52.204° N, 0.1175° E. The map and gameplay anchors remain in these coordinates.
- Use the Cam as Y = 0. The [survey](../../../tools/terrain/README.md) and [walking surface](../../src/three/walkHeight.ts) define ground, deck and pavement levels in metres above the river. Provide matching floors beneath players, destinations, chairs and interaction points. The game checks all six [King’s Parade starting positions](../../../shared/index.ts), including the places assigned when another player is already there. A missing floor or one more than 2 cm above or 25 cm below the expected level selects the bundled city. Older flat exports need updated elevations.
- Include the floor, collision boundaries, open entrances, roofs, furniture and stairs. Each mesh becomes a fixed Rapier trimesh, including hidden geometry. Leave out sky meshes and solid window planes across open doorways. Divide large surfaces into smaller triangles for stable ground contact.
- Keep the street centre lines, entrances, café chairs and landmark positions aligned with the map data in `client/src/geo`. Leave space for a 0.64 m wide, 1.70 m tall character. Step rises should stay below 0.29 m, and slopes below 42°.
- The model replaces the procedural environment, including the façades, market, bicycles and punts. Players, street prompts, dropped gifts, lighting, controls and the map remain active. Omit players from the export.
- Test the starting positions and the routes along King’s Parade, into Pembroke College and over the Cam with the camera at normal scale and at 4× zoom. Keep meshes efficient because the browser also builds their collision data. Remove the file and reload to restore the bundled city.
