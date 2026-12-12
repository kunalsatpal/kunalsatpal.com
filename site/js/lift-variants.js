// "I lift every day, and I go Super": font weight training.
// The sentence itself does the lifting: it starts as a hairline and bulks up to the heaviest weight as you scroll,
// straining near the top, until it locks out, "Super" turns gold and a Super Saiyan aura flares up around it.
// Driven by scroll progress p (0 → 1).

const clamp = v => Math.min(1, Math.max(0, v))
const easeInOut = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

// The aura, Super Saiyan style: a translucent shell around "Super" (wide oval, flame spikes shooting up from the top),
// with layered bright outlines that crackle, energy streaks rising inside and a fast strobe. Drawn behind the word.
const AURA_FRAG = `
precision mediump float;
uniform vec2 uRes, uC, uS; uniform float uTime, uCharge;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float shell(vec2 p, float a, float t, float seed){
  float up = pow(max(0., sin(a)), 2.5);                            // spikes along the top only
  float spikes = pow(noise(vec2(a*9. + seed, t*2.6)), 2.2) * (.12 + 1.15*up);
  float wobble = (noise(vec2(a*5. - seed, t*4.)) - .5) * .12;
  vec2 q = p; q.y /= 1. + .55*up;                                 // taller above than below
  return length(q) - (1. + wobble + spikes*uCharge);
}
void main(){
  vec2 p = (gl_FragCoord.xy - uC) / uS;
  float a = atan(p.y, p.x), t = uTime;
  float d1 = shell(p, a, t, 0.), d2 = shell(p*1.08, a, t + 3.1, 7.3);
  float fill = smoothstep(.02, -.6, d1) * .2;
  float rim = exp(-abs(d1)*26.) + .55*exp(-abs(d2)*30.);
  float streak = pow(noise(vec2(gl_FragCoord.x/uS.y*38., gl_FragCoord.y/uS.y*1.1 - t*7.)), 7.) * smoothstep(.05, -.3, d1);
  float glow = exp(-max(d1, 0.)*4.) * .18;
  float strobe = .8 + .2*step(.5, fract(t*12.));
  float I = clamp((fill + rim*.85 + streak*1.4 + glow) * strobe * uCharge, 0., 1.);
  vec3 c = mix(vec3(1., .86, .25), vec3(1., .99, .88), clamp(rim*.8 + streak, 0., 1.));
  gl_FragColor = vec4(c*I, I);
}`

function auraGL(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }')); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, AURA_FRAG)); gl.linkProgram(prog); gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = Object.fromEntries(['uRes', 'uC', 'uS', 'uTime', 'uCharge'].map(n => [n, gl.getUniformLocation(prog, n)]))
  let box = [0, 0, 1, 1]
  return {
    frame(w, h, b) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); box = b },
    draw(time, charge) {
      gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform2f(U.uC, box[0], box[1]); gl.uniform2f(U.uS, box[2], box[3])
      gl.uniform1f(U.uTime, time); gl.uniform1f(U.uCharge, charge)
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

  // Fit the aura's shell around "Super" as it sits on screen.
  const SCALE = .5
  function buildMask() {
    if (!gl) return
    const fr = root.getBoundingClientRect(), r = word.getBoundingClientRect()
    const w = Math.max(2, Math.round(fr.width * SCALE)), h = Math.max(2, Math.round(fr.height * SCALE))
    const cx = (r.left - fr.left + r.width / 2) * SCALE, cy = h - (r.top - fr.top + r.height * .55) * SCALE
    gl.frame(w, h, [cx, cy, r.width * .6 * SCALE, r.height * .62 * SCALE])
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
