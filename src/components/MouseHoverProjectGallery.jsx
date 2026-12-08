import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { PROJECTS } from '../generatedGallery'
import styles from './MouseHoverProjectGallery.module.css'

const buildProject = PROJECTS.find((project) => project.category === 'build' && project.folder.toLowerCase() === 'rio tower')
const designProject = PROJECTS.find((project) => project.category === 'design' && project.folder.toLowerCase() === 'ooio/project-b')
const getHoverImage = (image) => image?.thumbnailSrc ?? image?.previewSrc ?? image?.src
const buildImage = getHoverImage(buildProject?.images.find((image) => image.fileName.toLowerCase() === '20240712_091849558_ios.heic.jpg'))
  ?? getHoverImage(buildProject?.images.find((image) => image.fileName.toLowerCase() === '20240712_091849558_ios.heic'))
  ?? getHoverImage(buildProject?.images[0])
const designImage = getHoverImage(designProject?.images.find((image) => image.fileName.toLowerCase() === 'picture wall.jpg'))
  ?? getHoverImage(designProject?.images[0])
const projects = [
  { title: 'BUILDS', href: '#builds', image: buildImage, description: 'CONSTRUCTION & DELIVERY' },
  { title: 'DESIGNS', href: '#designs', image: designImage, description: 'PLANNING & VISUALISATION' },
]

export default function MouseHoverProjectGallery() {
  const galleryRef = useRef(null)
  const previewRef = useRef(null)
  const cursorRef = useRef(null)
  const activeIndexRef = useRef(null)
  const movePreviewRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(null)

  const setActive = (index) => {
    activeIndexRef.current = index
    setActiveIndex(index)
  }

  useEffect(() => {
    const preview = previewRef.current
    const cursor = cursorRef.current
    const moveDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.45
    const movePreviewX = gsap.quickTo(preview, 'left', { duration: moveDuration, ease: 'power3' })
    const movePreviewY = gsap.quickTo(preview, 'top', { duration: moveDuration, ease: 'power3' })
    const moveCursorX = gsap.quickTo(cursor, 'left', { duration: moveDuration * 0.67, ease: 'power3' })
    const moveCursorY = gsap.quickTo(cursor, 'top', { duration: moveDuration * 0.67, ease: 'power3' })

    const moveTo = (clientX, clientY) => {
      const halfWidth = Math.min(200, window.innerWidth * 0.4)
      const halfHeight = halfWidth * 0.75
      const x = Math.min(Math.max(clientX, halfWidth), window.innerWidth - halfWidth)
      const y = Math.min(Math.max(clientY, halfHeight), window.innerHeight - halfHeight)
      movePreviewX(x)
      movePreviewY(y)
      moveCursorX(x)
      moveCursorY(y)
    }
    movePreviewRef.current = moveTo

    const handlePointerMove = (event) => {
      if (event.pointerType === 'mouse' && activeIndexRef.current !== null) {
        moveTo(event.clientX, event.clientY)
      }
    }
    window.addEventListener('pointermove', handlePointerMove, { passive: true })

    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      movePreviewRef.current = null
      gsap.killTweensOf([preview, cursor])
    }
  }, [])

  return (
    <nav
      ref={galleryRef}
      className={styles.gallery}
      aria-label="Explore builds and design projects"
      onPointerLeave={() => {
        if (!galleryRef.current?.contains(document.activeElement)) setActive(null)
      }}
    >
      <ul className={styles.list}>
        {projects.map((project, index) => (
          <li className={styles.row} key={project.title}>
            <a
              className={styles.link}
              href={project.href}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse') return
                setActive(index)
                movePreviewRef.current?.(event.clientX, event.clientY)
              }}
              onFocus={(event) => {
                setActive(index)
                const bounds = event.currentTarget.getBoundingClientRect()
                movePreviewRef.current?.(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2)
              }}
              onBlur={(event) => {
                if (!galleryRef.current?.contains(event.relatedTarget)) setActive(null)
              }}
            >
              <span className={styles.title}>{project.title}</span>
              <span className={styles.description}>{project.description}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className={`${styles.preview} ${activeIndex !== null ? styles.isActive : ''}`} ref={previewRef} aria-hidden="true">
        <div className={styles.previewSlider} style={{ top: `${(activeIndex ?? 0) * -100}%` }}>
          {projects.map((project) => (
            <div className={styles.previewSlide} key={project.title}>
              <img src={project.image} alt="" />
            </div>
          ))}
        </div>
      </div>
      <div className={`${styles.cursorLabel} ${activeIndex !== null ? styles.isActive : ''}`} ref={cursorRef} aria-hidden="true">
        View
      </div>
    </nav>
  )
}
