import { useRef, useState } from 'react'
import { Minus, Plus, ZoomIn, ZoomOut } from 'lucide-react'

const FIT = { scale: 1, x: 0, y: 0 }
const distance = (first, second) => Math.hypot(first.x - second.x, first.y - second.y)
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export default function GalleryImageViewer({ src, alt, onSwipe }) {
  const stageRef = useRef(null)
  const imageRef = useRef(null)
  const pointers = useRef(new Map())
  const gesture = useRef(null)
  const [view, setView] = useState(FIT)

  function updateView(update, animate = false) {
    const stage = stageRef.current
    const image = imageRef.current
    if (!stage || !image) return
    const { offsetWidth, offsetHeight } = image
    const { clientWidth, clientHeight } = stage
    setView((previous) => {
      const next = update(previous)
      const scale = clamp(next.scale, 1, 4)
      if (scale === 1) return animate ? { ...FIT, animate } : FIT
      const maxX = Math.max(0, (offsetWidth * scale - clientWidth) / 2)
      const maxY = Math.max(0, (offsetHeight * scale - clientHeight) / 2)
      return { scale, x: clamp(next.x, -maxX, maxX), y: clamp(next.y, -maxY, maxY), animate }
    })
  }

  function pointerDown(event) {
    if (event.button !== 0 || pointers.current.size >= 2) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = { x: event.clientX, y: event.clientY }
    pointers.current.set(event.pointerId, point)
    if (pointers.current.size === 1) {
      gesture.current = { start: point, swipe: event.pointerType === 'touch' && view.scale === 1 }
    } else {
      gesture.current.swipe = false
    }
  }

  function pointerMove(event) {
    const previous = pointers.current.get(event.pointerId)
    if (!previous) return
    const point = { x: event.clientX, y: event.clientY }
    const dx = point.x - previous.x
    const dy = point.y - previous.y
    pointers.current.set(event.pointerId, point)
    if (pointers.current.size === 2) {
      const other = [...pointers.current.entries()].find(([id]) => id !== event.pointerId)[1]
      const ratio = distance(point, other) / Math.max(1, distance(previous, other))
      updateView((current) => ({ scale: current.scale * ratio, x: current.x + dx / 2, y: current.y + dy / 2 }))
    } else if (!gesture.current.swipe) {
      updateView((current) => ({ ...current, x: current.x + dx, y: current.y + dy }))
    }
  }

  function endPointer(event) {
    if (!pointers.current.delete(event.pointerId)) return
    if (pointers.current.size) return
    const { start, swipe } = gesture.current
    gesture.current = null
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (event.type === 'pointerup' && swipe && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      onSwipe(dx < 0 ? 1 : -1)
    }
  }

  function toggleZoom() {
    updateView(({ scale }) => scale === 1 ? { ...FIT, scale: 2 } : FIT, true)
  }

  return (
    <div className="gallery-viewer">
      <div
        className="gallery-lightbox__image"
        ref={stageRef}
        data-zoomed={view.scale > 1}
        tabIndex={view.scale > 1 ? 0 : undefined}
        role="region"
        aria-label={view.scale > 1 ? 'Zoomed photograph. Hold Shift and use the arrow keys to pan.' : 'Photograph'}
        onKeyDown={(event) => {
          const offsets = { ArrowLeft: [48, 0], ArrowRight: [-48, 0], ArrowUp: [0, 48], ArrowDown: [0, -48] }
          if (view.scale === 1 || !event.shiftKey || !Object.hasOwn(offsets, event.key)) return
          event.preventDefault()
          event.stopPropagation()
          const [dx, dy] = offsets[event.key]
          updateView((current) => ({ ...current, x: current.x + dx, y: current.y + dy }))
        }}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onLostPointerCapture={endPointer}
        onDoubleClick={toggleZoom}
      >
        <img
          ref={imageRef}
          src={src}
          alt={alt}
          draggable="false"
          data-zoom-transition={view.animate || undefined}
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        />
      </div>
      <div className="gallery-viewer__controls" role="group" aria-label="Image zoom">
        <button type="button" aria-label="Zoom out" aria-disabled={view.scale === 1}
          onClick={() => updateView((current) => ({ ...current, scale: current.scale - 0.5 }))}>
          <Minus size={18} aria-hidden="true" />
        </button>
        <output aria-label="Zoom level">{Math.round(view.scale * 100)}%</output>
        <button type="button" aria-label="Zoom in" aria-disabled={view.scale === 4}
          onClick={() => updateView((current) => ({ ...current, scale: current.scale + 0.5 }))}>
          <Plus size={18} aria-hidden="true" />
        </button>
        <button type="button" aria-label={view.scale === 1 ? 'Zoom to 200%' : 'Fit image'} onClick={toggleZoom}>
          {view.scale === 1 ? <ZoomIn size={18} aria-hidden="true" /> : <ZoomOut size={18} aria-hidden="true" />}
        </button>
      </div>
    </div>
  )
}
