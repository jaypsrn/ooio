import { useEffect, useLayoutEffect, useState } from 'react'
import gsap from 'gsap'
import { Observer } from 'gsap/Observer'

gsap.registerPlugin(Observer)

const GESTURE_PAUSE_MS = 260
const RELEASE_DELAY_MS = 180

export default function PresentationScroll({ children, enabled, onSectionChange }) {
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useLayoutEffect(() => {
    if (!enabled || reducedMotion) return undefined

    const stage = document.querySelector('.presentation')
    const track = stage.querySelector('.presentation__track')
    const sections = [...track.children].filter((child) => child.matches('section'))
    const findSection = (id) => sections.findIndex((section) =>
      section.id === id || section.contains(document.getElementById(id)),
    )
    const previousOverflow = document.documentElement.style.overflow
    const initialId = window.location.hash.slice(1)
    let index = Math.max(0, findSection(initialId))
    let locked = false
    let animating = false
    let gestureActive = false
    let gestureConsumed = false
    let startingScroll = 0
    let startingMax = 0
    let gestureTimer
    let releaseTimer
    let tween

    document.documentElement.style.overflow = 'hidden'

    const isSuspended = () =>
      ['builds', 'designs'].includes(window.location.hash.slice(1).split('/')[0]) ||
      document.querySelector('.site-preloader, [aria-busy="true"], dialog[open], header button[aria-expanded="true"]')

    const announce = () => onSectionChange(sections[index].id)

    const tryRelease = () => {
      clearTimeout(releaseTimer)
      if (animating || gestureActive) return
      releaseTimer = setTimeout(() => {
        if (!animating && !gestureActive) locked = false
      }, RELEASE_DELAY_MS)
    }

    const beginGesture = () => {
      if (isSuspended()) return
      if (!gestureActive) {
        const section = sections[index]
        startingScroll = section.scrollTop
        startingMax = section.scrollHeight - section.clientHeight
        gestureActive = true
        gestureConsumed = false
      }
      clearTimeout(gestureTimer)
      gestureTimer = setTimeout(() => {
        gestureActive = false
        gestureConsumed = false
        tryRelease()
      }, GESTURE_PAUSE_MS)
    }

    const goTo = (nextIndex, animate = false) => {
      if (nextIndex < 0 || nextIndex >= sections.length) return
      tween?.kill()
      index = nextIndex
      const destination = -index * stage.clientHeight
      announce()
      if (animate) {
        locked = true
        animating = true
        tween = gsap.to(track, {
          y: destination,
          duration: 1,
          ease: 'power3.inOut',
          onComplete: () => {
            animating = false
            tryRelease()
          },
        })
      } else {
        animating = false
        locked = false
        gsap.set(track, { y: destination })
      }
    }

    const step = (direction) => {
      if (isSuspended()) return
      beginGesture()
      if (locked || gestureConsumed) return
      gestureConsumed = true
      if (direction > 0 && startingScroll < startingMax - 2) return
      if (direction < 0 && startingScroll > 2) return
      goTo(index + direction, true)
    }

    const onWheelInput = (event) => {
      if (event.ctrlKey || event.metaKey || isSuspended()) return
      event.preventDefault()
      beginGesture()
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        gestureConsumed = true
        return
      }
      if (locked || gestureConsumed) return
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1
      sections[index].scrollTop += event.deltaY * scale
    }
    stage.addEventListener('wheel', onWheelInput, { capture: true, passive: false })
    const wheel = Observer.create({
      target: stage,
      type: 'wheel',
      wheelSpeed: -1,
      tolerance: 14,
      ignoreCheck: (event) => event.ctrlKey || event.metaKey,
      onUp: () => step(1),
      onDown: () => step(-1),
    })
    const touch = Observer.create({
      target: stage,
      type: 'touch',
      lockAxis: true,
      tolerance: 60,
      onPress: beginGesture,
      onUp: () => step(1),
      onDown: () => step(-1),
    })

    const navigateToHash = () => {
      const id = window.location.hash.slice(1)
      const targetIndex = findSection(id)
      if (targetIndex >= 0) {
        goTo(targetIndex)
        const target = document.getElementById(id)
        if (target !== sections[targetIndex]) {
          const section = sections[targetIndex]
          section.scrollTop += target.getBoundingClientRect().top - section.getBoundingClientRect().top
        }
      }
    }
    const onKeyDown = (event) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || isSuspended()) return
      if (event.target.closest('a, button, input, select, textarea, [contenteditable="true"]')) return
      const direction = {
        ArrowDown: 1,
        PageDown: 1,
        ArrowUp: -1,
        PageUp: -1,
        ' ': event.shiftKey ? -1 : 1,
      }[event.key]
      if (direction === undefined && event.key !== 'Home' && event.key !== 'End') return
      event.preventDefault()
      if (locked) return
      goTo(event.key === 'Home' ? 0 : event.key === 'End' ? sections.length - 1 : index + direction, true)
    }
    const onFocus = (event) => {
      if (isSuspended()) return
      const focusedSection = event.target.closest('section')
      const focusedIndex = sections.indexOf(focusedSection)
      if (focusedIndex >= 0 && focusedIndex !== index) goTo(focusedIndex)
    }
    const align = () => {
      tween?.kill()
      animating = false
      gsap.set(track, { y: -index * stage.clientHeight })
      tryRelease()
    }
    const resize = new ResizeObserver(align)
    resize.observe(stage)
    window.addEventListener('hashchange', navigateToHash)
    window.addEventListener('presentation:navigate', navigateToHash)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('focusin', onFocus)
    align()
    announce()

    return () => {
      wheel.kill()
      touch.kill()
      resize.disconnect()
      stage.removeEventListener('wheel', onWheelInput, true)
      tween?.kill()
      clearTimeout(gestureTimer)
      clearTimeout(releaseTimer)
      window.removeEventListener('hashchange', navigateToHash)
      window.removeEventListener('presentation:navigate', navigateToHash)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('focusin', onFocus)
      document.documentElement.style.overflow = previousOverflow
      gsap.set(track, { clearProps: 'transform' })
    }
  }, [enabled, reducedMotion, onSectionChange])

  return (
    <main className="presentation" id="main-content">
      <div className="presentation__track">{children}</div>
    </main>
  )
}
