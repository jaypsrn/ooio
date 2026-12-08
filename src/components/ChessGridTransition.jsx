import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'

const DEFAULT_GRID_SIZE = 8
const OVERLAP = 2
const REDUCED_MOTION_FADE = 0.2

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect

function prefersReducedMotion() {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
}

function clampNumber(value, min, max, fallback) {
  const next = Number(value)
  if (!Number.isFinite(next)) return fallback
  return Math.min(max, Math.max(min, next))
}

function getLayout() {
  const width = window.innerWidth
  if (width <= 639) return 'mobile'
  if (width <= 1025) return 'tablet'
  return 'desktop'
}

export default function ChessGridTransition({
  transitionKey,
  children,
  duration = 0.65,
  gridSize = DEFAULT_GRID_SIZE,
  color = '#000000',
  onCover,
  onComplete,
  className = '',
}) {
  const wrapperRef = useRef(null)
  const gridRef = useRef(null)
  const timelineRef = useRef(null)
  const coveringRef = useRef(false)
  const revealedRevisionRef = useRef(0)
  const latestRef = useRef({ transitionKey, onCover, onComplete })

  const [view, setView] = useState({ key: transitionKey, revision: 0 })
  const [shownChildren, setShownChildren] = useState(children)
  const [layout, setLayout] = useState('desktop')
  const [mounted, setMounted] = useState(false)

  const safeDuration = clampNumber(duration, 0.25, 3, 0.65)
  const cols = Math.round(clampNumber(gridSize, 4, 16, DEFAULT_GRID_SIZE))
  const rows = layout === 'mobile'
    ? Math.max(4, Math.round(cols * 1.125))
    : layout === 'tablet'
      ? Math.max(4, Math.round(cols * 1.25))
      : Math.max(2, Math.round(cols * 0.5))
  const widthScale = layout === 'mobile' ? 1.6 : 1
  const isLeaving = transitionKey !== view.key

  if (!isLeaving && shownChildren !== children) setShownChildren(children)

  useIsomorphicLayoutEffect(() => {
    latestRef.current = { transitionKey, onCover, onComplete }
  }, [transitionKey, onCover, onComplete])

  useEffect(() => {
    const update = () => setLayout(getLayout())
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const buildAnimation = useCallback((timeline, direction) => {
    const cells = Array.from(gridRef.current?.children ?? [])

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cell = cells[row * cols + col]
        if (!cell) continue

        const delay = row * 0.06 + col * 0.06

        if (direction === 1) {
          timeline.fromTo(
            cell,
            { xPercent: (cols - col + 1) * 100 },
            { xPercent: 0, duration: 0.65 * safeDuration, ease: 'power2.out' },
            delay,
          )
        } else {
          timeline.to(
            cell,
            { xPercent: -(col + 2) * 100, duration: 0.65 * safeDuration, ease: 'power2.in' },
            delay,
          )
        }
      }
    }
  }, [cols, rows, safeDuration])

  useIsomorphicLayoutEffect(() => {
    Array.from(gridRef.current?.children ?? []).forEach((cell, index) => {
      gsap.set(cell, { xPercent: -((index % cols) + 2) * 100 })
    })
    setMounted(true)
  }, [cols, rows])

  useEffect(() => {
    if (transitionKey === view.key || coveringRef.current) return

    coveringRef.current = true
    timelineRef.current?.kill()

    const timeline = gsap.timeline({
      onComplete: () => {
        coveringRef.current = false
        latestRef.current.onCover?.()
        setView((current) => ({
          key: latestRef.current.transitionKey,
          revision: current.revision + 1,
        }))
      },
    })
    timelineRef.current = timeline

    if (prefersReducedMotion()) {
      timeline.to(wrapperRef.current, { opacity: 0, duration: REDUCED_MOTION_FADE, ease: 'power1.out' }, 0)
      return
    }

    buildAnimation(timeline, 1)
  }, [transitionKey, view.key, safeDuration, buildAnimation])

  useIsomorphicLayoutEffect(() => {
    if (view.revision === revealedRevisionRef.current) return
    revealedRevisionRef.current = view.revision
    timelineRef.current?.kill()

    const wrapper = wrapperRef.current
    if (wrapper && (!document.activeElement || document.activeElement === document.body)) {
      wrapper.focus({ preventScroll: true })
    }

    const timeline = gsap.timeline({
      onComplete: () => latestRef.current.onComplete?.(),
    })
    timelineRef.current = timeline

    if (prefersReducedMotion()) {
      timeline.to(wrapper, {
        opacity: 1,
        duration: REDUCED_MOTION_FADE,
        ease: 'power1.out',
        clearProps: 'opacity',
      }, 0)
      return
    }

    buildAnimation(timeline, -1)
  }, [view.revision, safeDuration, buildAnimation])

  useEffect(() => () => {
    timelineRef.current?.kill()
  }, [])

  return (
    <div className={`relative min-h-screen w-full ${className}`.trim()}>
      <div
        ref={gridRef}
        aria-hidden="true"
        style={{ zIndex: 990 }}
        className={`pointer-events-none fixed inset-0 overflow-hidden ${mounted ? 'opacity-100' : 'opacity-0'}`}
      >
        {Array.from({ length: cols * rows }, (_, index) => {
          const col = index % cols
          const row = Math.floor(index / cols)

          return (
            <span
              key={index}
              style={{
                backgroundColor: color,
                width: `calc(100% / ${cols} * ${widthScale} + ${OVERLAP}px)`,
                height: `calc(100% / ${rows} + ${OVERLAP}px)`,
                left: `calc(${col} * 100% / ${cols} * ${widthScale} - ${OVERLAP / 2}px)`,
                top: `calc(${row} * 100% / ${rows} - ${OVERLAP / 2}px)`,
              }}
              className="absolute"
            />
          )
        })}
      </div>

      <div
        ref={wrapperRef}
        tabIndex={-1}
        aria-busy={isLeaving || undefined}
        className="relative min-h-screen w-full outline-none"
      >
        {isLeaving ? shownChildren : children}
      </div>
    </div>
  )
}
