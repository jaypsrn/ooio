import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { Download, X } from 'lucide-react'
import { InteractiveHoverButton } from './ui/interactive-hover-button'

export default function ArchitectProfile({ architect, sourceRect, trigger, onClose }) {
  const dialogRef = useRef(null)
  const backdropRef = useRef(null)
  const mediaRef = useRef(null)
  const flightRef = useRef(null)
  const timelineRef = useRef(null)
  const finishRef = useRef(null)
  const closingRef = useRef(false)
  const photo = architect.portraitImage || architect.cardImage
  const isMirrored = architect.mediaSide === 'left'

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const backdrop = backdropRef.current
    const media = mediaRef.current
    const flight = flightRef.current
    const details = dialog.querySelectorAll('.architect-profile__reveal')
    const previousOverflow = document.body.style.overflow
    const previousScroll = window.scrollY
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    dialog.showModal()
    dialog.querySelector('.architect-profile__close').focus({ preventScroll: true })
    document.body.style.overflow = 'hidden'

    const { left, top, width, height } = media.getBoundingClientRect()
    finishRef.current = () => {
      dialog.close()
      document.body.style.overflow = previousOverflow
      window.scrollTo({ top: previousScroll, behavior: 'instant' })
      if (trigger.isConnected) trigger.focus({ preventScroll: true })
      onClose()
    }

    if (reducedMotion) {
      gsap.set(backdrop, { opacity: 1 })
      gsap.set(media, { autoAlpha: 1 })
      gsap.set(flight, { left, top, width, height, autoAlpha: 1 })
      flight.classList.add('architect-profile__flight--arrived')
      gsap.set(details, { autoAlpha: 1, x: 0 })
    } else {
      gsap.set(backdrop, { opacity: 0 })
      gsap.set(media, { autoAlpha: 0 })
      gsap.set(details, { autoAlpha: 0, x: isMirrored ? 24 : -24 })
      gsap.set(flight, { ...sourceRect, autoAlpha: 1 })

      timelineRef.current = gsap.timeline({
        onComplete: () => {
          gsap.set(media, { autoAlpha: 1 })
          flight.classList.add('architect-profile__flight--arrived')
        },
      })
        .to(backdrop, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0)
        .to(flight, { left, top, width, height, duration: 0.85, ease: 'power3.inOut' }, 0.05)
        .to(details, { autoAlpha: 1, x: 0, duration: 0.45, stagger: 0.08, ease: 'power3.out' }, 0.55)
    }

    return () => {
      timelineRef.current?.kill()
      if (dialog.open) dialog.close()
      document.body.style.overflow = previousOverflow
    }
  }, [architect, isMirrored, onClose, sourceRect, trigger])

  const closeProfile = () => {
    if (closingRef.current) return
    closingRef.current = true
    const dialog = dialogRef.current
    const flight = flightRef.current
    const media = mediaRef.current
    const backdrop = backdropRef.current
    const details = dialog.querySelectorAll('.architect-profile__reveal')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    timelineRef.current?.kill()
    if (reducedMotion) {
      finishRef.current()
      return
    }

    if (getComputedStyle(media).visibility !== 'hidden') {
      const { left, top, width, height } = media.getBoundingClientRect()
      gsap.set(flight, { left, top, width, height, autoAlpha: 1 })
    } else {
      gsap.set(flight, { autoAlpha: 1 })
    }
    flight.classList.remove('architect-profile__flight--arrived')
    gsap.set(media, { autoAlpha: 0 })

    const currentPortrait = trigger.closest('.team-card')?.querySelector('.team-card__portrait')
    const { left, top, width, height } = currentPortrait?.getBoundingClientRect() ?? sourceRect

    timelineRef.current = gsap.timeline({ onComplete: () => finishRef.current() })
      .to(details, { autoAlpha: 0, x: isMirrored ? 16 : -16, duration: 0.22, stagger: 0.04 }, 0)
      .to(flight, { left, top, width, height, duration: 0.75, ease: 'power3.inOut' }, 0)
      .to(backdrop, { opacity: 0, duration: 0.38, ease: 'power2.out' }, 0.25)
  }

  return (
    <dialog
      ref={dialogRef}
      className={`architect-profile${isMirrored ? ' architect-profile--media-left' : ''}`}
      data-lenis-prevent
      tabIndex={-1}
      aria-modal="true"
      aria-labelledby={`${architect.id}-profile-title`}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        const controls = [...event.currentTarget.querySelectorAll('a[href], button:not([disabled])')]
          .filter((element) => getComputedStyle(element).visibility !== 'hidden')
        const first = controls[0]
        const last = controls.at(-1)
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }}
      onCancel={(event) => { event.preventDefault(); closeProfile() }}
      onClick={(event) => { if (event.target === dialogRef.current) closeProfile() }}
    >
      <div ref={backdropRef} className="architect-profile__backdrop" onClick={closeProfile} />
      <div className="architect-profile__panel">
        <div className="architect-profile__info">
          <div className="architect-profile__identity architect-profile__reveal">
            <p className="architect-profile__eyebrow">Behind the Lines / Lead Architect</p>
            <h2 id={`${architect.id}-profile-title`}>{architect.name}</h2>
            <p className="architect-profile__role">{architect.role}</p>
            <p className="architect-profile__biography">{architect.biography}</p>
          </div>
          <p className="architect-profile__description architect-profile__reveal">{architect.description}</p>
          {architect.cvUrl && (
            <InteractiveHoverButton className="architect-profile__download architect-profile__reveal" href={architect.cvUrl} download>
              <Download size={18} aria-hidden="true" /> Download CV
            </InteractiveHoverButton>
          )}
        </div>
        <div ref={mediaRef} className="architect-profile__media">
          {photo ? (
            <img src={photo} alt={`${architect.name} portrait`} style={{ objectPosition: architect.imagePosition }} />
          ) : (
            <span className="architect-profile__placeholder" role="img" aria-label={`${architect.name} portrait pending`}>
              Portrait forthcoming
            </span>
          )}
        </div>
      </div>
      <div ref={flightRef} className="architect-profile__flight">
        <div className="architect-profile__flight-visual" aria-hidden="true">
          {photo ? <img src={photo} alt="" style={{ objectPosition: architect.imagePosition }} /> : <span>Portrait forthcoming</span>}
        </div>
        <button className="architect-profile__close" type="button" onClick={closeProfile} aria-label="Close architect profile">
          <X size={24} aria-hidden="true" />
        </button>
      </div>
    </dialog>
  )
}
