// Full-page scene pagination: one deliberate wheel gesture or swipe moves one scene.
// A gesture counts once it has travelled far enough, so a brush does nothing. Trackpad momentum
// belongs to the gesture that started it, and a new swipe inside it is recognised because
// momentum only ever slows down. Input during a flight is remembered as one more step and runs
// when the flight lands, so a flight is never retargeted and always covers exactly one scene.
export function nearestStop(stops, position) {
  return stops.reduce((best, value, index) => Math.abs(value - position) < Math.abs(stops[best] - position) ? index : best, 0)
}

const QUIET = 160     // ms without wheel events ends a wheel gesture
const PUSH = 24       // px a wheel gesture travels before it counts
const LONE = 60       // ms: a lone wheel event with nothing after it is a mouse-wheel click
const REVERSE = 12    // px the other way that starts a new gesture rather than being noise
const NEW_SWIPE = .8  // px/ms a new swipe inside momentum must reach
const SWIPE = 36      // px of finger travel that counts while the finger is down
const FLICK = 12, FLICK_SPEED = .25   // px and px/ms: a short, fast flick counts on release

export function createSceneSnap({ getStops, getPosition, animateTo, resizeAnimation, stopAnimation, enabled, ignoreInput, eventTarget = window }) {
  let phase = 'idle', targetIndex = null, settledIndex = nearestStop(getStops(), getPosition())
  let token = 0, settleTimer = 0, queued = 0, wheel = null, touch = null
  const listeners = []
  const listen = (name, fn, options) => {
    eventTarget.addEventListener(name, fn, options)
    listeners.push(() => eventTarget.removeEventListener(name, fn, options))
  }
  const clearSettle = () => { clearTimeout(settleTimer); settleTimer = 0 }
  const allowed = event => enabled() && !ignoreInput(event)

  function cancel() {
    clearSettle()
    token++
    const owned = phase === 'snapping' || phase === 'navigating'
    phase = 'idle'; targetIndex = null; queued = 0; touch = null
    // Momentum still arriving belongs to the gesture just cancelled, so it cannot count again.
    if (wheel) own(wheel)
    if (owned) stopAnimation()
    settledIndex = nearestStop(getStops(), getPosition())
  }

  function move(index, kind = 'snap') {
    clearSettle()
    const stops = getStops()
    index = Math.max(0, Math.min(stops.length - 1, index))
    const target = stops[index], distance = Math.abs(target - getPosition())
    const current = ++token
    targetIndex = index
    phase = kind === 'navigate' ? 'navigating' : 'snapping'
    if (distance <= 1) {
      phase = 'idle'; targetIndex = null; settledIndex = index; queued = 0
      return
    }
    const duration = kind === 'resize' ? 0 : kind === 'navigate' ? undefined : .95
    animateTo(target, { kind, duration, onComplete: () => {
      if (current !== token) return
      phase = 'idle'; targetIndex = null; settledIndex = index
      // Take the step remembered during the flight, outside the scroll library's callback.
      const next = queued
      queued = 0
      if (next) setTimeout(() => { if (current === token && phase === 'idle' && enabled()) move(index + next) }, 0)
    } })
  }

  // A counted gesture moves one scene, or during a flight is remembered as one more step.
  // A gesture the other way cancels a remembered step instead of adding one.
  function step(direction) {
    if (phase === 'idle') move(nearestStop(getStops(), getPosition()) + direction)
    else queued = queued === -direction ? 0 : direction
  }

  // The rest of a counted gesture cannot count again. Only slowing down after this point can arm
  // the new-swipe check below.
  function own(gesture) {
    clearTimeout(gesture.lone)
    gesture.counted = true
    gesture.peak = 0
    gesture.low = Infinity
    gesture.rising = 0
  }

  function count(gesture) {
    own(gesture)
    step(gesture.direction)
  }

  function beginWheel(direction, now, pixels) {
    if (wheel) clearTimeout(wheel.lone)
    const gesture = wheel = { direction, at: now, travel: pixels, reverse: 0, counted: false, lone: 0, recent: [[now, pixels, 16]], peak: pixels / 16, low: Infinity, rising: 0 }
    if (pixels >= PUSH) count(gesture)
    // A single small event with nothing after it is a mouse-wheel click (a slow one on a Mac is
    // about 4px). A trackpad sends a stream instead, which cancels this; lone specks are ignored.
    else if (pixels >= 3) gesture.lone = setTimeout(() => { if (wheel === gesture && !gesture.counted) count(gesture) }, LONE)
  }

  listen('wheel', event => {
    if (!allowed(event) || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return
    event.preventDefault()
    event.stopImmediatePropagation()
    const now = event.timeStamp > 0 ? event.timeStamp : performance.now(), direction = Math.sign(event.deltaY)
    const pixels = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1)
    const gesture = wheel
    if (!gesture || now - gesture.at >= QUIET) { beginWheel(direction, now, pixels); return }
    const interval = Math.min(50, Math.max(8, now - gesture.at))
    gesture.at = now
    if (direction !== gesture.direction) {
      // A little travel the other way is noise at the end of a swipe; more starts a new gesture.
      gesture.reverse += pixels
      if (gesture.reverse >= REVERSE) beginWheel(direction, now, gesture.reverse)
      return
    }
    gesture.reverse = 0
    gesture.travel += pixels
    clearTimeout(gesture.lone)
    // Speed over the last ~100 ms. Each event's travel covers the time since the one before, so
    // events the browser merged while busy do not look like a burst of speed.
    gesture.recent.push([now, pixels, interval])
    while (now - gesture.recent[0][0] > 96) gesture.recent.shift()
    const speed = gesture.recent.reduce((sum, [, p]) => sum + p, 0) / gesture.recent.reduce((sum, [, , i]) => sum + i, 0)
    gesture.peak = Math.max(gesture.peak, speed)
    // Momentum only slows down. Once it is under half its peak, remember how slow it got,
    // including the sharp dip when fingers touch down to swipe again.
    if (speed < gesture.peak / 2) gesture.low = Math.min(gesture.low, speed, pixels / interval < speed / 4 ? pixels / interval : Infinity)
    if (!gesture.counted) { if (gesture.travel >= PUSH) count(gesture) }
    // Speeding up well past that, for two events in a row, is a new swipe.
    else if (speed <= Math.max(NEW_SWIPE, gesture.low * 3)) gesture.rising = 0
    else if (++gesture.rising >= 2) beginWheel(direction, now, pixels)
  }, { passive: false, capture: true })

  // Touch uses the same rules: one swipe, one scene, remembered if a flight is still running.
  listen('touchstart', event => {
    if (!allowed(event) || event.touches.length !== 1) {
      touch = null
      return
    }
    const point = event.touches[0]
    touch = { x: point.clientX, y: point.clientY, dx: 0, dy: 0, counted: false, recent: [[event.timeStamp, point.clientY]] }
  }, { passive: true, capture: true })
  listen('touchmove', event => {
    if (!touch || !allowed(event) || event.touches.length !== 1) return
    const point = event.touches[0]
    touch.dx = point.clientX - touch.x
    touch.dy = point.clientY - touch.y
    if (Math.abs(touch.dy) <= Math.abs(touch.dx)) return
    event.preventDefault()
    event.stopImmediatePropagation()
    touch.recent.push([event.timeStamp, point.clientY])
    while (touch.recent.length > 2 && event.timeStamp - touch.recent[0][0] > 100) touch.recent.shift()
    // Respond as soon as the finger has clearly moved, rather than waiting for it to lift.
    if (!touch.counted && Math.abs(touch.dy) >= SWIPE) {
      touch.counted = true
      step(-Math.sign(touch.dy))
    }
  }, { passive: false, capture: true })
  listen('touchend', () => {
    const ended = touch
    touch = null
    if (!ended || ended.counted || Math.abs(ended.dy) < FLICK || Math.abs(ended.dy) <= Math.abs(ended.dx)) return
    // A short swipe still counts if the finger was moving fast when it lifted.
    const [startTime, startY] = ended.recent[0], [endTime, endY] = ended.recent.at(-1)
    if (Math.abs(endY - startY) / Math.max(16, endTime - startTime) >= FLICK_SPEED) step(-Math.sign(ended.dy))
  }, { passive: true, capture: true })
  listen('touchcancel', () => { touch = null }, { passive: true, capture: true })

  // Scrollbar dragging, browser restoration, and scripted scrolls resolve exactly.
  listen('scroll', () => {
    if (!enabled() || phase !== 'idle' || touch) return
    clearSettle()
    settleTimer = setTimeout(() => {
      if (enabled() && phase === 'idle') move(nearestStop(getStops(), getPosition()))
    }, 180)
  }, { passive: true })

  return {
    navigate(index) { cancel(); if (enabled()) move(index, 'navigate') },
    cancel,
    resume() {
      touch = null
      settledIndex = nearestStop(getStops(), getPosition())
      clearSettle()
      settleTimer = setTimeout(() => { if (enabled() && phase === 'idle') move(settledIndex) }, 80)
    },
    layoutChanged({ previousIndex } = {}) {
      if (!enabled()) return
      const index = targetIndex ?? previousIndex ?? nearestStop(getStops(), getPosition())
      // A renderer can remap its active motion without changing ownership or easing.
      if (phase !== 'idle' && resizeAnimation?.(index) === true) return
      if (phase !== 'idle') { cancel(); move(index, 'navigate') }
      else move(index, 'resize')
    },
    state: () => ({ phase, targetIndex, settledIndex, queued, touchActive: !!touch }),
    destroy() { cancel(); listeners.forEach(remove => remove()) },
  }
}
