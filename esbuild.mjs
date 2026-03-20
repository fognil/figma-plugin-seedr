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
  target: 'es2020',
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
  // Simple poll-based watch
  build()
  const chokidar = async () => {
    const { context } = esbuild
    // Rebuild sandbox in watch mode
    const sandboxCtx = await esbuild.context(sandboxConfig)
    await sandboxCtx.watch()

    // For UI, we need to rebuild the full HTML on each change
    // Use a simple file watcher approach
    console.log('👀 Watching for changes...')
    const srcDir = path.resolve('src')
    fs.watch(srcDir, { recursive: true }, async (event, filename) => {
      if (filename && (filename.endsWith('.ts') || filename.endsWith('.tsx') || filename.endsWith('.css'))) {
        console.log(`🔄 Rebuilding (${filename} changed)...`)
        try { await build() } catch (e) { console.error(e) }
      }
    })
  }
  chokidar()
} else {
  build()
}
