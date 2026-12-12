// Shared behaviour for the cinematic pages: smooth scroll, solid nav, reveals, and cuts to black between pages.
import Lenis from '../../vendor/lenis.mjs'

export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

export function boot({ onScroll, revealSelector = 'section > *', navAt = 0.6 } = {}) {
  const curtain = Object.assign(document.createElement('div'), { className: 'curtain' })
  document.body.appendChild(curtain)
  // Open from black on arrival.
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('opening')))

  const nav = document.querySelector('nav.top')
  const solid = () => nav?.classList.toggle('solid', scrollY > innerHeight * navAt)
  addEventListener('scroll', solid, { passive: true }); solid()

  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { rootMargin: '0px 0px -10% 0px' })
  const watch = root => { if (reduce) return; root.querySelectorAll(revealSelector).forEach(el => { if (!el.classList.contains('in')) { el.classList.add('reveal'); io.observe(el) } }) }
  watch(document)

  // Nav: links to sections on this page follow you as you scroll, so the underline always says where you are.
  const spy = [...document.querySelectorAll('nav.top .links a[href^="#"]')].map(a => [a, document.querySelector(a.hash)]).filter(([, t]) => t)
  if (spy.length) {
    const mark = () => {
      const mid = innerHeight * .4; let cur = null
      for (const [a, t] of spy) { const r = t.getBoundingClientRect(); if (r.top < mid && r.bottom > mid) cur = a }
      spy.forEach(([a]) => a.classList.toggle('on', a === cur))
    }
    addEventListener('scroll', mark, { passive: true }); mark()
  }

  let lenis = null
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.075, smoothWheel: true, anchors: { offset: -80 } })
    if (onScroll) lenis.on('scroll', ({ scroll }) => onScroll(scroll))
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf) }
    requestAnimationFrame(raf)
  } else if (onScroll) addEventListener('scroll', () => onScroll(scrollY), { passive: true })

  // Same-site page links cut to black before leaving; back/forward restores cleanly.
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]')
    if (!a || reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === '_blank') return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || !/\.html$|\/[^.]*$/.test(url.pathname) || (url.pathname === location.pathname && url.search === location.search)) return
    e.preventDefault(); lenis?.stop(); document.body.classList.add('cut')
    setTimeout(() => location.href = url.href, 330)
  })
  addEventListener('pageshow', e => { if (e.persisted) { document.body.classList.remove('cut', 'opening'); lenis?.start() } })

  return { lenis, watch }
}
