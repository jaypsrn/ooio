import { useEffect, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import './RapidImageHoverMenu.css'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const lerp = (start, end, amount) => start + (end - start) * amount
const map = (value, fromMin, fromMax, toMin, toMax) => (
  toMin + ((value - fromMin) / (fromMax - fromMin)) * (toMax - toMin)
)

export default function RapidImageHoverMenu({ items }) {
  const itemRefs = useRef([])
  const cursorRef = useRef(null)
  const activeItemRef = useRef(null)
  const renderRef = useRef(null)
  const pointerRef = useRef({
    x: 0,
    y: 0,
    previousX: 0,
    previousY: 0,
    directionX: 0,
    imageX: 0,
    imageY: 0,
    rotation: 0,
    brightness: 1,
    cursorX: 0,
    cursorY: 0,
    firstFrame: true,
    hasPosition: false,
  })

  useLayoutEffect(() => {
    const titles = itemRefs.current
      .filter(Boolean)
      .map((item) => item.querySelector('.rapid-image-hover-menu__title-inner'))
    const entrance = gsap.fromTo(titles, { yPercent: 100 }, {
      yPercent: 0,
      duration: 1.2,
      ease: 'expo.out',
      stagger: 0.06,
    })

    return () => entrance.kill()
  }, [items])

  useEffect(() => {
    const cursor = cursorRef.current
    const itemElements = itemRefs.current
    if (!cursor) return undefined

    const render = () => {
      const item = activeItemRef.current
      if (!item) return

      const reveal = item.querySelector('.rapid-image-hover-menu__reveal')
      if (!reveal) return

      const bounds = reveal.offsetParent?.getBoundingClientRect()
      const pointer = pointerRef.current
      const targetX = pointer.x - (bounds?.left ?? 0) - reveal.offsetWidth / 2
      const targetY = pointer.y - (bounds?.top ?? 0) - reveal.offsetHeight / 2
      const mouseDistanceX = clamp(Math.abs(pointer.previousX - pointer.x), 0, 100)
      const targetRotation = pointer.firstFrame
        ? 0
        : map(mouseDistanceX, 0, 100, 0, pointer.directionX < 0 ? 60 : -60)
      const targetBrightness = pointer.firstFrame
        ? 1
        : map(mouseDistanceX, 0, 100, 1, 4)

      pointer.imageX = pointer.firstFrame ? targetX : lerp(pointer.imageX, targetX, 0.08)
      pointer.imageY = pointer.firstFrame ? targetY : lerp(pointer.imageY, targetY, 0.08)
      pointer.rotation = pointer.firstFrame ? 0 : lerp(pointer.rotation, targetRotation, 0.08)
      pointer.brightness = pointer.firstFrame
        ? 1
        : lerp(pointer.brightness, targetBrightness, 0.08)
      pointer.cursorX = lerp(pointer.cursorX, pointer.x - (bounds?.left ?? 0) - 40, 0.2)
      pointer.cursorY = lerp(pointer.cursorY, pointer.y - (bounds?.top ?? 0) - 40, 0.2)
      pointer.previousX = pointer.x
      pointer.previousY = pointer.y
      pointer.firstFrame = false

      gsap.set(reveal, {
        x: pointer.imageX,
        y: pointer.imageY,
        rotation: pointer.rotation,
        filter: `brightness(${pointer.brightness})`,
      })
      gsap.set(cursor, { x: pointer.cursorX, y: pointer.cursorY })
    }

    renderRef.current = render

    return () => {
      renderRef.current = null
      gsap.ticker.remove(render)
      gsap.killTweensOf(cursor)
      itemElements.forEach((item) => {
        if (!item) return
        gsap.killTweensOf(item)
        gsap.killTweensOf(item.querySelector('.rapid-image-hover-menu__reveal'))
        gsap.killTweensOf(item.querySelector('.rapid-image-hover-menu__inner'))
        gsap.killTweensOf(item.querySelector('.rapid-image-hover-menu__image'))
      })
    }
  }, [])

  const canHover = (event) => (
    event.pointerType !== 'touch' && window.matchMedia('(hover: hover)').matches
  )

  const movePointer = (event) => {
    if (!canHover(event)) return

    const pointer = pointerRef.current
    pointer.directionX = pointer.x - event.clientX
    pointer.x = event.clientX
    pointer.y = event.clientY
  }

  const showImage = (index, event) => {
    if (!canHover(event)) return

    const item = itemRefs.current[index]
    if (!item) return

    const reveal = item.querySelector('.rapid-image-hover-menu__reveal')
    const inner = item.querySelector('.rapid-image-hover-menu__inner')
    const image = item.querySelector('.rapid-image-hover-menu__image')
    const cursor = cursorRef.current
    const pointer = pointerRef.current
    const directionX = pointer.hasPosition ? pointer.x - event.clientX : 0

    pointer.directionX = directionX
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.previousX = event.clientX
    pointer.previousY = event.clientY
    pointer.firstFrame = true
    pointer.hasPosition = true
    activeItemRef.current = item

    gsap.killTweensOf(item)
    gsap.killTweensOf(reveal)
    gsap.killTweensOf(inner)
    gsap.killTweensOf(image)
    gsap.killTweensOf(cursor)
    gsap.set(item, { zIndex: items.length })
    gsap.set(reveal, { opacity: 1 })

    const fromInnerX = directionX < 0 ? '-100%' : '100%'
    const fromImageX = directionX < 0 ? '100%' : '-100%'
    gsap.timeline()
      .fromTo(inner, { x: fromInnerX }, { x: '0%', duration: 0.1, ease: 'sine.out' })
      .fromTo(image, { x: fromImageX }, { x: '0%', duration: 0.1, ease: 'sine.out' }, 0)

    gsap.to(cursor, { opacity: 1, duration: 0.2, overwrite: true })
    if (renderRef.current) gsap.ticker.add(renderRef.current)
  }

  const hideImage = (index) => {
    const item = itemRefs.current[index]
    if (!item || activeItemRef.current !== item) return

    const reveal = item.querySelector('.rapid-image-hover-menu__reveal')
    const inner = item.querySelector('.rapid-image-hover-menu__inner')
    const image = item.querySelector('.rapid-image-hover-menu__image')
    const cursor = cursorRef.current
    const directionX = pointerRef.current.directionX

    activeItemRef.current = null
    if (renderRef.current) gsap.ticker.remove(renderRef.current)

    gsap.killTweensOf(inner)
    gsap.killTweensOf(image)
    gsap.killTweensOf(cursor)
    gsap.timeline({
      onStart: () => gsap.set(item, { zIndex: 1 }),
      onComplete: () => gsap.set(reveal, { opacity: 0 }),
    })
      .to(inner, {
        x: directionX < 0 ? '100%' : '-100%',
          duration: 0.1,
        ease: 'sine.out',
      })
      .to(image, {
        x: directionX < 0 ? '-100%' : '100%',
          duration: 0.1,
        ease: 'sine.out',
      }, 0)

    gsap.to(cursor, { opacity: 0, duration: 0.2, overwrite: true })
  }

  return (
    <div className="services__grid rapid-image-hover-menu">
      {items.map((item, index) => (
        <article
          className="services__item rapid-image-hover-menu__item"
          key={item.title}
          onPointerEnter={(event) => showImage(index, event)}
          onPointerLeave={() => hideImage(index)}
          onPointerMove={movePointer}
          ref={(element) => { itemRefs.current[index] = element }}
        >
          <span aria-hidden="true" className="rapid-image-hover-menu__counter">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="rapid-image-hover-menu__title">
            <span className="rapid-image-hover-menu__title-inner">{item.title}</span>
          </h3>
          {item.items.length > 0 && (
            <ul className="rapid-image-hover-menu__details">
              {item.items.map((detail) => <li key={detail}>{detail}</li>)}
            </ul>
          )}
          <div aria-hidden="true" className="rapid-image-hover-menu__reveal">
            <div className="rapid-image-hover-menu__inner">
              <img
                alt=""
                className="rapid-image-hover-menu__image"
                decoding="async"
                draggable="false"
                fetchPriority="high"
                height="420"
                loading="eager"
                src={item.image}
                width="300"
              />
            </div>
          </div>
        </article>
      ))}
      <svg aria-hidden="true" className="rapid-image-hover-menu__cursor" ref={cursorRef} viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="20" />
      </svg>
    </div>
  )
}
