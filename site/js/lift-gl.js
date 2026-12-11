// "And I go Super": a raymarched hex dumbbell in polished chrome that charges a golden aura and turns to gold.
// Drawn on a transparent canvas so the page's studio light shows through. Renders only while running.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uTime, uCharge, uGold, uLift, uSpin;

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.03; a *= .5; } return v; }

float sdHex(vec3 p, vec2 h){ const vec3 k = vec3(-0.8660254, 0.5, 0.57735); p = abs(p);
  p.xy -= 2.0*min(dot(k.xy, p.xy), 0.0)*k.xy;
  vec2 d = vec2(length(p.xy - vec2(clamp(p.x, -k.z*h.x, k.z*h.x), h.x))*sign(p.y - h.x), p.z - h.y);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)); }
float sdCapX(vec3 p, float h, float r){ p.x -= clamp(p.x, -h, h); return length(p) - r; }

vec3 place(vec3 p){
  p.y -= -0.5 + uLift*0.3;                 // rises a little as it charges
  p.xy *= rot(0.16 - uLift*0.22);            // tilts up, like a curl
  p.xz *= rot(uSpin);                        // sways in a three-quarter view
  return p;
}
float map(vec3 p){
  p = place(p);
  vec3 q = p; q.x = abs(q.x);
  float head = sdHex(vec3(q.y, q.z, q.x - 0.98), vec2(0.46, 0.24)) - 0.035;
  float collar = sdCapX(vec3(q.x - 0.68, q.y, q.z), 0.05, 0.15);
  float handle = sdCapX(p, 0.66, 0.105) + 0.006*sin(p.x*90.)*step(abs(p.x), 0.5);  // knurled grip
  return min(min(head, collar), handle);
}
vec3 normal(vec3 p){ vec2 e = vec2(0.0015, 0);
  return normalize(vec3(map(p+e.xyy)-map(p-e.xyy), map(p+e.yxy)-map(p-e.yxy), map(p+e.yyx)-map(p-e.yyx))); }

// A studio to reflect: dark floor, violet walls warming to gold, two long softboxes overhead.
vec3 env(vec3 d){
  vec3 cool = mix(vec3(0.10, 0.07, 0.35), vec3(0.45, 0.32, 0.08), uGold);
  vec3 key  = mix(vec3(0.75, 0.62, 1.00), vec3(1.00, 0.86, 0.45), uGold);
  vec3 c = mix(vec3(0.015), cool, smoothstep(-0.35, 0.25, d.y));
  float box = smoothstep(0.55, 0.62, d.y) * (smoothstep(0.30, 0.2, abs(d.x - 0.35)) + smoothstep(0.18, 0.1, abs(d.x + 0.45)));
  c += key * box * 2.2;
  c += key * 1.4 * pow(max(0., dot(d, normalize(vec3(-0.6, 0.35, 0.7)))), 24.);   // rim light
  c *= 0.55 + 0.9*smoothstep(-1., 1., d.x + 0.3*d.y);   // light falls off across the room, so faces catch a sweep
  return c;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes) / uRes.y;
  vec3 ro = vec3(0, 0, 5.8), rd = normalize(vec3(uv, -1.8));
  float t = 0., md = 1e3; bool hit = false;
  // Bounding sphere: skip the march for pixels nowhere near the dumbbell.
  vec3 oc = ro - vec3(0, -0.5 + uLift*0.3, 0); float b = dot(oc, rd), cc = dot(oc, oc) - 4.4;
  if (b*b - cc > 0.) {
    t = max(0., -b - sqrt(b*b - cc));
    for (int i = 0; i < 80; i++){
      float d = map(ro + rd*t); md = min(md, d);
      if (d < 0.0008){ hit = true; break; }
      t += d; if (t > 8.) break;
    }
  }
  vec3 col = vec3(0); float a = 0.;
  if (hit){
    vec3 p = ro + rd*t, n = normal(p), r = reflect(rd, n);
    float fr = pow(1. - max(0., dot(n, -rd)), 4.);
    vec3 lp = place(p);
    float isHead = step(0.735, abs(lp.x));
    vec3 L = normalize(vec3(-0.45, 0.8, 0.55));
    // Chrome handle and collars.
    vec3 chrome = env(r) * (0.6 + 0.4*fr) + vec3(0.02);
    // Satin black rubber heads: soft key, a faint sheen of the room, a rim of light.
    vec3 keyC = mix(vec3(0.75, 0.62, 1.0), vec3(1.0, 0.86, 0.45), uGold);
    vec3 rubber = vec3(0.025) + vec3(0.05)*max(0., dot(n, L)) + env(r)*0.07
                + keyC * 0.5 * pow(max(0., dot(r, L)), 18.) + keyC * fr * 0.35;
    vec3 gold = env(r) * vec3(1.0, 0.74, 0.32) * 1.35 + vec3(1.0, 0.85, 0.5) * fr * 0.6
              + vec3(1.0, 0.9, 0.6) * pow(max(0., dot(r, L)), 30.) * 1.2
              + vec3(0.42, 0.26, 0.07) * (0.35 + 0.65*max(0., dot(n, L)));   // warm body, so flat faces read as gold
    col = mix(mix(chrome, rubber, isHead), gold, uGold);
    col += vec3(1.0, 0.8, 0.35) * uCharge * 0.25 * fr;  // the aura catches the edges
    a = 1.;
  }
  // Aura: flame-like light licking upward around the silhouette.
  float flame = fbm(vec2(uv.x*5., uv.y*3.2 - uTime*2.2)) ;
  float glow = exp(-max(md, 0.)*(9. - 5.*uCharge)) * uCharge * (0.55 + 0.9*flame);
  glow *= smoothstep(0.62, 0.15, md);
  glow *= smoothstep(-0.9, 0.1, uv.y - (-0.5 + uLift*0.3)*0.31 + 0.35);  // stronger above than below
  vec3 auraCol = mix(vec3(1.0, 0.82, 0.30), vec3(1.0, 0.97, 0.80), flame);
  // Sparks rising through the aura.
  vec2 g = uv*vec2(16., 9.) + vec2(0., -uTime*(1.4 + 2.*uCharge));
  vec2 id = floor(g), f = fract(g) - 0.5;
  float h = hash(id), sp = 0.;
  if (h > 0.82){ vec2 o = vec2(hash(id+3.)-0.5, hash(id+7.)-0.5)*0.6; sp = smoothstep(0.09, 0.0, length(f - o)) * (0.5 + 0.5*sin(uTime*6. + h*40.)); }
  sp *= uCharge * smoothstep(1.0, 0.15, length(uv - vec2(0., -0.12 + uLift*0.05)));
  vec3 add = auraCol*glow + vec3(1.0, 0.9, 0.6)*sp;
  col = col*a + add*(1. - a*0.88);
  a = clamp(a + max(glow*0.9, sp), 0., 1.);
  gl_FragColor = vec4(col, a);   // premultiplied
}`

export function createLift(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = Object.fromEntries(['uRes', 'uTime', 'uCharge', 'uGold', 'uLift', 'uSpin'].map(n => [n, gl.getUniformLocation(prog, n)]))

  const state = { charge: 0, gold: 0, lift: 0 }   // targets, set from scroll
  const cur = { charge: 0, gold: 0, lift: 0 }     // eased towards targets each frame
  let raf = 0, last = 0, time = 0, spin = 0
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5), w = canvas.clientWidth, h = canvas.clientHeight
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr) }
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  function draw(now) {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; time += dt
    for (const k in cur) cur[k] += (state[k] - cur[k]) * Math.min(1, dt * 5)
    spin = 0.62 + Math.sin(time * (0.45 + cur.charge * 0.9)) * (0.32 + cur.charge * 0.22)
    resize()
    gl.uniform2f(U.uRes, canvas.width, canvas.height); gl.uniform1f(U.uTime, time); gl.uniform1f(U.uSpin, spin)
    gl.uniform1f(U.uCharge, cur.charge); gl.uniform1f(U.uGold, cur.gold); gl.uniform1f(U.uLift, cur.lift)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const loop = now => { draw(now); raf = requestAnimationFrame(loop) }
  return {
    set(v) { Object.assign(state, v) },
    start() { if (!raf) { last = 0; raf = requestAnimationFrame(loop) } },
    stop() { cancelAnimationFrame(raf); raf = 0 },
    frame() { draw(performance.now()) },
  }
}
