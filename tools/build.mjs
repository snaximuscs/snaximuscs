// Draws every image in ../assets. Edit the lists below, then: npm install && npm run build
// Text is converted to outlines because GitHub does not load web fonts inside SVG images.
import fs from 'node:fs'
import path from 'node:path'
import opentype from 'opentype.js'

const here = import.meta.dirname
const out = path.join(here, '../assets')
const font = (pkg, file) => {
  const b = fs.readFileSync(path.join(here, 'node_modules/@fontsource', pkg, 'files', file))
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))
}
const display = font('big-shoulders-display', 'big-shoulders-display-latin-900-normal.woff')
const mono = font('chivo-mono', 'chivo-mono-latin-500-normal.woff')

const NAME = 'SNAXIMUS.DEV'
const ROLE = ['Linux systems, web and', 'game server hosting']
const STACK = [
  ['Cloud', [['DigitalOcean', 'digitalocean'], ['Cloudflare', 'cloudflare'], ['Alibaba Cloud', 'alibabacloud'], ['Linode', 'linode'], ['Oracle', 'oracle'], ['Vultr', 'vultr']]],
  ['Serving', [['Nginx', 'nginx'], ['Apache', 'apache'], ['Docker', 'docker']]],
  ['Data', [['MariaDB', 'mariadb'], ['MySQL', 'mysql'], ['Redis', 'redis'], ['SQLite', 'sqlite']]],
  ['Code', [['Bash', 'gnubash'], ['.NET', 'dotnet'], ['Laravel', 'laravel'], ['CMake', 'cmake']]],
  ['Games & GPU', [['Steam', 'steam'], ['AMD', 'amd'], ['NVIDIA', 'nvidia']]],
]
const LINKS = [['Discord', 'discord'], ['YouTube', 'youtube'], ['Instagram', 'instagram'], ['Facebook', 'facebook'], ['Email', 'gmail']]

const THEMES = {
  dark: { plate: '#1c1f24', ear: '#23272d', well: '#121418', line: '#363c44', ink: '#efede7', mute: '#a0a7af', accent: '#ff7a3d', led: '#5fd38a' },
  light: { plate: '#e6e8ea', ear: '#dadde0', well: '#f6f7f8', line: '#b3b9bf', ink: '#17191c', mute: '#4d545c', accent: '#c2410c', led: '#16904c' },
}

const esc = s => s.replace(/&/g, '&amp;')
const iconPath = slug => slug === 'linode'
  ? fs.readFileSync(path.join(here, 'linode.path.txt'), 'utf8').trim() // dropped from newer simple-icons
  : fs.readFileSync(path.join(here, `node_modules/simple-icons/icons/${slug}.svg`), 'utf8').match(/ d="([^"]+)"/)[1]
const icon = (slug, x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s / 24})" fill="${fill}" d="${iconPath(slug)}"/>`
const text = (f, s, x, y, size, fill, anchor = 'start') => {
  const w = f.getAdvanceWidth(s, size)
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return `<path fill="${fill}" d="${f.getPath(s, x0, y, size).toPathData(1)}"/>`
}
const rect = (x, y, w, h, fill, stroke, r = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}/>`
const slot = (x, y, t) => rect(x - 7, y - 4, 14, 8, t.well, t.line, 4)
const css = `<style>.b{animation:b 2.6s steps(1) infinite}@keyframes b{0%,38%,46%,71%{opacity:1}34%,42%,64%{opacity:.2}}@media(prefers-reduced-motion:reduce){.b{animation:none}}</style>`
const led = (x, y, fill, i) => `<circle class="b" style="animation-duration:${(2.1 + (i * 7 % 5) * .45).toFixed(2)}s;animation-delay:-${(i * 13 % 17) / 5}s" cx="${x}" cy="${y}" r="3" fill="${fill}"/>`
const svg = (w, h, label, body, animated) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title>${animated ? css : ''}${body}</svg>\n`

// A chassis front: plate, rack ears and mounting slots
const chassis = (w, h, ear, t) => {
  let s = rect(.5, .5, w - 1, h - 1, t.plate, t.line, 5)
  for (const x of [0, w - ear]) {
    s += `<path d="M${x ? x : ear} 1V${h - 1}" stroke="${t.line}"/>`
    for (const y of [18, h - 18]) s += slot(x + ear / 2, y, t)
  }
  return s
}
const sled = (x, y, w, h, t, i) => {
  let s = rect(x, y, w, h, t.well, t.line)
  for (let r = 0; y + 14 + r * 8 < y + h - 44; r++) s += `<path d="M${x + 7} ${y + 14 + r * 8}h${w - 14}" stroke="${t.line}" stroke-width="3" stroke-linecap="round"/>`
  s += rect(x + 6, y + h - 32, w - 12, 9, t.ear, t.line, 2)
  return s + led(x + w / 2, y + h - 11, i === 4 ? t.accent : t.led, i)
}
const fit = (f, s, w) => w / f.getAdvanceWidth(s, 1)

function header(t, narrow) {
  const label = `${NAME}: ${ROLE.join(' ')}`
  if (narrow) {
    const W = 440, H = 312, ear = 26, x = 44
    const size = fit(display, NAME, W - 2 * x)
    let s = chassis(W, H, ear, t) + text(display, NAME, x, 96, size, t.ink)
    ROLE.forEach((l, i) => { s += text(mono, l, x, 132 + i * 25, 18, t.mute) })
    for (let i = 0; i < 8; i++) s += sled(x + i * 44.4, 182, 40, 108, t, i)
    return svg(W, H, label, s, true)
  }
  const W = 900, H = 236, ear = 34, x = 62
  const size = fit(display, NAME, 436)
  let s = chassis(W, H, ear, t) + text(display, NAME, x, 122, size, t.ink)
  ROLE.forEach((l, i) => { s += text(mono, l, x + 2, 164 + i * 27, 19, t.mute) })
  for (let i = 0; i < 8; i++) s += sled(534 + i * 38.4, 24, 34, H - 48, t, i)
  return svg(W, H, label, s, true)
}

function stack(t, narrow) {
  const label = 'Tech stack. ' + STACK.map(([g, m]) => `${g}: ${m.map(a => a[0]).join(', ')}`).join('. ')
  const W = narrow ? 440 : 900, ear = narrow ? 26 : 34, cols = narrow ? 3 : 6
  const x0 = narrow ? 36 : 178, gap = 6, mh = narrow ? 80 : 76
  const mw = (W - ear - 10 - x0 - gap * (cols - 1)) / cols
  let s = '', y = 0, n = 0
  for (const [group, mods] of STACK) {
    const rows = Math.ceil(mods.length / cols), top = narrow ? 42 : 12
    const h = top + rows * mh + (rows - 1) * gap + 12
    let u = chassis(W, h, ear, t)
    u += narrow ? text(mono, group, x0 + 2, 28, 18, t.ink) + led(W - ear - 16, 22, t.led, n)
      : text(mono, group, 50, h / 2 + 1, 16, t.ink) + led(53, h / 2 + 18, t.led, n)
    for (let i = 0; i < rows * cols; i++) {
      const x = x0 + (i % cols) * (mw + gap), my = top + Math.floor(i / cols) * (mh + gap), m = mods[i]
      if (m) {
        u += rect(x, my, mw, mh, t.well, t.line) + icon(m[1], x + mw / 2 - 14, my + 13, 28, t.ink)
          + text(mono, m[0], x + mw / 2, my + mh - 14, narrow ? 13.5 : 12, t.mute, 'middle')
      } else { // blanking plate
        for (let r = 0; r < 5; r++) u += `<path d="M${x + 14} ${my + mh / 2 - 20 + r * 10}h${mw - 28}" stroke="${t.line}" stroke-width="3" stroke-linecap="round"/>`
      }
    }
    s += `<g transform="translate(0 ${y})">${u}</g>`
    y += h + 4; n++
  }
  return svg(W, y - 4, label, s, true)
}

const button = ([name, slug], t) => svg(150, 44, name,
  rect(.5, .5, 149, 43, t.plate, t.line, 5) + icon(slug, 16, 13, 18, t.accent) + text(mono, name, 46, 27, 15, t.ink))

fs.mkdirSync(out, { recursive: true })
for (const [mode, t] of Object.entries(THEMES)) {
  const w = (n, c) => fs.writeFileSync(path.join(out, `${n}-${mode}.svg`), c)
  w('header', header(t)); w('header-mobile', header(t, true))
  w('stack', stack(t)); w('stack-mobile', stack(t, true))
  for (const l of LINKS) w(`link-${l[0].toLowerCase()}`, button(l, t))
}
