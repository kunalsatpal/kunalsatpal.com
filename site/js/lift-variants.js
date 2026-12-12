// Three takes on "I lift every day / And I go Super", each the centre of the screen and driven by scroll progress p (0 → 1)
// through the pinned scene. mountLift(root, kind) builds one into root and returns { update(p) → { gold } }.

const clamp = v => Math.min(1, Math.max(0, v))
const ease = t => 1 - Math.pow(1 - t, 3)
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647
// Fire a one-off class when a threshold is crossed going forward (flash, shake), and clear it going back.
function moment(el, cls, on, state) {
  if (on && !state.on) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls) }
  if (!on) el.classList.remove(cls)
  state.on = on
}

// ---------- 1 · Manga spread: panels ink in, then the camera pushes into "SUPER!!" ----------
function focusLines(w, h, cx, cy, n, inner, seed = 3) {
  const rnd = seeded(seed); let s = ''
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, w0 = .6 + rnd() * 2.6, R = Math.max(w, h) * 1.2, r0 = inner * (.8 + rnd() * .5), px = Math.cos(a + Math.PI / 2) * w0 * 3, py = Math.sin(a + Math.PI / 2) * w0 * 3
    const x1 = cx + Math.cos(a) * R, y1 = cy + Math.sin(a) * R
    s += `<path d="M${x1 + px},${y1 + py} L${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0} L${x1 - px},${y1 - py}Z"/>`
  }
  return `<g fill="#111">${s}</g>`
}
function speedLines(w, h, n, dir, color = '#111') {
  let s = ''
  for (let i = 0; i < n; i++) {
    const y = (i + .5) * h / n + Math.sin(i * 12.9) * 6, len = w * (.3 + Math.abs(Math.sin(i * 7.3)) * .6), sw = .8 + Math.abs(Math.sin(i * 3.1)) * 2.2
    s += `<line x1="${dir > 0 ? w : 0}" y1="${y}" x2="${dir > 0 ? w - len : len}" y2="${y}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`
  }
  return s
}
function manga(root) {
  root.innerHTML = `<div class="manga-cam"><div class="manga-page">
    <div class="pn p1"><svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice">${speedLines(600, 260, 18, 1, '#cbc6ba')}
      <g transform="translate(170 135)" stroke="#111" stroke-width="5" fill="#fff"><circle r="70"/><circle r="56" stroke-width="2.4"/><path d="M0 0 L0 -38 M0 0 L28 12" stroke-linecap="round"/>
      <path d="M-54 -60 a32 32 0 0 1 44 -20 z M54 -60 a32 32 0 0 0 -44 -20 z" fill="#111"/><path d="M-44 62 l-14 22 M44 62 l14 22" stroke-linecap="round"/>
      <path d="M-98 -36 l-20 -10 M-104 0 l-24 0 M-98 36 l-20 10 M98 -36 l20 -10 M104 0 l24 0 M98 36 l20 10" stroke-linecap="round"/></g></svg>
      <div class="cap">6:00 AM</div><div class="sfx" style="--rot:-6deg;right:7%;top:30%">RRRING!!</div></div>
    <div class="pn p2"><svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMid slice">${speedLines(300, 260, 22, -1)}
      <g transform="translate(170 130)"><rect x="-150" y="-10" width="180" height="20" fill="#fff" stroke="#111" stroke-width="4"/>
      <rect x="24" y="-104" width="44" height="208" rx="8" fill="#111"/><rect x="33" y="-92" width="6" height="184" fill="#fff" opacity=".55"/><rect x="72" y="-80" width="32" height="160" rx="7" fill="#111"/>
      <rect x="76" y="-13" width="44" height="26" fill="#fff" stroke="#111" stroke-width="4"/></g></svg>
      <div class="sfx" style="--rot:-8deg;left:8%;bottom:9%">CLANK</div></div>
    <div class="pn p3"><svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMid slice">${focusLines(300, 260, 150, 132, 110, 56)}
      <path d="M150 86 C 131 118, 122 140, 126 156 C 130 174, 170 174, 174 156 C 178 140, 169 118, 150 86 Z" fill="#fff" stroke="#111" stroke-width="5"/>
      <path d="M140 148 q-2 12 7 16" stroke="#111" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>
      <div class="cap right">Rep 10.</div></div>
    <div class="pn p4 tone"><svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice">${focusLines(600, 260, 300, 140, 170, 110, 9)}</svg>
      <div class="cap">And I go…</div><div class="super-sfx">SUPER!!</div></div>
  </div></div>`
  const cam = root.querySelector('.manga-cam'), page = root.querySelector('.manga-page'), panels = [...root.querySelectorAll('.pn')], hit = {}
  return {
    update(p) {
      panels.forEach((el, i) => {
        const r = ease(clamp((p - (.04 + i * .15)) / .12))
        el.style.setProperty('--r', r.toFixed(3)); el.classList.toggle('pop', r > .98)
      })
      // After the last panel lands, the camera pushes in on it.
      const push = ease(clamp((p - .7) / .22))
      cam.style.setProperty('--push', push.toFixed(3))
      page.classList.toggle('dim', push > .02)
      moment(page, 'shake', panels[3].classList.contains('pop'), hit)
      return { gold: p > .66 }
    },
  }
}

// ---------- 3 · Scouter: you look through the lens; a gauge fills as the power level climbs ----------
function scouter(root) {
  const ticks = Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2 - Math.PI / 2, r1 = 236, r2 = i % 6 ? 228 : 220
    return `<line x1="${250 + Math.cos(a) * r1}" y1="${250 + Math.sin(a) * r1}" x2="${250 + Math.cos(a) * r2}" y2="${250 + Math.sin(a) * r2}"/>` }).join('')
  root.innerHTML = `<div class="scouter">
    <svg class="gauge" viewBox="0 0 500 500"><g class="ticks" stroke-width="2">${ticks}</g>
      <circle class="arc-bg" cx="250" cy="250" r="244" fill="none" stroke-width="6"/>
      <circle class="arc" cx="250" cy="250" r="244" fill="none" stroke-width="6" pathLength="1" transform="rotate(-90 250 250)"/></svg>
    <div class="lens"><div class="sweep"></div>
      <svg class="reticle" viewBox="0 0 200 200"><g fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="100" cy="100" r="62" opacity=".55"/><circle cx="100" cy="100" r="34" opacity=".4"/>
        <path d="M100 18 v22 M100 160 v22 M18 100 h22 M160 100 h22"/><path d="M70 70 h-14 v14 M130 70 h14 v14 M70 130 h-14 v-14 M130 130 h14 v-14" stroke-width="2.4"/></g></svg>
      <div class="hud">
        <span class="row t">TARGET · KUNAL</span><span class="row s">STATUS · <b class="status">WARMING UP</b></span>
        <span class="lbl">POWER LEVEL</span><span class="num">5</span>
        <div class="bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="over">IT'S OVER 9000!</div>
      </div>
      <svg class="crack" viewBox="0 0 520 520"><g fill="none" stroke="rgba(255,255,255,.92)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
        <path pathLength="1" d="M318 196 L352 154 L388 142 L430 96 L520 70"/><path pathLength="1" d="M318 196 L372 208 L430 250 L520 262"/><path pathLength="1" d="M318 196 L300 250 L312 300 L282 380 L292 520"/>
        <path pathLength="1" d="M318 196 L262 180 L220 198 L140 176 L0 196"/><path pathLength="1" d="M318 196 L290 136 L300 84 L272 0"/><path pathLength="1" d="M352 154 L366 118"/><path pathLength="1" d="M372 208 L388 246"/><path pathLength="1" d="M262 180 L252 146"/></g></svg>
      <div class="flash"></div>
    </div>
    <div class="ear"><i></i></div>
  </div>`
  const sc = root.querySelector('.scouter'), num = root.querySelector('.num'), status = root.querySelector('.status'), bars = [...root.querySelectorAll('.bars i')], hit = {}
  return {
    update(p) {
      sc.style.setProperty('--in', ease(clamp(p / .12)).toFixed(3))
      const t = clamp((p - .1) / .68), over = p > .8
      const power = over ? 9001 : Math.round(Math.pow(10, .7 + 3.25 * t))
      num.textContent = over ? '9,001+' : power.toLocaleString('en-US')
      status.textContent = over ? 'SUPER' : t < .2 ? 'WARMING UP' : t < .55 ? 'LIFTING' : 'POWERING UP'
      sc.style.setProperty('--g', (over ? 1 : Math.log10(power) / Math.log10(9001)).toFixed(3))
      sc.classList.toggle('hot', power > 6000); sc.classList.toggle('over', over)
      moment(sc, 'burst', over, hit)
      bars.forEach((b, i) => b.style.height = `${6 + (Math.sin(i * 1.7 + p * 40) * .5 + .5) * 34 * (.25 + t)}px`)
      return { gold: over }
    },
  }
}

// ---------- 5 · The word powers up: a golden aura of flames rises off the letters, then a flash and it turns gold ----------
// The aura is a small WebGL shader: the word is drawn into a mask, and flames are sampled upward from it with noise.
const AURA_FRAG = `
precision mediump float;
uniform sampler2D uMask; uniform vec2 uRes; uniform float uTime, uCharge, uGold;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.07; a *= .5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float t = uTime, reach = mix(.03, .2, uCharge) + uGold*.07;
  float acc = 0.;
  for (int i = 0; i < 18; i++){
    float k = float(i) / 17.;
    float sway = (noise(vec2(uv.x*11., uv.y*5. - t*3.2 + k*3.)) - .5) * .045 * k;
    acc += texture2D(uMask, uv - vec2(sway, k*reach)).a * (1. - k*.85);
  }
  acc /= 9.;
  float tongues = fbm(vec2(uv.x*10., uv.y*4.5 - t*2.6));
  float flame = smoothstep(.12, .95, acc * (.45 + tongues*1.1));
  float halo = 0.;
  for (int j = 0; j < 8; j++){ float a = float(j)*.785; halo += texture2D(uMask, uv + vec2(cos(a), sin(a))*vec2(.018, .03)).a; }
  halo /= 8.;
  float I = clamp((flame*1.15 + halo*.4) * uCharge * (.85 + uGold*.35), 0., 1.);
  vec3 col = mix(vec3(1., .42, .04), vec3(1., .8, .22), smoothstep(.15, .55, I));
  col = mix(col, vec3(1., .98, .86), smoothstep(.62, 1., I));
  gl_FragColor = vec4(col*I, I);
}`
function auraGL(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return null
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }')); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, AURA_FRAG)); gl.linkProgram(prog); gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = Object.fromEntries(['uRes', 'uTime', 'uCharge', 'uGold', 'uMask'].map(n => [n, gl.getUniformLocation(prog, n)]))
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.uniform1i(U.uMask, 0)
  return {
    mask(src) { canvas.width = src.width; canvas.height = src.height; gl.viewport(0, 0, src.width, src.height); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src) },
    draw(time, charge, gold) {
      gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uTime, time); gl.uniform1f(U.uCharge, charge); gl.uniform1f(U.uGold, gold)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
function typeSuper(root) {
  const sparks = Array.from({ length: 28 }, (_, i) => `<i style="--x:${(Math.sin(i * 12.9898) * .5 + .5) * 100}%;--d:${(i * .37) % 2.4}s;--s:${.6 + ((i * 7) % 5) / 5}"></i>`).join('')
  root.innerHTML = `<div class="tsuper"><div class="aura"></div><canvas class="flames" aria-hidden="true"></canvas><div class="sparks">${sparks}</div>
    <div class="word" aria-label="Super"><span>S</span><span>u</span><span>p</span><span>e</span><span>r</span></div><div class="flash"></div></div>`
  const box = root.querySelector('.tsuper'), word = root.querySelector('.word'), cv = root.querySelector('.flames'), hit = {}
  let gl = null; try { gl = auraGL(cv) } catch (e) { console.warn('[aura]', e) }
  if (!gl) cv.remove()
  const SCALE = .55   // flames are soft; render them at reduced resolution
  function buildMask() {
    if (!gl) return
    const fr = box.getBoundingClientRect(), fs = parseFloat(getComputedStyle(word).fontSize)
    const m = document.createElement('canvas'); m.width = Math.max(2, Math.round(fr.width * SCALE)); m.height = Math.max(2, Math.round(fr.height * SCALE))
    const c = m.getContext('2d'); c.scale(SCALE, SCALE); c.font = `800 ${fs}px "Inter Tight"`; c.fillStyle = '#fff'; c.filter = 'blur(3px)'
    const mt = c.measureText('Sup'), asc = mt.fontBoundingBoxAscent, desc = mt.fontBoundingBoxDescent
    for (const s of word.children) { const b = s.getBoundingClientRect(); c.fillText(s.textContent, b.left - fr.left, b.top - fr.top + (fs - (asc + desc)) / 2 + asc) }
    gl.mask(m)
  }
  let charge = 0, gold = 0, tc = 0, tg = 0, time = 0, last = 0, raf = 0, visible = false
  const loop = now => { const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; time += dt
    charge += (tc - charge) * Math.min(1, dt * 6); gold += (tg - gold) * Math.min(1, dt * 4)
    gl.draw(time, charge, gold); raf = requestAnimationFrame(loop) }
  const run = on => { if (!gl) return; if (on && !raf) { last = 0; raf = requestAnimationFrame(loop) } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0 } }
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(visible && !document.hidden) }); io.observe(box)
  const onVis = () => run(visible && !document.hidden); document.addEventListener('visibilitychange', onVis)
  const ready = (document.fonts?.ready || Promise.resolve()).then(buildMask)
  const onResize = () => ready.then(buildMask); addEventListener('resize', onResize)
  return {
    update(p) {
      const grow = clamp((p - .06) / .62), isGold = p > .7
      tc = grow; tg = isGold ? 1 : 0
      if (gl && !raf) gl.draw(time, grow, tg)
      box.style.setProperty('--glow', grow.toFixed(3))
      box.classList.toggle('gold', isGold)
      moment(box, 'burst', isGold, hit)
      return { gold: isGold }
    },
    destroy() { run(false); io.disconnect(); document.removeEventListener('visibilitychange', onVis); removeEventListener('resize', onResize) },
  }
}

const BUILD = { manga, scouter, type: typeSuper }
export const KINDS = { manga: 'Manga', scouter: 'Scouter', type: 'Super type' }
export function mountLift(root, kind, prev) {
  prev?.destroy?.()
  if (!BUILD[kind]) kind = 'manga'
  root.innerHTML = ''; root.closest('.scene').dataset.kind = kind
  return BUILD[kind](root)
}
