import { Fragment } from 'react'
import { selectEditorialImages } from '../lib/projectEditorial'

const EDITORIAL_PLACEHOLDER = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt labore. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip consequat. Duis aute irure dolor in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui deserunt mollit anim laborum. Curabitur vitae arcu nec justo gravida, sed pretium sapien placerat, et faucibus neque tempor.'

export default function ProjectEditorial({ project, content, onOpen }) {
  const images = selectEditorialImages(project, content?.drawingPaths).slice(0, 4)
  const selectedPaths = new Set(images.map(({ image }) => image.path))

  for (const [index, image] of project.images.entries()) {
    if (images.length === 4) break
    if (!selectedPaths.has(image.path)) {
      images.push({ image, index, centered: false })
      selectedPaths.add(image.path)
    }
  }

  const uniqueImages = images.slice()
  while (images.length < 4 && uniqueImages.length) {
    const repeated = uniqueImages[(images.length - uniqueImages.length) % uniqueImages.length]
    images.push({ ...repeated })
  }

  if (!images.length) return null

  return (
    <section className="project-editorial" aria-label="Project editorial">
      {images.map(({ image, index, centered }, editorialIndex) => {
        const { caption, credit, alt = `${project.name}, image ${index + 1}` } = content?.images?.[image.path] ?? {}

        return (
          <Fragment key={`${image.path}-${editorialIndex}`}>
            <figure className={centered ? 'project-editorial__portrait' : undefined}>
              <button type="button" onClick={(event) => onOpen(project.id, index, event.currentTarget)}
                aria-label={`Open ${alt} in image viewer, editorial image ${editorialIndex + 1} of 4`}>
                <img src={image.previewSrc ?? image.src} alt={alt} width={image.width} height={image.height}
                  loading="lazy" decoding="async" />
              </button>
              {(caption || credit) && (
                <figcaption className="project-caption">
                  {caption && <span>{caption}</span>}
                  {credit && <span>Photograph: {credit}</span>}
                </figcaption>
              )}
            </figure>
            <p>{EDITORIAL_PLACEHOLDER}</p>
          </Fragment>
        )
      })}
    </section>
  )
}
