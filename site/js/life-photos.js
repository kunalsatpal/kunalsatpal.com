// A few short, irregular cuts through the entire word. Each pair gives the
// top and bottom of a horizontal strip as percentages of the SVG viewBox.
function strips(...bands) {
  const points = bands.map(([a, b]) => `0 ${a}%,100% ${a}%,100% ${b}%,0 ${b}%`)
  return `polygon(${points.join(',')})`
}

const reveal = [
  strips([68, 71]),
  strips([16, 23], [65, 77]),
  strips([17, 19], [40, 43], [74, 78]),
  strips([0, 24], [32, 63], [67, 88]),
  strips([0, 48], [52, 78], [80, 100]),
  strips([0, 22], [27, 100]),
  strips([0, 100]),
]
const tears = [
  [11, [65, 70]],
  [-24, [14, 20], [71, 73]],
  [8, [39, 42], [75, 84]],
  [30, [23, 31], [63, 66]],
  [-16, [47, 52], [77, 79]],
  [6, [22, 26]],
  [0, [0, 0]],
]

export function cyclePhotos(word) {
  const stage = word.querySelector('.exposure')
  const current = stage.firstElementChild
  const tear = word.querySelector('.tear')
  const scenes = [...word.querySelectorAll('defs > image')]
  const still = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
  let index = 0, visible = false, timer, transition

  function schedule() {
    clearTimeout(timer)
    transition = null
    tear.getAnimations().forEach(a => a.cancel())
    tear.classList.remove('active')
    stage.replaceChildren(current)
    if (still.matches) {
      index = 0
      current.setAttribute('href', '#' + scenes[0].id)
    } else if (visible && !document.hidden && scenes.length > 1) {
      timer = setTimeout(advance, 3800)
    }
  }

  async function advance() {
    const next = (index + 1) % scenes.length
    const scene = scenes[next]
    const incoming = current.cloneNode()
    transition = incoming
    // Keep the last good frame if a photo is missing or the user scrolls away.
    try {
      const image = new Image()
      image.src = scene.getAttribute('href')
      await image.decode()
    } catch {
      if (transition !== incoming) return
      scenes.splice(next, 1)
      if (next < index) index--
      schedule()
      return
    }
    if (transition !== incoming) return

    incoming.setAttribute('href', '#' + scene.id)
    stage.append(incoming)
    tear.querySelector('.slice').setAttribute('href', '#' + scene.id)
    tear.classList.add('active')
    const cut = { duration: 360, easing: 'steps(6, end)', fill: 'both' }
    const animations = [
      incoming.animate(reveal.map(clipPath => ({ clipPath })), cut),
      tear.animate(tears.map(([x, ...bands]) => ({
        clipPath: strips(...bands), transform: `translateX(${x}px)`,
      })), cut),
    ]
    await Promise.allSettled(animations.map(a => a.finished))
    if (transition !== incoming) return
    index = next
    current.setAttribute('href', '#' + scene.id)
    schedule()
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  }).observe(word)
  document.addEventListener('visibilitychange', schedule)
  still.addEventListener('change', schedule)
}
