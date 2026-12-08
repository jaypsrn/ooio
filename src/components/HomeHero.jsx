import { useRef } from 'react'
import {
  ProgressSlider,
  SliderBtn,
  SliderBtnGroup,
  SliderContent,
  SliderWrapper,
  useProgressSliderContext,
} from './progressive-carousel'

const SLIDES = [
  {
    id: 'residence',
    label: 'Residence',
    image: '/generated-gallery-previews/designs/OOIO/PROJECT-J/EXT FRONT 1.png.1440.webp',
    alt: 'OOIO rendering of a modern single-storey residence',
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    image: '/generated-gallery-previews/designs/OOIO/PROJECT-B/RESTO 1.jpg.1440.webp',
    alt: 'OOIO rendering of a restaurant interior with curved wood chairs',
  },
  {
    id: 'interior',
    label: 'Interior',
    image: '/generated-gallery-previews/designs/OOIO/PROJECT-I/2.jpg.1440.webp',
    alt: 'OOIO rendering of a bright residential dining space',
  },
]

function HeroOverlay() {
  const { active, handleButtonClick } = useProgressSliderContext()
  const touchStart = useRef(null)

  const handleTouchEnd = (event) => {
    if (!touchStart.current) return
    const horizontal = event.changedTouches[0].clientX - touchStart.current.x
    const vertical = event.changedTouches[0].clientY - touchStart.current.y
    touchStart.current = null
    if (Math.abs(horizontal) < 60 || Math.abs(horizontal) <= Math.abs(vertical)) return
    const activeIndex = SLIDES.findIndex((slide) => slide.id === active)
    const nextIndex = (activeIndex + (horizontal < 0 ? 1 : -1) + SLIDES.length) % SLIDES.length
    handleButtonClick(SLIDES[nextIndex].id)
  }

  return (
    <div
      className="home-hero__overlay"
      onTouchStart={(event) => {
        if (event.touches.length === 1 && !event.target.closest('button')) {
          touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
        }
      }}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={() => { touchStart.current = null }}
    >
      <p className="home-hero__eyebrow">OOIO / SELECTED WORK</p>
      <h1 className="home-hero__title">Architectural Design Studio</h1>
      <SliderBtnGroup className="home-hero__controls">
        {SLIDES.map((slide, index) => (
          <SliderBtn
            key={slide.id}
            value={slide.id}
            className="home-hero__button"
            progressBarClass="home-hero__progress"
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <span>{slide.label}</span>
          </SliderBtn>
        ))}
      </SliderBtnGroup>
    </div>
  )
}

export default function HomeHero() {
  return (
    <section className="home-hero" id="top" aria-label="Featured work">
      <ProgressSlider activeSlider={SLIDES[0].id} className="home-hero__slider">
        <SliderContent className="home-hero__slides">
          {SLIDES.map((slide, index) => (
            <SliderWrapper key={slide.id} value={slide.id} className="home-hero__slide">
              <img src={slide.image} alt={slide.alt} loading={index === 0 ? 'eager' : 'lazy'} />
            </SliderWrapper>
          ))}
        </SliderContent>

        <HeroOverlay />
      </ProgressSlider>
    </section>
  )
}
