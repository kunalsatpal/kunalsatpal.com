// "I lift every day, and I go Super": font weight training.
// The sentence itself does the lifting: it starts as a hairline and bulks up to the heaviest weight as you scroll,
// straining near the top, until it locks out and "Super" turns gold. Driven by scroll progress p (0 → 1).

const clamp = v => Math.min(1, Math.max(0, v))
const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

export function mountLift(root) {
  const scene = root.closest('.scene')
  root.innerHTML = '<div class="flash"></div>'
  let wasGold = false
  return {
    update(p) {
      const t = easeInOut(clamp((p - .06) / .64)), w = 100 + 800 * t, locked = p > .74
      scene.style.setProperty('--w', w.toFixed(0))
      scene.style.setProperty('--t', t.toFixed(3))
      scene.style.setProperty('--s', locked ? 0 : clamp((w - 500) / 400).toFixed(3))   // strain from Medium up
      if (locked && !wasGold) { root.classList.remove('burst'); void root.offsetWidth; root.classList.add('burst') }
      if (!locked) root.classList.remove('burst')
      wasGold = locked
      return { gold: locked }
    },
  }
}
