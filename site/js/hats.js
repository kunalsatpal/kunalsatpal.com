// Many hats: seven roles, each with its proof, as a bento grid (tile size by weight, CareHub largest).
// Every tile is a framed visual on top and a text area beneath, so text never sits on an image.
// "key" is the part of each proof line set large so the impact reads at a glance.

export const HATS = [
  { area: 'pd', role: 'product designer', name: 'Product designer', key: 'CareHub', proof: 'I oversee CareHub at Hinge Health.', vis: { img: './site/img/proof_carehub.png', pos: 'left top' } },
  { area: 'code', role: 'prototyper who codes', name: 'Prototyper who codes', key: 'This site', proof: 'I build what I design. This site included.', vis: { term: true } },
  { area: 'data', role: 'data nerd', name: 'Data nerd', key: '20+', proof: '20+ experiments in a year on GoFood promos.', vis: { log: true } },
  { area: 'sys', role: 'systems builder', name: 'Systems builder', key: 'Design system', proof: "Co-built Cult.fit's design system with four designers.", vis: { img: './site/img/proof_icons.png' } },
  { area: 'art', role: 'poster artist', name: 'Poster artist', key: 'Naruto', proof: 'A minimal Naruto poster series.', vis: { posters: ['02', '04', '06', '01', '03'] } },
  { area: 'team', role: 'team builder', name: 'Team builder', key: '12+', proof: 'Led 12+ designers at IIT Roorkee, for 10,000+ students.', vis: { img: './site/img/team_iit.jpg' } },
  // The speaker photo may not exist yet: until it does, the tile shows a voice waveform instead.
  { area: 'talk', role: 'speaker', name: 'Speaker', key: '3 talks', proof: 'Three tech talks and a panel at Hinge Health.', vis: { img: './site/img/speaking/panel.jpg', optional: true } },
]

// Drawn visuals for hats without a photo: an experiment log (one cell per experiment) and a speaking waveform.
const LOG = `<div class="hb-v hb-log"><span class="cap">Experiments · 1 year · GoFood</span>
  <div class="cells">${Array.from({ length: 20 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}<i class="more">+</i></div></div>`
const WAVE = `<div class="hb-v hb-wave"><span class="cap">3 talks · 1 panel</span><div class="bars">${Array.from({ length: 34 }, (_, i) => {
  const h = .22 + .78 * Math.abs(Math.sin(i * .61) * Math.cos(i * .23 + 1))
  return `<i style="--h:${h.toFixed(2)};--d:${(-(i * .11) % 1.3).toFixed(2)}s"></i>` }).join('')}</div></div>`

function visual(h) {
  const v = h.vis
  if (!v) return `<div class="hb-v hb-num"><b>${h.key}</b></div>`
  if (v.log) return LOG
  if (v.img && v.optional) return `<div class="hb-v"><img src="${v.img}" alt="" loading="lazy" onerror="this.parentElement.outerHTML=window.__hbWave" /></div>`
  if (v.img) return `<div class="hb-v"><img src="${v.img}" alt="" loading="lazy"${v.pos ? ` style="object-position:${v.pos}"` : ''} /></div>`
  if (v.term) return `<div class="hb-v hb-term"><pre><span class="dim">~/portfolio</span> $ npm run dev
<span class="ok">✓</span> ready on :8765
<span class="ok">✓</span> chrome shader compiled<span class="cur">▍</span></pre></div>`
  if (v.posters) return `<div class="hb-v hb-posters">${v.posters.map(n => `<img src="./site/img/naruto_${n}.png" alt="" loading="lazy" />`).join('')}</div>`
  return ''
}
window.__hbWave = WAVE

export function mountHats(root, setRole) {
  root.innerHTML = `<div class="hb">${HATS.map((h, i) => `<article class="hb-t a-${h.area}${h.vis ? '' : ' novis'}" data-i="${i}" style="grid-area:${h.area}" tabindex="0">
      ${visual(h)}<div class="hb-c"><b class="k">${h.key}</b><span class="r">${h.name}</span><p>${h.proof}</p></div></article>`).join('')}</div>`
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { root.querySelector('.hb').classList.add('seen'); o.disconnect() } }, { threshold: .3 }).observe(root)
  root.querySelectorAll('.hb-t').forEach(t => {
    const go = () => setRole(HATS[+t.dataset.i].role)
    t.addEventListener('pointerenter', go); t.addEventListener('focus', go)
  })
}
