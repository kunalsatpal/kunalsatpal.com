// Each chapter has a matching SVG silhouette and a distance field for WebGPU.
// The silhouette remains visible if the shader is unavailable or still loading.
export function mountLife(object) {
  const shapes = ['dumbbell', 'book', 'controller', 'shuriken', 'people']
  const materials = ['Chrome', 'LiquidMetal', 'Holographic', 'Obsidian', 'ThinFilm']
  const layers = shapes.map(name => {
    const layer = document.createElement('span')
    layer.style.setProperty('--shape', 'url("./site/img/life/' + name + '.svg")')
    object.append(layer)
    return layer
  })
  let active = 0, visible = false, timer, swap
  function sync() {
    clearTimeout(timer)
    const running = visible && !document.hidden
    layers.forEach((layer, i) => {
      layer.style.visibility = active === i ? 'visible' : 'hidden'
      const shader = layer.shader
      if (running && active === i) shader?.resume()
      else shader?.pause()
    })
    if (running) timer = setTimeout(cycle, 3500)
    else {
      clearTimeout(swap)
      object.classList.remove('glitch')
    }
  }
  function cycle() {
    object.classList.add('glitch')
    swap = setTimeout(() => {
      active = (active + 1) % layers.length
      sync()
    }, 175)
  }
  object.addEventListener('animationend', () => object.classList.remove('glitch'))
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(object)
  document.addEventListener('visibilitychange', sync)
  sync()

  async function enhance() {
    if (!navigator.gpu) return
    const { createShader, isWebGPUSupported } = await import('../../vendor/shaders.bundle.js')
    if (!isWebGPUSupported()) return
    for (const [i, name] of shapes.entries()) {
      const canvas = document.createElement('canvas')
      const layer = layers[i]
      layer.append(canvas)
      try {
        const props = { shapeSdfUrl: './site/img/life/' + name + '.sdf.bin', scale: 1.24 }
        if (i === 0) Object.assign(props, { tint: '#ece6ff', warmColor: '#c39bff', coolColor: '#3f63ff',
          bevelWidth: .05, bevelShape: .72, curvature: .7, waviness: .03, environment: 1.25,
          envRotation: 30, softness: .2, spectral: 1, dispersion: .45, shadows: .78, speed: .25, edgeSoftness: .015 })
        layer.shader = await createShader(canvas, { components: [{ type: materials[i], id: 'life', props }] })
        if (!visible || document.hidden || active !== i) layer.shader.pause()
        layer.classList.add('ready')
      } catch (error) {
        canvas.remove()
        console.warn('Using SVG for ' + name, error)
      }
    }
  }
  enhance().catch(error => console.warn('Using SVG chapter icons', error))
}
