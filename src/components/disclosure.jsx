import { useId, useState } from 'react'
import { PROJECTS } from '../generatedGallery'
import './disclosure.css'

const getProjectImage = (project, preferredFileName) => {
  const image = project?.images.find(
    (candidate) => candidate.fileName.toLowerCase() === preferredFileName.toLowerCase(),
  ) ?? project?.images[0]

  return image?.previewSrc ?? image?.thumbnailSrc ?? image?.src ?? ''
}

const buildProject = PROJECTS.find(
  (project) => project.category === 'build' && project.folder.toLowerCase() === 'rio tower',
)
const designProject = PROJECTS.find(
  (project) => project.category === 'design' && project.folder.toLowerCase() === 'ooio/project-b',
)

const categories = [
  {
    title: 'BUILDS',
    href: '#builds',
    image: getProjectImage(buildProject, '20240712_091849558_ios.heic.jpg'),
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer euismod, nisl at convallis posuere, erat erat luctus nibh, vitae aliquam velit justo id arcu.',
  },
  {
    title: 'DESIGN',
    href: '#designs',
    image: getProjectImage(designProject, 'picture wall.jpg'),
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Mauris at tincidunt neque.',
  },
]

export function DisclosureCard({ title, href, image, description }) {
  const [isHovered, setIsHovered] = useState(false)
  const [hasKeyboardFocus, setHasKeyboardFocus] = useState(false)
  const [isTouchOpen, setIsTouchOpen] = useState(false)
  const isOpen = isHovered || hasKeyboardFocus || isTouchOpen
  const titleId = useId()
  const detailsId = useId()

  return (
    <article
      aria-labelledby={titleId}
      className={`disclosure-card${isOpen ? ' is-open' : ''}`}
      tabIndex={0}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') setIsHovered(true)
      }}
      onPointerLeave={() => setIsHovered(false)}
      onPointerUp={(event) => {
        if (event.pointerType === 'touch') setIsTouchOpen((open) => !open)
      }}
      onFocusCapture={(event) => {
        if (event.target.matches(':focus-visible')) setHasKeyboardFocus(true)
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasKeyboardFocus(false)
      }}
    >
      <div
        aria-hidden="true"
        className="disclosure-card__media"
      >
        {image && <img src={image} alt="" className="disclosure-card__image" />}
      </div>

      <h2
        className="disclosure-card__title"
        id={titleId}
      >
        <span>{title}</span>
        <span className="disclosure-card__indicator" aria-hidden="true">{isOpen ? '−' : '+'}</span>
      </h2>

      <div
        aria-hidden={!isOpen}
        className="disclosure-card__panel"
        id={detailsId}
        inert={!isOpen}
      >
        <div className="disclosure-card__content">
          <p>{description}</p>
          <a className="disclosure-card__link" href={href}>VIEW PROJECTS</a>
        </div>
      </div>
    </article>
  )
}

export function DisclosureGallery() {
  return (
    <div className="disclosure-gallery">
      {categories.map((category) => (
        <DisclosureCard key={category.title} {...category} />
      ))}
    </div>
  )
}

export default DisclosureGallery
