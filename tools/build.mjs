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
  ['Cloud', [['OVHcloud', 'ovh'], ['Cloudflare', 'cloudflare'], ['Alibaba Cloud', 'alibabacloud'], ['Telecom\nMongolia', 'telecommongolia'], ['Oracle', 'oracle'], ['Mobicom\nCorporation LLC', 'mobicom']]],
  ['Serving', [['Nginx', 'nginx'], ['Apache', 'apache'], ['Docker', 'docker']]],
  ['Data', [['MariaDB', 'mariadb'], ['MySQL', 'mysql'], ['Redis', 'redis'], ['SQLite', 'sqlite']]],
  ['Code', [['Bash', 'gnubash'], ['.NET', 'dotnet'], ['Laravel', 'laravel'], ['CMake', 'cmake']]],
  ['Games & GPU', [['Steam', 'steam'], ['AMD', 'amd'], ['NVIDIA', 'nvidia']]],
]
const SPOKEN = [['Mongolian', 'mn'], ['English', 'en'], ['Chinese', 'zh'], ['Russian', 'ru']]
const LINKS = [['Discord', 'discord'], ['YouTube', 'youtube'], ['Instagram', 'instagram'], ['Facebook', 'facebook'], ['Email', 'gmail']]

const THEMES = {
  dark: { plate: '#1c1f24', ear: '#23272d', well: '#121418', line: '#363c44', ink: '#efede7', mute: '#a0a7af', accent: '#ff7a3d', led: '#5fd38a' },
  light: { plate: '#e6e8ea', ear: '#dadde0', well: '#f6f7f8', line: '#b3b9bf', ink: '#17191c', mute: '#4d545c', accent: '#c2410c', led: '#16904c' },
}

const esc = s => s.replace(/&/g, '&amp;')
// Shapes that simple-icons does not have: traced from the companies' own sites, plus the language glyphs
const LOGOS = JSON.parse(fs.readFileSync(path.join(here, 'logos.json'), 'utf8'))
const iconPath = slug => fs.readFileSync(path.join(here, `node_modules/simple-icons/icons/${slug}.svg`), 'utf8').match(/ d="([^"]+)"/)[1]
const icon = (slug, x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s / 24})" fill="${fill}" d="${iconPath(slug)}"/>`
// Centred in a box, whatever the logo's proportions
const mark = (slug, cx, cy, maxW, maxH, fill) => {
  const l = LOGOS[slug]
  if (!l) return icon(slug, cx - maxH / 2, cy - maxH / 2, maxH, fill)
  const k = Math.min(maxW / l.w, maxH / l.h)
  return `<path transform="translate(${(cx - l.w * k / 2).toFixed(2)} ${(cy - l.h * k / 2).toFixed(2)}) scale(${k.toFixed(4)})" fill="${fill}" d="${l.d}"/>`
}
// One module: logo with a one or two line name under it
const module = ([name, slug], x, y, w, h, size, t) => {
  const lines = name.split('\n'), two = lines.length > 1
  let s = rect(x, y, w, h, t.well, t.line) + mark(slug, x + w / 2, y + (two ? 23 : 27), slug === 'mobicom' ? 48 : 62, two ? 30 : 28, t.ink)
  lines.forEach((l, i) => { s += text(mono, l, x + w / 2, y + h - 14 - (lines.length - 1 - i) * 13 + (two ? 3 : 0), two ? size - 2 : size, t.mute, 'middle') })
  return s
}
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
  const label = 'Tech stack. ' + STACK.map(([g, m]) => `${g}: ${m.map(a => a[0].replace('\n', ' ')).join(', ')}`).join('. ')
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
        u += module(m, x, my, mw, mh, narrow ? 13.5 : 12, t)
      } else { // blanking plate
        for (let r = 0; r < 5; r++) u += `<path d="M${x + 14} ${my + mh / 2 - 20 + r * 10}h${mw - 28}" stroke="${t.line}" stroke-width="3" stroke-linecap="round"/>`
      }
    }
    s += `<g transform="translate(0 ${y})">${u}</g>`
    y += h + 4; n++
  }
  return svg(W, y - 4, label, s, true)
}

function spoken(t, narrow) {
  const W = narrow ? 440 : 900, ear = narrow ? 26 : 34, x0 = ear + 10, gap = 6, mh = 88
  const mw = (W - 2 * x0 - gap * (SPOKEN.length - 1)) / SPOKEN.length
  let s = chassis(W, mh + 24, ear, t)
  SPOKEN.forEach(([name, slug], i) => {
    const x = x0 + i * (mw + gap)
    s += rect(x, 12, mw, mh, t.well, t.line) + mark(slug, x + mw / 2, 45, Math.min(90, mw - 24), 30, t.ink) + text(mono, name, x + mw / 2, 85, narrow ? 13 : 15, t.mute, 'middle')
  })
  return svg(W, mh + 24, `Languages I speak: ${SPOKEN.map(l => l[0]).join(', ')}`, s)
}

const button = ([name, slug], t) => svg(150, 44, name,
  rect(.5, .5, 149, 43, t.plate, t.line, 5) + icon(slug, 16, 13, 18, t.accent) + text(mono, name, 46, 27, 15, t.ink))

fs.mkdirSync(out, { recursive: true })
for (const [mode, t] of Object.entries(THEMES)) {
  const w = (n, c) => fs.writeFileSync(path.join(out, `${n}-${mode}.svg`), c)
  w('header', header(t)); w('header-mobile', header(t, true))
  w('stack', stack(t)); w('stack-mobile', stack(t, true))
  w('spoken', spoken(t)); w('spoken-mobile', spoken(t, true))
  for (const l of LINKS) w(`link-${l[0].toLowerCase()}`, button(l, t))
}

// Top languages: how many public repos use each language, forks included.
// Counting repos, not bytes, stops one huge fork from drowning out everything else.
const USER = 'snaximuscs'
const NOT_CODE = ['Makefile', 'CMake', 'Dockerfile', 'Batchfile', 'Linker Script', 'Go Template', 'HTML', 'CSS']
const api = async url => {
  const r = await fetch(url, { headers: { 'user-agent': 'readme-build' } })
  if (!r.ok) throw new Error(`GitHub API ${r.status}: ${url}`)
  return r.json()
}
const repos = (await api(`https://api.github.com/users/${USER}/repos?per_page=100`)).filter(r => r.name !== USER)
const perRepo = (await Promise.all(repos.map(r => api(r.languages_url)))).filter(l => Object.keys(l).length)
const totals = {}
for (const langs of perRepo) for (const [name, bytes] of Object.entries(langs)) {
  if (NOT_CODE.includes(name)) continue
  const l = totals[name] ??= { name, repos: 0, bytes: 0 }
  l.repos++; l.bytes += bytes
}
const top = Object.values(totals).sort((a, b) => b.repos - a.repos || b.bytes - a.bytes).slice(0, 6)

function languages(t, narrow) {
  const n = perRepo.length
  const label = `Top languages by number of repositories, out of ${n}, forks included. ` + top.map(l => `${l.name}: ${l.repos}`).join(', ')
  const W = narrow ? 440 : 900, ear = narrow ? 26 : 34, x0 = narrow ? 40 : 54, cols = narrow ? 1 : 2
  const gap = 36, cw = (W - 2 * x0 - gap * (cols - 1)) / cols, rows = Math.ceil(top.length / cols), rh = 40
  const H = 62 + rows * rh + 14
  let s = chassis(W, H, ear, t) + text(mono, `Repos per language, of ${n} incl. forks`, x0, 36, narrow ? 15 : 14, t.mute)
  top.forEach((l, i) => {
    const x = x0 + Math.floor(i / rows) * (cw + gap), y = 58 + (i % rows) * rh
    const bx = x + 108, bw = cw - 108 - 30, sw = (bw - (n - 1) * 3) / n
    s += text(mono, l.name, x, y + 19, 16, t.ink) + text(mono, String(l.repos), x + cw, y + 19, 16, t.ink, 'end')
    for (let k = 0; k < n; k++) s += rect((bx + k * (sw + 3)).toFixed(1), y + 4, sw.toFixed(1), 20, k < l.repos ? (i ? t.mute : t.accent) : t.well, k < l.repos ? '' : t.line, 2)
  })
  return svg(W, H, label, s)
}
for (const [mode, t] of Object.entries(THEMES)) {
  fs.writeFileSync(path.join(out, `languages-${mode}.svg`), languages(t))
  fs.writeFileSync(path.join(out, `languages-mobile-${mode}.svg`), languages(t, true))
}
console.log(top.map(l => `${l.name} ${l.repos}/${perRepo.length}`).join(', '))
