import { memo } from 'react'

function ProjectGallery({ project, onOpen, detail = false, heroOnly = false }) {
  const images = project.images
  const hero = (
    <button
      className="project-gallery__hero"
      type="button"
      aria-label={`Open ${project.title}, image 1 of ${images.length}`}
      onClick={(event) => onOpen(project.id, 0, event.currentTarget)}
    >
      <img
        src={images[0].previewSrc ?? images[0].src}
        alt={`${project.name}, ${images[0].fileName}`}
        loading="lazy"
        decoding="async"
      />
    </button>
  )

  if (heroOnly) return <div className="project-gallery">{hero}</div>

  if (detail) {
    return (
      <div className="project-gallery project-gallery--all" role="group" aria-label={`${project.name} project gallery, ${images.length} images`}>
        {images.map((image, index) => (
          <button
            className="project-gallery__item"
            key={`${project.id}-${image.path}`}
            type="button"
            aria-label={`Open ${project.name}, image ${index + 1} of ${images.length}`}
            onClick={(event) => onOpen(project.id, index, event.currentTarget)}
          >
            <img src={image.thumbnailSrc ?? image.previewSrc ?? image.src} alt="" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>
    )
  }

  const start = images.length > 4 ? 1 : 0
  const thumbnails = images.slice(start, start + 4)
  const remainingCount = images.length - start - thumbnails.length

  return (
    <div className="project-gallery">
      {hero}

      {thumbnails.length > 0 && <div
        className="project-thumbnails"
        role="group"
        aria-label={`${project.name} image thumbnails`}
      >
        {thumbnails.map((image, offset) => {
          const index = start + offset
          const showsMoreCount = remainingCount > 0 && offset === thumbnails.length - 1

          return (
            <button
              className={`project-thumbnail${showsMoreCount ? ' project-thumbnail--overflow' : ''}`}
              key={`${project.id}-${image.path}`}
              type="button"
              aria-label={showsMoreCount
                ? `Open image ${index + 1} of ${images.length}; ${remainingCount} more images follow`
                : `Open ${project.name}, image ${index + 1} of ${images.length}`}
              onClick={(event) => onOpen(project.id, index, event.currentTarget)}
            >
              <img src={image.thumbnailSrc ?? image.previewSrc ?? image.src} alt="" loading="lazy" decoding="async" />
              {showsMoreCount && <span>+{remainingCount}</span>}
            </button>
          )
        })}
      </div>}
    </div>
  )
}

export default memo(ProjectGallery)
