// "I lift every day, and I go Super": font weight training.
// The sentence itself does the lifting: it starts as a hairline and bulks up to the heaviest weight as you scroll,
// straining near the top, until it locks out, "Super" turns gold and a Super Saiyan aura flares up around it.
// Driven by scroll progress p (0 → 1).

const clamp = v => Math.min(1, Math.max(0, v))
const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

// The aura: "Super" is drawn into a mask, and flames are sampled upward from it with noise, so they rise off the letters.
const AURA_FRAG = `
precision mediump float;
uniform sampler2D uMask; uniform vec2 uRes; uniform float uTime, uCharge;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.07; a *= .5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float t = uTime, reach = .3 * uCharge;
  float acc = 0.;
  for (int i = 0; i < 18; i++){
    float k = float(i) / 17.;
    float sway = (noise(vec2(uv.x*14., uv.y*6. - t*3.4 + k*3.)) - .5) * .07 * k;
    acc += texture2D(uMask, uv - vec2(sway, k*reach)).a * (1. - k*.7);
  }
  acc /= 7.;
  float tongues = fbm(vec2(uv.x*12., uv.y*5. - t*2.8));
  float flame = smoothstep(.12, .95, acc * (.45 + tongues*1.1));
  float halo = 0.;
  for (int j = 0; j < 8; j++){ float a = float(j)*.785; halo += texture2D(uMask, uv + vec2(cos(a), sin(a))*vec2(.022, .055)).a; }
  halo /= 8.;
  // Sparks drifting up through the aura.
  vec2 g = uv*vec2(46., 18.) + vec2(0., -t*2.2); vec2 id = floor(g), f = fract(g) - .5;
  float h = hash(id), sp = 0.;
  if (h > .8) { vec2 o = vec2(hash(id+3.)-.5, hash(id+7.)-.5)*.6; sp = smoothstep(.12, 0., length(f - o)) * (.5 + .5*sin(t*7. + h*50.)); }
  sp *= smoothstep(.0, .25, acc + halo*.6);
  float I = clamp((flame*1.5 + halo*.75) * uCharge, 0., 1.);
  vec3 col = mix(vec3(1., .42, .04), vec3(1., .8, .22), smoothstep(.15, .55, I));
  col = mix(col, vec3(1., .98, .86), smoothstep(.62, 1., I));
  float a = clamp(I + sp*uCharge, 0., 1.);
  gl_FragColor = vec4(col*I + vec3(1., .92, .65)*sp*uCharge, a);
}`

function auraGL(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }')); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, AURA_FRAG)); gl.linkProgram(prog); gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = Object.fromEntries(['uRes', 'uTime', 'uCharge', 'uMask'].map(n => [n, gl.getUniformLocation(prog, n)]))
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex)
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.uniform1i(U.uMask, 0)
  return {
    mask(src) { canvas.width = src.width; canvas.height = src.height; gl.viewport(0, 0, src.width, src.height); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src) },
    draw(time, charge) {
      gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uTime, time); gl.uniform1f(U.uCharge, charge)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

export function mountLift(root) {
  const scene = root.closest('.scene'), word = scene.querySelector('.lift-line .super')
  root.innerHTML = '<canvas class="aura" aria-hidden="true"></canvas><div class="flash"></div>'
  const cv = root.querySelector('.aura')
  let gl = null; try { gl = auraGL(cv) } catch (e) { console.warn('[aura]', e) }
  if (!gl) cv.remove()

  // Draw "Super" (as it sits on screen, at full weight) into the aura's mask.
  const SCALE = .5
  function buildMask() {
    if (!gl) return
    const fr = root.getBoundingClientRect(), cs = getComputedStyle(word), fs = parseFloat(cs.fontSize)
    const m = document.createElement('canvas'); m.width = Math.max(2, Math.round(fr.width * SCALE)); m.height = Math.max(2, Math.round(fr.height * SCALE))
    const c = m.getContext('2d'); c.scale(SCALE, SCALE); c.font = `900 ${fs}px "Inter Tight"`; c.fillStyle = '#fff'; c.filter = 'blur(3px)'
    if ('letterSpacing' in c) c.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing
    const mt = c.measureText(word.textContent), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent
    const r = word.getBoundingClientRect(), lh = r.height
    c.fillText(word.textContent, r.left - fr.left, r.top - fr.top + (lh - (asc + desc)) / 2 + asc)
    gl.mask(m)
  }

  let charge = 0, target = 0, time = 0, last = 0, raf = 0, visible = false, wasGold = false, maskTimer = 0
  const loop = now => {
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; time += dt
    charge += (target - charge) * Math.min(1, dt * (target ? 2.2 : 6))
    gl.draw(time, charge)
    raf = (charge > .002 || target) && visible && !document.hidden ? requestAnimationFrame(loop) : 0
    if (!raf) last = 0
  }
  const kick = () => { if (gl && !raf && visible && !document.hidden && (target || charge > .002)) raf = requestAnimationFrame(loop) }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick() }); io.observe(root)
  document.addEventListener('visibilitychange', kick)
  addEventListener('resize', () => { if (wasGold) buildMask() })

  return {
    update(p) {
      const t = easeInOut(clamp((p - .06) / .64)), w = 100 + 800 * t, locked = p > .74
      scene.style.setProperty('--w', w.toFixed(0))
      scene.style.setProperty('--t', t.toFixed(3))
      scene.style.setProperty('--s', locked ? 0 : clamp((w - 500) / 400).toFixed(3))   // strain from Medium up
      if (locked && !wasGold) {
        root.classList.remove('burst'); void root.offsetWidth; root.classList.add('burst')
        buildMask(); clearTimeout(maskTimer); maskTimer = setTimeout(buildMask, 650)   // again once the lift has settled
      }
      if (!locked) root.classList.remove('burst')
      wasGold = locked
      target = locked ? 1 : 0; kick()
      return { gold: locked }
    },
  }
}
