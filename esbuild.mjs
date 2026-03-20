import * as esbuild from 'esbuild'
import fs from 'fs'
import path from 'path'

const isWatch = process.argv.includes('--watch')

// Build sandbox code (runs in Figma's sandbox — no DOM)
const sandboxConfig = {
  entryPoints: ['src/code.ts'],
  bundle: true,
  outfile: 'dist/code.js',
  format: 'iife',
  platform: 'neutral',
  target: 'es2017',
  logLevel: 'info',
}

// Build UI code (runs in iframe — has DOM)
const uiConfig = {
  entryPoints: ['src/ui/ui.tsx'],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  jsx: 'automatic',
  jsxImportSource: 'preact',
  logLevel: 'info',
  loader: { '.css': 'text' },
}

async function build() {
  fs.mkdirSync('dist', { recursive: true })

  // Build sandbox
  await esbuild.build(sandboxConfig)

  // Build UI — inline JS + CSS into a single HTML file
  const uiResult = await esbuild.build(uiConfig)
  const jsCode = uiResult.outputFiles[0].text

  const cssPath = path.resolve('src/ui/ui.css')
  const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf-8') : ''

  const html = `<!DOCTYPE html>
<html>
<head>
<style>${css}</style>
</head>
<body>
<div id="app"></div>
<script>${jsCode}</script>
</body>
</html>`

  fs.writeFileSync('dist/ui.html', html)
  console.log('✅ Build complete')
}

if (isWatch) {
  build().then(() => {
    const watchExts = ['.ts', '.tsx', '.css', '.json']
    console.log('👀 Watching for changes...')
    const srcDir = path.resolve('src')
    fs.watch(srcDir, { recursive: true }, async (event, filename) => {
      if (filename && watchExts.some((ext) => filename.endsWith(ext))) {
        console.log(`🔄 Rebuilding (${filename} changed)...`)
        try { await build() } catch (e) { console.error(e) }
      }
    })
  })
} else {
  build()
}
