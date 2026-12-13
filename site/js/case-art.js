// The other portfolio templates still use each original slide. On black,
// render the type as HTML and frame just the artwork from the same source.
// Crop coordinates are in the slide's half-resolution (900px wide) layout.
function detail(b, box, clip = '', overlay = '') {
  const id = 'crop-' + b.src.split('/').pop().split('.')[0]
  return `<svg viewBox="${box}" aria-hidden="true">
    ${clip ? `<defs><clipPath id="${id}">${clip}</clipPath></defs>` : ''}
    <image href="${b.src}" width="900" height="${b.height / 2}" ${clip ? `clip-path="url(#${id})"` : ''}/>
    ${overlay}
  </svg>`
}

export function caseArt(b) {
  if (b.art === 'clock') {
    // Keep the clock separate from the wireframes and notes below it, so
    // the heading stays readable at the narrowest phone width.
    const slide = { ...b, src: b.darkSrc }
    const clock = detail(slide, b.hour ? '365 101 170 81' : '365 81 170 81')
    const notes = b.notesBox ? `<div class="sprint-detail">${detail(slide, b.notesBox)}</div>` : ''
    return `<h2 class="sprint-heading">${b.hour ? `<small>${b.hour}</small>` : ''}${b.title}${clock}</h2>${notes}`
  }
  if (b.chapter) {
    // Preserve the paper inside each face. The outlines use the original
    // banner coordinates, while detail() works at half the native size.
    const portrait = detail(b, '500 0 220 220', `<path transform="scale(.5)" d="${b.portraitPath}"/>`)
    return `<h2 class="chapter"><span>${b.chapter}</span>
      <span class="portrait">${portrait}</span></h2>`
  }
  if (b.art === 'cart') {
    const screens = detail(b, '232 48 668 760', `
      <rect x="483" y="63" width="166" height="341" rx="23"/>
      <rect x="463" y="108" width="167" height="50" rx="4"/>
      <rect x="243" y="204" width="278" height="201" rx="6"/>
      ${[245,435,624,804].map(x => `<rect x="${x}" y="453" width="167" height="342" rx="24"/>`).join('')}
      <rect x="387" y="624" width="277" height="56" rx="9"/>`,
      `<path d="M450 133H275V194m-5-6 5 6 5-6" fill="none" stroke="#98989e" stroke-dasharray="5 3"/>
       <text x="275" y="100" font-size="14" fill="#eee">Reusing existing</text>
       <text x="275" y="118" font-size="14" fill="#eee">components</text>`)
    return `<figure class="cart-study" aria-label="The order review row becomes a cart widget on pages active members visit often.">${screens}</figure>`
  }
  if (b.art === 'audiences') {
    return `<div class="audiences">${b.items.map(([title, text], i) => `
      <div>${detail(b, (i ? 373 : 37) + ' 17 241 138')}<h4>${title}</h4><p>${text}</p></div>`).join('')}</div>`
  }
  if (b.art === 'plan') {
    return `<p class="decision">${detail(b, '409 38 82 125',
      '<path d="M417 98Q415 86 431 64L436 74 451 45 462 68 466 60Q480 80 482 105Q482 122 464 130L454 133V151L461 157 459 159 451 154 443 159 438 157 446 151V133Q417 129 417 98"/>')}
      ${b.text}</p>`
  }
  if (b.art === 'funnel') {
    const phones = b.pair
      ? detail(b, '518 20 224 356', '<rect x="523" y="24" width="103" height="212" rx="14"/><rect x="633" y="150" width="103" height="220" rx="14"/>',
          '<path d="M627 127Q652 116 655 145m-4-4 4 4 3-5" fill="none" stroke="#ccc"/>')
      : detail(b, '508 32 224 228', '<rect x="568" y="35" width="103" height="221" rx="14"/>')
    return `<section class="insight"><div><h4>${b.title}</h4><ol>${b.points.map(p => `<li>${p}</li>`).join('')}</ol></div>${phones}</section>`
  }
  if (b.art === 'promo') {
    // Four adjacent sections of the same phone, kept flush on wider displays.
    const top = b.part === 'top' ? 180 : 0
    const h = b.height / 2 - top
    let extra = '', clip = ''
    if (b.part === 'top') {
      clip = '<rect x="607" y="180" width="241" height="330" rx="30"/>'
      extra = `<div class="sketch">${detail(b, '70 216 285 208')}</div>`
    }
    if (b.part === 'chart') extra = `<div class="chart">${detail(b, '170 247 328 133')}</div>`
    if (b.part === 'bottom') clip = '<rect x="608" y="-50" width="241" height="414" rx="33"/>'
    return `<section class="insight promo-step">
      <div><h4>${b.title}</h4>${b.points.map(p => `<p>${p}</p>`).join('')}${extra}</div>
      ${detail(b, `608 ${top} 240 ${h}`, clip)}
    </section>`
  }
  if (b.art === 'results') {
    return `<div class="insight results"><dl>${b.items.map(([value,label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      ${detail(b, '575 15 173 305', '<rect x="592" y="22" width="139" height="291" rx="15"/>')}</div>`
  }
}
