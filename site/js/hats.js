// Many hats: seven roles, each with its proof. Four ways to show them (prototypes while choosing):
// a · bento grid, b · one hat at a time (pinned), c · film reel (sideways), d · index (list + preview).
// The data is unchanged from the page; "key" is the part of each proof line set large so the impact reads at a glance.

export const HATS = [
  { role: 'product designer', name: 'Product designer', key: 'CareHub', proof: 'I oversee CareHub at Hinge Health.', vis: { img: './site/img/proof_carehub.png' } },
  { role: 'prototyper who codes', name: 'Prototyper who codes', key: 'This site', proof: 'I build what I design. This site included.', vis: { term: true } },
  { role: 'data nerd', name: 'Data nerd', key: '20+', proof: '20+ experiments in a year on GoFood promos.', vis: null },
  { role: 'systems builder', name: 'Systems builder', key: 'Design system', proof: "Co-built Cult.fit's design system with four designers.", vis: { img: './site/img/proof_icons.png' } },
  { role: 'poster artist', name: 'Poster artist', key: 'Naruto', proof: 'A minimal Naruto poster series.', vis: { posters: ['02', '04', '06'] } },
  { role: 'team builder', name: 'Team builder', key: '12+', proof: 'Led 12+ designers at IIT Roorkee, for 10,000+ students.', vis: { img: './site/img/team_iit.jpg' } },
  { role: 'speaker', name: 'Speaker', key: '3 talks', proof: 'Three tech talks and a panel at Hinge Health.', vis: { img: './site/img/speaking/panel.jpg', optional: true } },
]
export const KINDS = { a: 'Bento', b: 'One at a time', c: 'Reel', d: 'Index' }

const clamp = v => Math.min(1, Math.max(0, v))
const pad = i => String(i + 1).padStart(2, '0')

// The visual for a hat. The speaker photo may not exist yet: if it fails to load, the hat falls back to its number.
function vis(h) {
  const v = h.vis
  if (!v) return ''
  if (v.img) return `<img class="hv" src="${v.img}" alt="" loading="lazy"${v.optional ? ' onerror="this.closest(\'[data-i]\')?.classList.add(\'novis\');this.remove()"' : ''} />`
  if (v.term) return `<div class="hv hv-term"><pre><span class="dim">~/portfolio</span> $ npm run dev
<span class="ok">✓</span> ready on :8765
<span class="ok">✓</span> chrome shader compiled</pre></div>`
  if (v.posters) return `<div class="hv hv-posters">${v.posters.map(n => `<img src="./site/img/naruto_${n}.png" alt="" loading="lazy" />`).join('')}</div>`
  return ''
}
const novis = h => h.vis ? '' : ' novis'

// ---------- a · Bento: tile sizes by weight, the key of each proof set as big type ----------
function bento(root, setRole) {
  const AREA = ['pd', 'code', 'data', 'sys', 'art', 'team', 'talk']
  root.innerHTML = `<div class="hb">${HATS.map((h, i) => `<article class="hb-t${novis(h)}" data-i="${i}" style="grid-area:${AREA[i]}" tabindex="0">
      ${vis(h)}<div class="hb-c"><b class="k">${h.key}</b><span class="r">${h.name}</span><p>${h.proof}</p></div></article>`).join('')}</div>`
  root.querySelectorAll('.hb-t').forEach(t => { const go = () => setRole(HATS[+t.dataset.i].role); t.addEventListener('pointerenter', go); t.addEventListener('focus', go) })
}

// ---------- b · One hat at a time: pinned; each scroll step brings in the next hat ----------
function single(root, setRole) {
  root.innerHTML = `<div class="hs" style="--n:${HATS.length}"><div class="hs-frame">
      <div class="hs-text">
        <span class="hs-count"><b>01</b> / ${pad(HATS.length - 1)}</span>
        <h3 class="hs-iam">I'm a <span class="hs-role">${HATS[0].role}</span>.</h3>
        <div class="hs-proofs">${HATS.map((h, i) => `<div class="hs-proof${i ? '' : ' on'}" data-i="${i}"><b class="k">${h.key}</b><p>${h.proof}</p></div>`).join('')}</div>
        <div class="hs-dots">${HATS.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
      </div>
      <div class="hs-vis">${HATS.map((h, i) => `<div class="hs-v${i ? '' : ' on'}${novis(h)}" data-i="${i}">${vis(h)}<b class="hs-big">${h.key}</b></div>`).join('')}</div>
    </div></div>`
  const box = root.querySelector('.hs'), count = root.querySelector('.hs-count b'), role = root.querySelector('.hs-role')
  const proofs = [...root.querySelectorAll('.hs-proof')], vs = [...root.querySelectorAll('.hs-v')], dots = [...root.querySelectorAll('.hs-dots i')]
  let cur = 0
  const show = i => {
    if (i === cur) return; cur = i
    count.textContent = pad(i); role.textContent = HATS[i].role; setRole(HATS[i].role)
    proofs.forEach((el, j) => el.classList.toggle('on', j === i)); vs.forEach((el, j) => el.classList.toggle('on', j === i)); dots.forEach((el, j) => el.classList.toggle('on', j <= i))
  }
  return () => {
    const r = box.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight))
    show(Math.min(HATS.length - 1, Math.floor(p * HATS.length)))
  }
}

// ---------- c · Reel: the hats as stills on a strip that slides past as you scroll ----------
function reel(root, setRole) {
  root.innerHTML = `<div class="hr"><div class="hr-frame">
      <div class="hr-strip">${HATS.map((h, i) => `<article class="hr-card${novis(h)}" data-i="${i}">
        <div class="hr-v">${vis(h)}<b class="hr-big">${h.key}</b></div>
        <div class="hr-c"><span class="n">${pad(i)}</span><b class="k">${h.key}</b><span class="r">${h.name}</span><p>${h.proof}</p></div></article>`).join('')}</div>
      <div class="hr-bar"><i></i></div>
    </div></div>`
  const box = root.querySelector('.hr'), strip = root.querySelector('.hr-strip'), bar = root.querySelector('.hr-bar i'), cards = [...root.querySelectorAll('.hr-card')]
  let cur = -1
  return () => {
    const r = box.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight))
    const max = Math.max(0, strip.scrollWidth - innerWidth + 96)
    strip.style.transform = `translate3d(${48 - p * max}px, 0, 0)`
    bar.style.transform = `scaleX(${p.toFixed(3)})`
    const i = Math.min(HATS.length - 1, Math.round(p * (HATS.length - 1)))
    if (i !== cur) { cur = i; cards.forEach((c, j) => c.classList.toggle('on', j === i)); setRole(HATS[i].role) }
  }
}

// ---------- d · Index: the roles as a big list; the active one shows its proof and visual ----------
function index(root, setRole) {
  root.innerHTML = `<div class="hi">
      <ol class="hi-list">${HATS.map((h, i) => `<li class="${i ? '' : 'on'}" data-i="${i}" tabindex="0"><span class="n">${pad(i)}</span><b>${h.name}</b><em class="k">${h.key}</em>
        <div class="hi-inline"><p>${h.proof}</p></div></li>`).join('')}</ol>
      <div class="hi-prev">${HATS.map((h, i) => `<div class="hi-p${i ? '' : ' on'}${novis(h)}" data-i="${i}"><div class="hi-v">${vis(h)}<b class="hi-big">${h.key}</b></div><p>${h.proof}</p></div>`).join('')}</div>
    </div>`
  const items = [...root.querySelectorAll('.hi-list li')], prevs = [...root.querySelectorAll('.hi-p')]
  const show = i => { items.forEach((el, j) => el.classList.toggle('on', j === i)); prevs.forEach((el, j) => el.classList.toggle('on', j === i)); setRole(HATS[i].role) }
  items.forEach((el, i) => { el.addEventListener('pointerenter', () => show(i)); el.addEventListener('focus', () => show(i)); el.addEventListener('click', () => show(i)) })
}

const BUILD = { a: bento, b: single, c: reel, d: index }
export function mountHats(root, kind, setRole) {
  if (!BUILD[kind]) kind = 'a'
  root.innerHTML = ''; root.dataset.kind = kind
  root.closest('section').dataset.hats = kind
  return BUILD[kind](root, setRole) || null   // returns a scroll handler for the pinned layouts
}
