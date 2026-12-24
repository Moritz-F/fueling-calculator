import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Alles landet in einer einzigen HTML-Datei, samt Schrift. Sie läuft per Doppelklick, ohne Server.
export default defineConfig({ plugins: [react(), viteSingleFile()], build: { assetsInlineLimit: 1e8 } })
