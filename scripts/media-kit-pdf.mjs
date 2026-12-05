// Renders the one-page sponsor media kit to dist/<KIT_FILE> with headless Chrome.
// Run after `vite build`: it serves dist/ with `vite preview` and prints the page with
// print styles, which hide everything except the kit (see PrintableMediaKit + index.css).
// Runs in the deploy workflow, so the PDF always matches the numbers on the site.
//
//   npm run kit:pdf            (CHROME_PATH=/path/to/chrome to pick a browser)
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { preview } from 'vite'

export const KIT_FILE = 'The-Nidhi-Show-Sponsor-Media-Kit-2026.pdf'
const out = resolve('dist', KIT_FILE)

const candidates = [
  process.env.CHROME_PATH,
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean)
const chrome = candidates.find((p) => existsSync(p))
if (!chrome) {
  console.error('media-kit-pdf: no Chrome/Edge found. Set CHROME_PATH.')
  process.exit(1)
}
if (!existsSync('dist/index.html')) {
  console.error('media-kit-pdf: dist/ is missing. Run `npm run build` first.')
  process.exit(1)
}

const server = await preview({ preview: { port: 4179, strictPort: true, open: false }, logLevel: 'warn' })
const url = server.resolvedUrls?.local?.[0] ?? 'http://localhost:4179/'

// Throwaway profile: never touch the person's own browser profile, extensions or sign-ins.
const profile = mkdtempSync(join(tmpdir(), 'kit-chrome-'))
const code = await new Promise((done) => {
  const p = spawn(
    chrome,
    [
      '--headless=new',
      `--user-data-dir=${profile}`,
      '--disable-gpu',
      '--no-sandbox',
      '--no-first-run',
      '--hide-scrollbars',
      '--no-pdf-header-footer',
      // Let the web fonts and images finish loading before printing.
      '--virtual-time-budget=15000',
      `--print-to-pdf=${out}`,
      url,
    ],
    { stdio: 'inherit' },
  )
  p.on('close', done)
  p.on('error', () => done(1))
})
await server.close()
rmSync(profile, { recursive: true, force: true })

if (code !== 0 || !existsSync(out) || statSync(out).size < 10_000) {
  console.error(`media-kit-pdf: Chrome failed (exit ${code}).`)
  process.exit(1)
}
const pages = (readFileSync(out, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length
if (pages !== 1) {
  console.error(`media-kit-pdf: expected 1 page, got ${pages}. Tighten the kit layout.`)
  process.exit(1)
}
console.log(`media-kit-pdf: wrote dist/${KIT_FILE} (${Math.round(statSync(out).size / 1024)} KB, 1 page)`)
