// Two takes on "I lift every day / And I go Super", each the centre of the screen and driven by scroll progress p (0 → 1)
// through the pinned scene. mountLift(root, kind, prev) builds one into root and returns { update(p) → { gold } }.
// References are carried by props, not characters: Rock Lee's leg weights, and One Punch Man's daily routine.

const clamp = v => Math.min(1, Math.max(0, v))
const ease = t => 1 - Math.pow(1 - t, 3)
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647
// Fire a one-off class when a threshold is crossed going forward (flash, shake), and clear it going back.
function moment(el, cls, on, state) {
  if (on && !state.on) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls) }
  if (!on) el.classList.remove(cls)
  state.on = on
}
function focusLines(w, h, cx, cy, n, inner, seed = 3, fill = '#fff') {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, w0 = .6 + rnd() * 2.6, R = Math.max(w, h) * 1.2, r0 = inner * (.8 + rnd() * .5), px = Math.cos(a + Math.PI / 2) * w0 * 3, py = Math.sin(a + Math.PI / 2) * w0 * 3
    const x1 = cx + Math.cos(a) * R, y1 = cy + Math.sin(a) * R
    s += `<path d="M${x1 + px},${y1 + py} L${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0} L${x1 - px},${y1 - py}Z"/>`
  }
  return `<g fill="${fill}">${s}</g>`
}

// ---------- 1 · Leg weights: strapped on every day; they drop, the floor cracks, and you're off at full speed ----------
function weightSVG(id) {
  const pouches = Array.from({ length: 5 }, (_, i) => {
    const x = 34 + i * 46
    return `<rect x="${x}" y="22" width="40" height="76" rx="7" fill="url(#pouch${id})"/>
      <rect x="${x + 4}" y="26" width="32" height="68" rx="5" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="1.4" stroke-dasharray="3 3"/>`
  }).join('')
  return `<svg viewBox="0 0 320 120" class="wsvg">
    <defs>
      <linearGradient id="band${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6c6a45"/><stop offset=".5" stop-color="#4b4a30"/><stop offset="1" stop-color="#2c2b1b"/></linearGradient>
      <linearGradient id="pouch${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d7b52"/><stop offset=".55" stop-color="#5a5838"/><stop offset="1" stop-color="#3a3924"/></linearGradient>
      <linearGradient id="metal${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f1ea"/><stop offset=".5" stop-color="#9a9a92"/><stop offset="1" stop-color="#d8d8d0"/></linearGradient>
    </defs>
    <rect x="8" y="12" width="270" height="96" rx="16" fill="url(#band${id})"/>
    ${pouches}
    <g class="strap"><rect x="262" y="40" width="52" height="40" rx="6" fill="#2c2b1b"/><rect x="274" y="34" width="22" height="52" rx="4" fill="none" stroke="url(#metal${id})" stroke-width="5"/></g>
    <text x="139" y="67" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="13" letter-spacing="2" fill="rgba(255,255,255,.55)">50 KG</text>
  </svg>`
}
function weights(root) {
  const speed = Array.from({ length: 26 }, (_, i) => `<i style="--y:${(i * 37) % 100}%;--w:${30 + (i * 53) % 60}%;--d:${(i * .13) % .9}s"></i>`).join('')
  root.innerHTML = `<div class="lee">
    <div class="floor"></div>
    <svg class="cracks" viewBox="0 0 1000 200" preserveAspectRatio="none"><g fill="none" stroke="rgba(0,0,0,.85)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <path pathLength="1" d="M380 20 L340 60 L300 70 L250 120 L180 140"/><path pathLength="1" d="M380 20 L420 80 L410 130 L440 200"/><path pathLength="1" d="M380 20 L320 30 L260 22 L200 36"/>
      <path pathLength="1" d="M620 20 L660 60 L700 66 L760 118 L830 138"/><path pathLength="1" d="M620 20 L590 84 L604 140 L570 200"/><path pathLength="1" d="M620 20 L690 28 L750 18 L810 34"/>
      <path pathLength="1" d="M420 80 L470 96 L520 90 L580 96 L590 84"/></g></svg>
    <div class="dust l"></div><div class="dust r"></div>
    <div class="weight w1">${weightSVG(1)}</div><div class="weight w2">${weightSVG(2)}</div>
    <div class="caption">WEIGHTS ON · DAY 365</div>
    <div class="sfx">THOOM!!</div>
    <div class="speed">${speed}</div>
    <div class="go">Super</div>
    <div class="flash"></div>
  </div>`
  const el = root.querySelector('.lee'), cap = root.querySelector('.caption'), hit = {}, go = {}
  return {
    update(p) {
      const unstrap = ease(clamp((p - .18) / .2)), fall = clamp((p - .38) / .12), landed = p >= .5
      el.style.setProperty('--un', unstrap.toFixed(3))
      el.style.setProperty('--fall', (fall * fall).toFixed(3))          // gravity: slow, then fast
      el.style.setProperty('--run', ease(clamp((p - .58) / .22)).toFixed(3))
      el.classList.toggle('landed', landed)
      el.classList.toggle('fast', p > .58)
      cap.textContent = p < .18 ? 'WEIGHTS ON · DAY 365' : p < .38 ? 'UNSTRAPPING…' : !landed ? '…' : p < .58 ? 'WEIGHTS OFF' : 'FULL SPEED'
      moment(el, 'impact', landed, hit)
      const isGold = p > .78
      moment(el, 'burst', isGold, go)
      return { gold: isGold }
    },
  }
}

// ---------- 2 · The routine: 100 push-ups, 100 sit-ups, 100 squats, 10 km. Every single day. Then one punch. ----------
function routine(root) {
  const ITEMS = [['PUSH-UPS', 100, 0], ['SIT-UPS', 100, 0], ['SQUATS', 100, 0], ['KM RUN', 10, 1]]
  root.innerHTML = `<div class="routine">
    <div class="board">${ITEMS.map(([l]) => `<div class="cell"><b>0</b><span>${l}</span><i><em></em></i></div>`).join('')}</div>
    <div class="stamp">EVERY SINGLE DAY</div>
    <div class="punch"><svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">${focusLines(1200, 700, 600, 350, 160, 230, 7)}</svg><div class="hit">SUPER</div></div>
    <div class="flash"></div>
  </div>`
  const el = root.querySelector('.routine'), cells = [...root.querySelectorAll('.cell')], hit = {}
  return {
    update(p) {
      cells.forEach((c, i) => {
        const t = clamp((p - (.04 + i * .13)) / .12), [, max, dec] = ITEMS[i]
        c.querySelector('b').textContent = dec ? (t * max).toFixed(1) : String(Math.round(t * max))
        c.style.setProperty('--t', t.toFixed(3)); c.classList.toggle('done', t >= 1)
      })
      el.classList.toggle('every', p > .58)
      const punched = p > .72
      el.classList.toggle('punched', punched)
      moment(el, 'burst', punched, hit)
      return { gold: punched }
    },
  }
}

const BUILD = { weights, routine }
export const KINDS = { weights: 'Leg weights', routine: 'Daily routine' }
export function mountLift(root, kind, prev) {
  prev?.destroy?.()
  if (!BUILD[kind]) kind = 'weights'
  root.innerHTML = ''; root.closest('.scene').dataset.kind = kind
  return BUILD[kind](root)
}
