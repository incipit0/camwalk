import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { buildingPacks } from './buildingPacks'
import { sceneTextures } from './sceneTextures'

const target = 'http://127.0.0.1:3001'
export default defineConfig({
  plugins: [
    react(),
    buildingPacks(),
    sceneTextures(),
    {
      name: 'camwalk:dev-cache',
      apply: 'serve',
      config({ cacheDir, server }) {
        // Atlas and survey servers share this root but can have different
        // plugins. Replacing a live server's optimized chunks splits React
        // into two module instances. Keep explicit tool caches intact.
        if (cacheDir) return
        const kind = server?.hmr === false ? 'preview' : 'dev'
        return { cacheDir: `node_modules/.vite-${kind}-${server?.port ?? 5173}` }
      },
    },
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/@dimforge/rapier3d-compat/')) return 'rapier-physics'
          if (id.endsWith('/geo/city.json')) return 'cambridge-buildings'
          if (id.endsWith('/geo/landscape.json')) return 'cambridge-landscape'
          if (id.endsWith('/geo/region.json')) return 'cambridge-region'
          if (id.endsWith('/geo/heights.json')) return 'cambridge-heights'
          if (id.includes('/three/build/three.core')) return 'three-core'
          if (id.includes('/three/build/three.module')) return 'webgl'
          // Fiber imports Three. Keep it out of the DOM runtime used by sign-in and the lobby.
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react-runtime'
          if (/node_modules\/(react-reconciler|@react-three\/fiber)\//.test(id)) return 'render-runtime'
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: { '/api': target, '/socket.io': { target, ws: true } },
  },
})
