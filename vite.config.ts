import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `base` MUST match the GitHub repo name so asset URLs resolve under the Pages
// subpath (https://<user>.github.io/wildalchemists-command-center/).
// https://vite.dev/config/
export default defineConfig({
  base: '/wildalchemists-command-center/',
  plugins: [react()],
})
