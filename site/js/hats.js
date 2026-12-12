// Many hats: seven roles as a bento grid, CareHub largest.
// Each tile says two things only: the hat, large, and a few words of proof.
// Pictures share one quiet monochrome look; hover brings back the colour (and the mint).

export const HATS = [
  { area: 'pd', name: 'Product designer', proof: 'I solve hard problems. CareHub saves care teams 220 hrs a day.', vis: { img: './site/img/proof_carehub.png' } },
  { area: 'data', name: 'Data nerd', proof: '20+ experiments in a year', vis: { log: true } },
  // The speaker photo may not exist yet: until it does, the tile shows a voice waveform instead.
  { area: 'talk', name: 'Speaker', proof: '3 tech talks and a panel', vis: { img: './site/img/speaking/panel.jpg', optional: true } },
  { area: 'code', name: 'Prototyper who codes', proof: 'Built this site', vis: { term: true } },
  { area: 'sys', name: 'Systems builder', proof: "Cult.fit's design system", vis: { img: './site/img/proof_icons.png' } },
  { area: 'art', name: 'Poster artist', proof: 'A Naruto poster series', vis: { posters: ['02', '04', '06', '01', '03'] } },
  { area: 'team', name: 'Team builder', proof: 'Led 12+ designers', vis: { img: './site/img/team_iit.jpg' } },
]

// Drawn visuals: an experiment log (one cell per experiment, lighting up in turn) and a speaking waveform.
const LOG = `<div class="hb-v hb-log"><div class="cells">${Array.from({ length: 20 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}<i class="plus">+</i></div></div>`
const WAVE = `<div class="hb-v hb-wave"><div class="bars">${Array.from({ length: 34 }, (_, i) => {
  const h = .22 + .78 * Math.abs(Math.sin(i * .61) * Math.cos(i * .23 + 1))
  return `<i style="--h:${h.toFixed(2)};--d:${(-(i * .11) % 1.3).toFixed(2)}s"></i>` }).join('')}</div></div>`
window.__hbWave = WAVE

function visual(v) {
  if (v.log) return LOG
  if (v.img && v.optional) return `<div class="hb-v hb-ph"><img src="${v.img}" alt="" loading="lazy" onerror="this.parentElement.outerHTML=window.__hbWave" /></div>`
  if (v.img) return `<div class="hb-v hb-ph"><img src="${v.img}" alt="" loading="lazy" /></div>`
  if (v.term) return `<div class="hb-v hb-term"><pre><span class="dim">~/portfolio</span> $ npm run dev
<span class="ok">✓</span> ready on :8765
<span class="ok">✓</span> shader compiled<span class="cur">▍</span></pre></div>`
  if (v.posters) return `<div class="hb-v hb-ph hb-posters">${v.posters.map(n => `<img src="./site/img/naruto_${n}.png" alt="" loading="lazy" />`).join('')}</div>`
  return ''
}

export function mountHats(root) {
  root.innerHTML = `<div class="hb">${HATS.map(h => `<article class="hb-t a-${h.area}" style="grid-area:${h.area}" tabindex="0">
      ${visual(h.vis)}<div class="hb-c"><h3>${h.name}</h3><p>${h.proof}</p></div></article>`).join('')}</div>`
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { root.querySelector('.hb').classList.add('seen'); o.disconnect() } }, { threshold: .3 }).observe(root)
}
