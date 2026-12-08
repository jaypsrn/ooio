import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'

export default function AnimatedThemeToggler({ theme, onThemeChange }) {
  const buttonRef = useRef(null)
  const isTransitioningRef = useRef(false)

  const toggleTheme = () => {
    if (isTransitioningRef.current) return

    const root = document.documentElement
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    const applyTheme = () => {
      root.classList.toggle('dark', nextTheme === 'dark')
      onThemeChange(nextTheme)
      try {
        window.localStorage.setItem('theme', nextTheme)
      } catch {
        // The toggle remains available when browser storage is disabled.
      }
    }

    if (
      typeof document.startViewTransition !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      applyTheme()
      return
    }

    const button = buttonRef.current
    if (!button) return

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const { top, left, width, height } = button.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    const maxRadius = Math.hypot(
      Math.max(x, viewportWidth - x),
      Math.max(y, viewportHeight - y),
    )
    const center = `${(x / viewportWidth) * 100}% ${(y / viewportHeight) * 100}%`
    const radius = (maxRadius / (Math.hypot(viewportWidth, viewportHeight) / Math.SQRT2)) * 100
    const clipPaths = [`circle(0% at ${center})`, `circle(${radius}% at ${center})`]
    const duration = 420
    const clearTransition = () => {
      isTransitioningRef.current = false
      delete root.dataset.magicuiThemeVt
      root.style.removeProperty('--magicui-theme-vt-clip-from')
    }

    root.dataset.magicuiThemeVt = 'active'
    root.style.setProperty('--magicui-theme-vt-clip-from', clipPaths[0])
    isTransitioningRef.current = true

    let transition
    try {
      transition = document.startViewTransition(() => flushSync(applyTheme))
    } catch {
      clearTransition()
      if (root.classList.contains('dark') !== (nextTheme === 'dark')) applyTheme()
      return
    }

    transition.finished.finally(clearTransition).catch(() => {})
    transition.ready.then(() => {
      root.animate(
        { clipPath: clipPaths },
        {
          duration,
          easing: 'ease-in-out',
          fill: 'forwards',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    }).catch(() => {})
  }

  const isDark = theme === 'dark'

  return (
    <button
      className="theme-toggle"
      type="button"
      ref={buttonRef}
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {isDark
        ? <Sun aria-hidden="true" size={20} strokeWidth={1.7} />
        : <Moon aria-hidden="true" size={20} strokeWidth={1.7} />}
      <span className="sr-only">{isDark ? 'Switch to light theme' : 'Switch to dark theme'}</span>
    </button>
  )
}
