// Three takes on "I lift every day / And I go Super", each driven by scroll progress p (0 → 1) through the pinned scene.
// mountLift(root, kind) builds one into root and returns { update(p) → { gold } }.

const clamp = v => Math.min(1, Math.max(0, v))
const ease = t => 1 - Math.pow(1 - t, 3)
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647

// ---------- 1 · Manga page: panels ink in one by one; the last one lands "SUPER!!" ----------
function focusLines(w, h, cx, cy, n, inner, seed = 3) {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, w0 = .6 + rnd() * 2.6, R = Math.max(w, h), r0 = inner * (.8 + rnd() * .5), px = Math.cos(a + Math.PI / 2) * w0 * 3, py = Math.sin(a + Math.PI / 2) * w0 * 3
    const x1 = cx + Math.cos(a) * R, y1 = cy + Math.sin(a) * R
    s += `<path d="M${x1 + px},${y1 + py} L${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0} L${x1 - px},${y1 - py}Z"/>`
  }
  return `<g fill="#111">${s}</g>`
}
function speedLines(w, h, n, dir, color = '#111') {
  let s = ''
  for (let i = 0; i < n; i++) {
    const y = (i + .5) * h / n + Math.sin(i * 12.9) * 6, len = w * (.3 + Math.abs(Math.sin(i * 7.3)) * .6), sw = .8 + Math.abs(Math.sin(i * 3.1)) * 2
    s += `<line x1="${dir > 0 ? w : 0}" y1="${y}" x2="${dir > 0 ? w - len : len}" y2="${y}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`
  }
  return s
}
function manga(root) {
  root.innerHTML = `<div class="manga-page">
    <div class="pn wide"><svg viewBox="0 0 528 180" preserveAspectRatio="xMidYMid slice">${speedLines(528, 180, 14, 1, '#cbc6ba')}
      <g transform="translate(120 92)" stroke="#111" stroke-width="4" fill="#fff"><circle r="58"/><circle r="46" stroke-width="2"/><path d="M0 0 L0 -32 M0 0 L22 10" stroke-linecap="round"/>
      <path d="M-44 -50 a26 26 0 0 1 36 -16 z M44 -50 a26 26 0 0 0 -36 -16 z" fill="#111"/><path d="M-36 52 l-12 18 M36 52 l12 18" stroke-linecap="round"/>
      <path d="M-80 -30 l-16 -8 M-84 0 l-20 0 M-80 30 l-16 8 M80 -30 l16 -8 M84 0 l20 0 M80 30 l16 8" stroke-linecap="round"/></g></svg>
      <div class="cap">6:00 AM</div><div class="sfx" style="--rot:-5deg;right:6%;top:26%">RRRING!!</div></div>
    <div class="pn"><svg viewBox="0 0 258 270" preserveAspectRatio="xMidYMid slice">${speedLines(258, 270, 22, -1)}
      <g transform="translate(150 135)"><rect x="-120" y="-9" width="150" height="18" fill="#fff" stroke="#111" stroke-width="3.5"/>
      <rect x="22" y="-96" width="40" height="192" rx="7" fill="#111"/><rect x="30" y="-86" width="5" height="172" fill="#fff" opacity=".55"/><rect x="66" y="-74" width="30" height="148" rx="6" fill="#111"/>
      <rect x="70" y="-12" width="40" height="24" fill="#fff" stroke="#111" stroke-width="3.5"/></g></svg>
      <div class="sfx" style="--rot:-8deg;left:7%;bottom:8%;font-size:clamp(30px,3.4vw,52px)">CLANK</div></div>
    <div class="pn"><svg viewBox="0 0 258 270" preserveAspectRatio="xMidYMid slice">${focusLines(258, 270, 129, 140, 90, 52)}
      <path d="M129 98 C 112 126, 104 146, 108 160 C 112 176, 146 176, 150 160 C 154 146, 146 126, 129 98 Z" fill="#fff" stroke="#111" stroke-width="4"/>
      <path d="M120 150 q-2 10 6 14" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/></svg>
      <div class="cap right">Rep 10.</div></div>
    <div class="pn wide tone"><svg viewBox="0 0 528 300" preserveAspectRatio="xMidYMid slice">${focusLines(528, 300, 264, 170, 140, 120, 9)}</svg>
      <div class="cap">And I go…</div><div class="super-sfx">SUPER!!</div></div>
  </div>`
  const panels = [...root.querySelectorAll('.pn')]
  return {
    update(p) {
      // Panel i inks in across its own slice of the scroll.
      panels.forEach((el, i) => {
        const r = ease(clamp((p - (.06 + i * .17)) / .13))
        el.style.setProperty('--r', r.toFixed(3)); el.classList.toggle('pop', r > .98)
      })
      return { gold: p > .7 }
    },
  }
}

// ---------- 3 · Scouter: a lens beside the words reads your power level as you scroll ----------
function scouter(root) {
  root.innerHTML = `<div class="scouter">
    <div class="lens"><div class="sweep"></div>
      <svg class="reticle" viewBox="0 0 200 200"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="100" cy="100" r="62" opacity=".55"/><circle cx="100" cy="100" r="34" opacity=".4"/>
        <path d="M100 18 v22 M100 160 v22 M18 100 h22 M160 100 h22"/><path d="M70 70 h-14 v14 M130 70 h14 v14 M70 130 h-14 v-14 M130 130 h14 v-14" stroke-width="2.4"/></g></svg>
      <div class="hud">
        <span class="row t">TARGET · KUNAL</span><span class="row s">STATUS · <b class="status">WARMING UP</b></span>
        <span class="lbl">POWER LEVEL</span><span class="num">5</span>
        <div class="bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="over">IT'S OVER 9000!</div>
      </div>
      <svg class="crack" viewBox="0 0 520 520"><g fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" pathLength="1">
        <path pathLength="1" d="M318 196 L352 154 L388 142 L430 96 L520 70"/><path pathLength="1" d="M318 196 L372 208 L430 250 L520 262"/><path pathLength="1" d="M318 196 L300 250 L312 300 L282 380 L292 520"/>
        <path pathLength="1" d="M318 196 L262 180 L220 198 L140 176 L0 196"/><path pathLength="1" d="M318 196 L290 136 L300 84 L272 0"/><path pathLength="1" d="M352 154 L366 118"/><path pathLength="1" d="M372 208 L388 246"/><path pathLength="1" d="M262 180 L252 146"/></g></svg>
    </div>
    <div class="ear"><i></i></div>
  </div>`
  const sc = root.querySelector('.scouter'), num = root.querySelector('.num'), status = root.querySelector('.status'), bars = [...root.querySelectorAll('.bars i')]
  return {
    update(p) {
      const enter = ease(clamp(p / .14))
      sc.style.setProperty('--in', enter.toFixed(3))
      const t = clamp((p - .12) / .66), over = p > .8
      const power = over ? 9001 : Math.round(Math.pow(10, .7 + 3.25 * t))
      num.textContent = over ? '9,001+' : power.toLocaleString('en-US')
      status.textContent = over ? 'SUPER' : t < .2 ? 'WARMING UP' : t < .55 ? 'LIFTING' : 'POWERING UP'
      sc.classList.toggle('hot', power > 7000); sc.classList.toggle('over', over)
      bars.forEach((b, i) => b.style.height = `${8 + (Math.sin(i * 1.7 + p * 40) * .5 + .5) * 30 * (.3 + t)}px`)
      return { gold: over }
    },
  }
}

// ---------- 5 · The word transforms: spikes grow from the letters and it turns gold ----------
function typeSuper(root) {
  root.innerHTML = `<div class="tsuper"><div class="aura"></div><svg class="hair" aria-hidden="true"></svg>
    <div class="word" aria-label="Super"><span>S</span><span>u</span><span>p</span><span>e</span><span>r</span></div></div>`
  const box = root.querySelector('.tsuper'), svg = root.querySelector('.hair'), word = root.querySelector('.word')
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
        const k = (x - mid) / span, h = fs * (.35 + rnd() * .55) * hmul * (1 - Math.abs(k) * .25), w = fs * (.13 + rnd() * .1)
        const lean = k * h * .7 + (rnd() - .5) * fs * .08, tx = x + lean, ty = b - h
        // Both edges sweep the same way, like hair blown upward and out.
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
      const grow = clamp((p - .1) / .6)
      for (const [el, d] of spikes) { const g = ease(clamp((grow - d) / (1 - d) * 1.15)); el.style.transform = `scale(${(.55 + .45 * g).toFixed(3)}, ${g.toFixed(3)})` }
      box.style.setProperty('--glow', grow.toFixed(3))
      box.classList.toggle('gold', p > .7)
      return { gold: p > .7 }
    },
  }
  return api
}

const BUILD = { manga, scouter, type: typeSuper }
export const KINDS = { manga: 'Manga page', scouter: 'Scouter', type: 'Super type' }
export function mountLift(root, kind) {
  if (!BUILD[kind]) kind = 'manga'
  root.innerHTML = ''; root.closest('.scene').dataset.kind = kind
  return BUILD[kind](root)
}
