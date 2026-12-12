// "I lift every day / And I go Super": font weight training.
// "Super" starts as a hairline and bulks up through every weight of the font as you scroll, straining as it gets heavy,
// until it locks out at Black (900) and turns gold. Driven by scroll progress p (0 → 1) through the pinned scene.

const clamp = v => Math.min(1, Math.max(0, v))
const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
// Fire a one-off class when a threshold is crossed going forward (flash, pulse), and clear it going back.
function moment(el, cls, on, state) {
  if (on && !state.on) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls) }
  if (!on) el.classList.remove(cls)
  state.on = on
}

const WEIGHTS = ['Thin', 'ExtraLight', 'Light', 'Regular', 'Medium', 'SemiBold', 'Bold', 'ExtraBold', 'Black']

export function mountLift(root) {
  root.innerHTML = `<div class="fw">
    <div class="fw-stage">
      <div class="fw-word" aria-label="Super">Super</div>
      <div class="fw-reflect" aria-hidden="true">Super</div>
    </div>
    <div class="fw-scale" aria-hidden="true">
      <div class="fw-ticks">${WEIGHTS.map((n, i) => `<span><i></i><b>${n}</b><em>${(i + 1) * 100}</em></span>`).join('')}</div>
      <div class="fw-read"><code>font-weight: <b class="fw-num">100</b><span class="fw-done"> · Super</span></code></div>
    </div>
    <div class="flash"></div>
  </div>`
  const el = root.querySelector('.fw'), ticks = [...root.querySelectorAll('.fw-ticks span')], num = root.querySelector('.fw-num')
  const gold = {}, pulse = ticks.map(() => ({}))
  return {
    update(p) {
      const t = easeInOut(clamp((p - .08) / .62)), w = 100 + 800 * t, level = Math.min(8, Math.floor((w - 50) / 100))
      el.style.setProperty('--w', w.toFixed(0))
      el.style.setProperty('--t', t.toFixed(3))
      // Strain from Medium up, hardest just before the lockout.
      const locked = p > .74
      el.style.setProperty('--s', locked ? 0 : clamp((w - 450) / 450).toFixed(3))
      num.textContent = Math.round(w / 10) * 10
      ticks.forEach((s, i) => { s.classList.toggle('on', i <= level); s.classList.toggle('cur', i === level); moment(s, 'pump', i <= level, pulse[i]) })
      el.classList.toggle('gold', locked)
      moment(el, 'burst', locked, gold)
      return { gold: locked }
    },
  }
}
