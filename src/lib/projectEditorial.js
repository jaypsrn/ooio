import { getProjectImageTags } from './projectGallery.js'

const exterior = /\b(?:aerial|perspective|site|cover)\b/
const closing = /\b(?:night|dusk|sunset|perspective|render)\b/
const drawingName = /\b(?:floor\s*plan|site plan|technical drawing|section drawing|elevation drawing)\b|^(?:plan|layout|ground floor|second floor)(?: \d+)?$/

export function selectEditorialImages(project, drawingPaths = []) {
  const candidates = project.images.map((image, index) => {
    const normalize = (value) => value.toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim()
    const name = normalize(image.fileName.replace(/\.[^.]+$/, ''))
    const path = image.path.split('/').slice(0, -1).map(normalize)
    const context = [...path, name].join(' ')
    const tags = getProjectImageTags(project, image)
    const ratio = image.width / image.height
    return {
      image, index, context,
      exterior: exterior.test(context) || tags.includes('Exterior'),
      interior: /\blounge\b/.test(context) || tags.includes('Interior'),
      landscape: ratio >= 1.2, portrait: ratio < 0.9,
      drawing: drawingPaths.includes(image.path) || drawingName.test(name) || path.some((segment) => drawingName.test(segment)),
    }
  })
  const photos = candidates.filter(({ drawing }) => !drawing)
  const remaining = new Set(photos)
  const pick = (...preferences) => {
    for (const matches of preferences) {
      const candidate = [...remaining].find(matches)
      if (candidate) {
        remaining.delete(candidate)
        return candidate
      }
    }
    return undefined
  }

  const isLandscape = (candidate) => candidate.landscape
  const isPortrait = (candidate) => candidate.portrait
  const any = () => true
  const opening = pick((item) => item.landscape && item.exterior, isLandscape, any)
  // Reserve a closing image only when the project can also sustain a middle image.
  const conclusion = remaining.size >= 2
    ? pick((item) => item.landscape && closing.test(item.context), (item) => item.landscape && item.exterior, isLandscape)
    : undefined
  const exteriorPortrait = pick((item) => item.portrait && item.exterior, (item) => item.portrait && !item.interior,
    (item) => !item.interior, any)
  const drawing = candidates.find((candidate) => candidate.drawing)
  const pickInterior = () => pick((item) => item.portrait && item.interior, isPortrait,
    (item) => item.interior, any)

  return [
    ['opening', opening],
    ['exterior', exteriorPortrait],
    ['drawing', drawing],
    ['interior', pickInterior()],
    ['secondInterior', pickInterior()],
    ['closing', conclusion ?? pick(isLandscape, any)],
  ].flatMap(([position, item]) => item ? [{
    position,
    image: item.image,
    index: item.index,
    centered: ['exterior', 'interior', 'secondInterior'].includes(position) && item.portrait,
  }] : [])
}

