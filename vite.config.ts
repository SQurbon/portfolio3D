import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { inboxDirectory, websiteRequests } from './server/website-requests.mjs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: 'website-requests',
    configureServer(server) {
      server.middlewares.use(websiteRequests)
    },
    configurePreviewServer(server) {
      server.middlewares.use(websiteRequests)
    },
  }],
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem,key,p12,pfx,cer,der}', '.npmrc', '.yarnrc.yml', '**/.git/**',
        '**/.website-inbox/**', `${inboxDirectory}/**`],
    },
  },
})
