// "I lift every day, and I go Super": font weight training.
// The sentence itself does the lifting: it starts as a hairline and bulks up to the heaviest weight as you scroll,
// straining near the top, until it locks out, "Super" turns gold, a golden aura breathes behind it and electricity
// crackles around it (SSJ2).
// Driven by scroll progress p (0 → 1).

const clamp = v => Math.min(1, Math.max(0, v))
const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

export function mountLift(root) {
  const scene = root.closest('.scene'), frame = root.parentElement, word = scene.querySelector('.lift-line .super')
  root.innerHTML = '<div class="flash"></div>'
  // Behind the text: a breathing golden glow with motes of light drifting up. In front: short white-blue zaps (SSJ2).
  const aura = document.createElement('div'); aura.className = 'breath'; aura.setAttribute('aria-hidden', 'true')
  aura.innerHTML = '<i class="g g3"></i><i class="g g1"></i><i class="g g2"></i>' +
    Array.from({ length: 14 }, (_, i) => `<b style="left:${((Math.sin(i * 12.9898) * .5 + .5) * 60 + 20).toFixed(1)}%;--d:${(2.4 + (i % 5) * .5).toFixed(1)}s;--l:${(-i * .37).toFixed(2)}s"></b>`).join('')
  frame.appendChild(aura)
  const fx = document.createElement('div'); fx.className = 'zaps'; fx.setAttribute('aria-hidden', 'true')
  fx.innerHTML = '<svg></svg>'; frame.appendChild(fx)
  const svg = fx.querySelector('svg')
  function place() {
    const fr = frame.getBoundingClientRect(), r = word.getBoundingClientRect()
    const cx = r.left - fr.left + r.width / 2, cy = r.top - fr.top + r.height / 2
    const box = { left: `${cx - r.width}px`, top: `${cy - r.height * 1.6}px`, width: `${r.width * 2}px`, height: `${r.height * 3.2}px` }
    Object.assign(fx.style, box); Object.assign(aura.style, box); aura.style.setProperty('--h', `${r.height}px`)
  }
  let zapping = false, timer = 0, clear = 0, visible = false
  function zap() {
    if (!zapping || !visible || document.hidden) { timer = 0; return }
    const w = fx.clientWidth, h = fx.clientHeight, cx = w / 2, cy = h / 2, rx = w * .3, ry = h * .2, unit = h / 3.2
    let out = ''
    for (let k = 0, n = 2 + Math.floor(Math.random() * 2); k < n; k++) {
      const a = Math.random() * Math.PI * 2, x0 = cx + Math.cos(a) * rx * (.85 + Math.random() * .3), y0 = cy + Math.sin(a) * ry * (.9 + Math.random() * .4)
      const len = unit * (.7 + Math.random() * .9), dir = a + (Math.random() - .5) * 1.2, jit = unit * .18
      const pts = [[x0, y0]]
      for (let s = 1; s <= 6; s++) { const t = s / 6; pts.push([x0 + Math.cos(dir) * len * t + (Math.random() - .5) * jit, y0 + Math.sin(dir) * len * t + (Math.random() - .5) * jit]) }
      out += `<polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}"/>`
    }
    svg.innerHTML = out
    clearTimeout(clear); clear = setTimeout(() => svg.innerHTML = '', 70 + Math.random() * 60)
    timer = setTimeout(zap, 140 + Math.random() * 420)
  }
  const kick = () => { if (zapping && visible && !document.hidden && !timer) zap() }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick() }).observe(frame)
  document.addEventListener('visibilitychange', kick)
  addEventListener('resize', () => zapping && place())

  let wasGold = false
  return {
    update(p) {
      const t = easeInOut(clamp((p - .06) / .64)), w = 100 + 800 * t, locked = p > .74
      scene.style.setProperty('--w', w.toFixed(0))
      scene.style.setProperty('--t', t.toFixed(3))
      scene.style.setProperty('--s', locked ? 0 : clamp((w - 500) / 400).toFixed(3))   // strain from Medium up
      if (locked && !wasGold) {
        root.classList.remove('burst'); void root.offsetWidth; root.classList.add('burst')
        place(); setTimeout(place, 650)   // again once the lift has settled
      }
      if (!locked) root.classList.remove('burst')
      wasGold = locked
      zapping = locked; fx.classList.toggle('on', locked); aura.classList.toggle('on', locked)
      if (!locked) { svg.innerHTML = ''; clearTimeout(timer); timer = 0 } else kick()
      return { gold: locked }
    },
  }
}
