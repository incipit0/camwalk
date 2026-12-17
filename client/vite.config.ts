import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { buildingPacks } from './buildingPacks'
import { sceneTextures } from './sceneTextures'

const target = 'http://127.0.0.1:3001'
export default defineConfig({
  plugins: [react(), buildingPacks(), sceneTextures()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/@dimforge/rapier3d-compat/')) return 'rapier-physics'
          if (id.endsWith('/geo/city.json')) return 'cambridge-buildings'
          if (id.endsWith('/geo/landscape.json')) return 'cambridge-landscape'
          if (id.includes('/three/build/three.core')) return 'three-core'
          if (id.includes('/three/build/three.module')) return 'webgl'
          if (/node_modules\/(react|react-dom|scheduler|react-reconciler|@react-three\/fiber)\//.test(id))
            return 'react-runtime'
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
