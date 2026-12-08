export function getProjectImageTags(project, image) {
  const imageContext = `${project.name} ${image.path} ${image.fileName}`
    .toLowerCase()
    .replace(/[_-]+/g, ' ')
  const tags = [project.category === 'build' ? 'Built Work' : 'Architectural Design']

  if (/\b(exterior|ext|front|elevation|facade|façade)\b/.test(imageContext)) tags.push('Exterior')
  if (/\b(facade|façade|front|elevation)\b/.test(imageContext)) tags.push('Facade')
  if (/\b(interior|int|living|kitchen|dining|bedroom|bathroom|t&b|hallway|foyer|mbr|liv)\b/.test(imageContext)) tags.push('Interior')
  if (/\b(spatial|study|scheme|concept|massing|option|layout)\b/.test(imageContext)) tags.push('Spatial Study')
  if (/\b(detail|picture wall|joinery|finish|feature|stair|ceiling|fixture)\b/.test(imageContext)) tags.push('Detail')

  return [...new Set(tags)]
}
