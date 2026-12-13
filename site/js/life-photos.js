// Keep a still, immediately visible first frame in the HTML.
export function cyclePhotos(word) {
  const original = [...word.children].map(letter => letter.style.cssText)
  const sets = [
    null, // initial photos
    [['stack/books-wall.jpg', 47], ['naruto_09.png'], ['stack/e33-hero.jpg', 61], ['stack/gofood.jpg', 52]],
    [['goku-power-up-poster.jpg', 66], ['naruto_16.png'], ['stack/elden.jpg', 62, 132], ['stack/cult.jpg', 43, 110]],
  ]
  const still = matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
  let visible = false, index = 0, timer, incoming

  function schedule() {
    clearTimeout(timer)
    incoming?.remove()
    incoming = null
    if (still.matches) {
      index = 0
      original.forEach((style, i) => { word.children[i].style.cssText = style })
    } else if (visible && !document.hidden && sets.length > 1) {
      timer = setTimeout(advance, 3800)
    }
  }

  async function advance() {
    const next = (index + 1) % sets.length
    const layer = word.cloneNode(true)
    incoming = layer
    layer.classList.add('incoming')
    // Decode all four photos before starting the first slice. If one fails,
    // skip that set for this visit and leave the current letters intact.
    try {
      await Promise.all([...layer.children].map((letter, i) => {
        if (!next) {
          letter.style.cssText = original[i]
          return
        }
        const [file, x = 50, zoom] = sets[next][i]
        const image = new Image()
        image.src = './site/img/' + file
        letter.style.setProperty('--img', `url("${image.src}")`)
        letter.style.setProperty('--x', x + '%')
        letter.style.backgroundSize = zoom ? 'auto ' + zoom + '%' : 'cover'
        letter.style.backgroundPositionY = zoom ? 'bottom' : 'center'
        return image.decode()
      }))
    } catch {
      if (incoming !== layer) return
      sets.splice(next, 1)
      schedule()
      return
    }
    if (incoming !== layer) return
    word.after(layer)
    await Promise.allSettled(layer.getAnimations({ subtree: true }).map(a => a.finished))
    if (incoming !== layer) return
    index = next
    word.replaceChildren(...layer.children)
    schedule()
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  }).observe(word)
  document.addEventListener('visibilitychange', schedule)
  still.addEventListener('change', schedule)
}
