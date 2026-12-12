// Three takes on "I lift every day / And I go Super", each the centre of the screen and driven by scroll progress p (0 → 1)
// through the pinned scene. mountLift(root, kind) builds one into root and returns { update(p) → { gold } }.

const clamp = v => Math.min(1, Math.max(0, v))
const ease = t => 1 - Math.pow(1 - t, 3)
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647
// Fire a one-off class when a threshold is crossed going forward (flash, shake), and clear it going back.
function moment(el, cls, on, state) {
  if (on && !state.on) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls) }
  if (!on) el.classList.remove(cls)
  state.on = on
}

// ---------- 1 · Manga spread: panels ink in, then the camera pushes into "SUPER!!" ----------
function focusLines(w, h, cx, cy, n, inner, seed = 3) {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, w0 = .6 + rnd() * 2.6, R = Math.max(w, h) * 1.2, r0 = inner * (.8 + rnd() * .5), px = Math.cos(a + Math.PI / 2) * w0 * 3, py = Math.sin(a + Math.PI / 2) * w0 * 3
    const x1 = cx + Math.cos(a) * R, y1 = cy + Math.sin(a) * R
    s += `<path d="M${x1 + px},${y1 + py} L${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0} L${x1 - px},${y1 - py}Z"/>`
  }
  return `<g fill="#111">${s}</g>`
}
function speedLines(w, h, n, dir, color = '#111') {
  let s = ''
  for (let i = 0; i < n; i++) {
    const y = (i + .5) * h / n + Math.sin(i * 12.9) * 6, len = w * (.3 + Math.abs(Math.sin(i * 7.3)) * .6), sw = .8 + Math.abs(Math.sin(i * 3.1)) * 2.2
    s += `<line x1="${dir > 0 ? w : 0}" y1="${y}" x2="${dir > 0 ? w - len : len}" y2="${y}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`
  }
  return s
}
function manga(root) {
  root.innerHTML = `<div class="manga-cam"><div class="manga-page">
    <div class="pn p1"><svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice">${speedLines(600, 260, 18, 1, '#cbc6ba')}
      <g transform="translate(170 135)" stroke="#111" stroke-width="5" fill="#fff"><circle r="70"/><circle r="56" stroke-width="2.4"/><path d="M0 0 L0 -38 M0 0 L28 12" stroke-linecap="round"/>
      <path d="M-54 -60 a32 32 0 0 1 44 -20 z M54 -60 a32 32 0 0 0 -44 -20 z" fill="#111"/><path d="M-44 62 l-14 22 M44 62 l14 22" stroke-linecap="round"/>
      <path d="M-98 -36 l-20 -10 M-104 0 l-24 0 M-98 36 l-20 10 M98 -36 l20 -10 M104 0 l24 0 M98 36 l20 10" stroke-linecap="round"/></g></svg>
      <div class="cap">6:00 AM</div><div class="sfx" style="--rot:-6deg;right:7%;top:30%">RRRING!!</div></div>
    <div class="pn p2"><svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMid slice">${speedLines(300, 260, 22, -1)}
      <g transform="translate(170 130)"><rect x="-150" y="-10" width="180" height="20" fill="#fff" stroke="#111" stroke-width="4"/>
      <rect x="24" y="-104" width="44" height="208" rx="8" fill="#111"/><rect x="33" y="-92" width="6" height="184" fill="#fff" opacity=".55"/><rect x="72" y="-80" width="32" height="160" rx="7" fill="#111"/>
      <rect x="76" y="-13" width="44" height="26" fill="#fff" stroke="#111" stroke-width="4"/></g></svg>
      <div class="sfx" style="--rot:-8deg;left:8%;bottom:9%">CLANK</div></div>
    <div class="pn p3"><svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMid slice">${focusLines(300, 260, 150, 132, 110, 56)}
      <path d="M150 86 C 131 118, 122 140, 126 156 C 130 174, 170 174, 174 156 C 178 140, 169 118, 150 86 Z" fill="#fff" stroke="#111" stroke-width="5"/>
      <path d="M140 148 q-2 12 7 16" stroke="#111" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>
      <div class="cap right">Rep 10.</div></div>
    <div class="pn p4 tone"><svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice">${focusLines(600, 260, 300, 140, 170, 110, 9)}</svg>
      <div class="cap">And I go…</div><div class="super-sfx">SUPER!!</div></div>
  </div></div>`
  const cam = root.querySelector('.manga-cam'), page = root.querySelector('.manga-page'), panels = [...root.querySelectorAll('.pn')], hit = {}
  return {
    update(p) {
      panels.forEach((el, i) => {
        const r = ease(clamp((p - (.04 + i * .15)) / .12))
        el.style.setProperty('--r', r.toFixed(3)); el.classList.toggle('pop', r > .98)
      })
      // After the last panel lands, the camera pushes in on it.
      const push = ease(clamp((p - .7) / .22))
      cam.style.setProperty('--push', push.toFixed(3))
      page.classList.toggle('dim', push > .02)
      moment(page, 'shake', panels[3].classList.contains('pop'), hit)
      return { gold: p > .66 }
    },
  }
}

// ---------- 3 · Scouter: you look through the lens; a gauge fills as the power level climbs ----------
function scouter(root) {
  const ticks = Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2 - Math.PI / 2, r1 = 236, r2 = i % 6 ? 228 : 220
    return `<line x1="${250 + Math.cos(a) * r1}" y1="${250 + Math.sin(a) * r1}" x2="${250 + Math.cos(a) * r2}" y2="${250 + Math.sin(a) * r2}"/>` }).join('')
  root.innerHTML = `<div class="scouter">
    <svg class="gauge" viewBox="0 0 500 500"><g class="ticks" stroke-width="2">${ticks}</g>
      <circle class="arc-bg" cx="250" cy="250" r="244" fill="none" stroke-width="6"/>
      <circle class="arc" cx="250" cy="250" r="244" fill="none" stroke-width="6" pathLength="1" transform="rotate(-90 250 250)"/></svg>
    <div class="lens"><div class="sweep"></div>
      <svg class="reticle" viewBox="0 0 200 200"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="100" cy="100" r="62" opacity=".55"/><circle cx="100" cy="100" r="34" opacity=".4"/>
        <path d="M100 18 v22 M100 160 v22 M18 100 h22 M160 100 h22"/><path d="M70 70 h-14 v14 M130 70 h14 v14 M70 130 h-14 v-14 M130 130 h14 v-14" stroke-width="2.4"/></g></svg>
      <div class="hud">
        <span class="row t">TARGET · KUNAL</span><span class="row s">STATUS · <b class="status">WARMING UP</b></span>
        <span class="lbl">POWER LEVEL</span><span class="num">5</span>
        <div class="bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="over">IT'S OVER 9000!</div>
      </div>
      <svg class="crack" viewBox="0 0 520 520"><g fill="none" stroke="rgba(255,255,255,.92)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path pathLength="1" d="M318 196 L352 154 L388 142 L430 96 L520 70"/><path pathLength="1" d="M318 196 L372 208 L430 250 L520 262"/><path pathLength="1" d="M318 196 L300 250 L312 300 L282 380 L292 520"/>
        <path pathLength="1" d="M318 196 L262 180 L220 198 L140 176 L0 196"/><path pathLength="1" d="M318 196 L290 136 L300 84 L272 0"/><path pathLength="1" d="M352 154 L366 118"/><path pathLength="1" d="M372 208 L388 246"/><path pathLength="1" d="M262 180 L252 146"/></g></svg>
      <div class="flash"></div>
    </div>
    <div class="ear"><i></i></div>
  </div>`
  const sc = root.querySelector('.scouter'), num = root.querySelector('.num'), status = root.querySelector('.status'), bars = [...root.querySelectorAll('.bars i')], hit = {}
  return {
    update(p) {
      sc.style.setProperty('--in', ease(clamp(p / .12)).toFixed(3))
      const t = clamp((p - .1) / .68), over = p > .8
      const power = over ? 9001 : Math.round(Math.pow(10, .7 + 3.25 * t))
      num.textContent = over ? '9,001+' : power.toLocaleString('en-US')
      status.textContent = over ? 'SUPER' : t < .2 ? 'WARMING UP' : t < .55 ? 'LIFTING' : 'POWERING UP'
      sc.style.setProperty('--g', (over ? 1 : Math.log10(power) / Math.log10(9001)).toFixed(3))
      sc.classList.toggle('hot', power > 6000); sc.classList.toggle('over', over)
      moment(sc, 'burst', over, hit)
      bars.forEach((b, i) => b.style.height = `${6 + (Math.sin(i * 1.7 + p * 40) * .5 + .5) * 34 * (.25 + t)}px`)
      return { gold: over }
    },
  }
}

// ---------- 5 · The word transforms: hair sweeps up from the letters, sparks rise, a flash, then gold ----------
function typeSuper(root) {
  const sparks = Array.from({ length: 28 }, (_, i) => `<i style="--x:${(Math.sin(i * 12.9898) * .5 + .5) * 100}%;--d:${(i * .37) % 2.4}s;--s:${.6 + ((i * 7) % 5) / 5}"></i>`).join('')
  root.innerHTML = `<div class="tsuper"><div class="aura"></div><div class="sparks">${sparks}</div><svg class="hair" aria-hidden="true"></svg>
    <svg class="bolts" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#fff6c8" stroke-width=".5" stroke-linejoin="round">
      <path d="M14 40 L19 47 L16 50 L22 58"/><path d="M86 36 L81 44 L85 47 L78 56"/><path d="M30 78 L35 72 L33 69 L39 64"/><path d="M70 80 L64 74 L67 71 L61 66"/></g></svg>
    <div class="word" aria-label="Super"><span>S</span><span>u</span><span>p</span><span>e</span><span>r</span></div><div class="flash"></div></div>`
  const box = root.querySelector('.tsuper'), svg = root.querySelector('.hair'), word = root.querySelector('.word'), hit = {}
  let spikes = []
  function build() {
    const fr = box.getBoundingClientRect(), fs = parseFloat(getComputedStyle(word).fontSize)
    const tops = [...word.children].map(s => { const b = s.getBoundingClientRect(); return [b.left - fr.left + fs * .03, b.right - fr.left - fs * .03, b.top - fr.top + (s.textContent === 'S' ? .17 : .36) * fs] })
    const minX = tops[0][0], maxX = tops.at(-1)[1], mid = (minX + maxX) / 2, span = (maxX - minX) / 2, rnd = seeded(11)
    svg.setAttribute('viewBox', `0 0 ${fr.width} ${fr.height}`)
    const layer = (n, hmul, c1, c2, id, d0) => {
      let s = `<defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`
      for (let i = 0; i < n; i++) {
        const t = tops[Math.min(tops.length - 1, Math.floor(rnd() * tops.length))], x = t[0] + rnd() * (t[1] - t[0]), b = t[2] + fs * .06
        const k = (x - mid) / span, h = fs * (.38 + rnd() * .55) * hmul * (1 - Math.abs(k) * .2), w = fs * (.14 + rnd() * .1)
        const lean = k * h * .75 + (rnd() - .5) * fs * .08, tx = x + lean, ty = b - h
        s += `<path data-d="${(d0 + rnd() * .25).toFixed(3)}" d="M${x - w / 2},${b} C${x - w / 2 + lean * .25},${b - h * .45} ${tx - lean * .2},${ty + h * .3} ${tx},${ty} C${tx - lean * .05 + w * .12},${ty + h * .38} ${x + w / 2 + lean * .3},${b - h * .4} ${x + w / 2},${b} Z" fill="url(#${id})"/>`
      }
      return s
    }
    svg.innerHTML = layer(16, 1.15, '#ff8a00', '#ffcf33', 'hb', 0) + layer(20, .9, '#ffd23f', '#fffbe6', 'hf', .1)
    spikes = [...svg.querySelectorAll('path')].map(el => [el, +el.dataset.d])
  }
  let lastP = 0
  const ready = (document.fonts?.ready || Promise.resolve()).then(() => { build(); api.update(lastP) })
  addEventListener('resize', () => ready.then(() => { build(); api.update(lastP) }))
  const api = {
    update(p) {
      lastP = p
      const grow = clamp((p - .08) / .6), gold = p > .7
      for (const [el, d] of spikes) { const g = ease(clamp((grow - d) / (1 - d) * 1.15)); el.style.transform = `scale(${(.55 + .45 * g).toFixed(3)}, ${g.toFixed(3)})` }
      box.style.setProperty('--glow', grow.toFixed(3))
      box.classList.toggle('gold', gold)
      moment(box, 'burst', gold, hit)
      return { gold }
    },
  }
  return api
}

const BUILD = { manga, scouter, type: typeSuper }
export const KINDS = { manga: 'Manga', scouter: 'Scouter', type: 'Super type' }
export function mountLift(root, kind) {
  if (!BUILD[kind]) kind = 'manga'
  root.innerHTML = ''; root.closest('.scene').dataset.kind = kind
  return BUILD[kind](root)
}
