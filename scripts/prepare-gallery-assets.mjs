import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import convertHeic from 'heic-convert'
import sharp from 'sharp'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceDirectory = path.join(projectRoot, 'src')
const publicDirectory = path.join(projectRoot, 'public')
const generatedPublicDirectory = path.join(publicDirectory, 'generated-gallery')
const generatedPreviewDirectory = path.join(publicDirectory, 'generated-gallery-previews')
const cacheDirectory = path.join(projectRoot, 'node_modules', '.cache', 'arki-gallery')
const cacheManifestPath = path.join(cacheDirectory, 'heic-cache.json')
const previewCacheDirectory = path.join(cacheDirectory, 'previews')
const previewCacheManifestPath = path.join(cacheDirectory, 'preview-cache.json')
const imageExtensions = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.avif', '.heic', '.heif', '.gif', '.bmp', '.tif', '.tiff', '.svg',
])
const previewExtensions = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.avif', '.heic', '.heif', '.tif', '.tiff',
])
const previewVariants = [
  { name: 'thumbnailSrc', width: 480 },
  { name: 'previewSrc', width: 1440 },
]
const browserAssetExtensions = [...imageExtensions].filter((extension) => extension !== '.heic' && extension !== '.heif')
const ignoredNames = new Set(['desktop.ini', 'thumbs.db', '.ds_store'])
const categories = [
  { key: 'build', directory: 'builds' },
  { key: 'design', directory: 'designs' },
]
const naturalSort = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare

function isImageFile(fileName) {
  return !ignoredNames.has(fileName.toLowerCase()) && imageExtensions.has(path.extname(fileName).toLowerCase())
}

async function listDirectories(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => path.join(directory, entry.name))
    .sort(naturalSort)
}

async function listImages(directory) {
  let entries
  try {
    entries = await fs.readdir(directory, { withFileTypes: true })
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }

  const nestedImages = await Promise.all(entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
    .map((entry) => listImages(path.join(directory, entry.name))))

  return [
    ...entries
      .filter((entry) => entry.isFile() && isImageFile(entry.name))
      .map((entry) => path.join(directory, entry.name)),
    ...nestedImages.flat(),
  ]
}

function isInsideDirectory(directory, filePath) {
  const relativePath = path.relative(directory, filePath)
  return relativePath !== '' && relativePath !== '..' && !relativePath.startsWith(`..${path.sep}`) && !path.isAbsolute(relativePath)
}

async function listProjectDirectories(categoryRoot) {
  const candidates = []

  for (const topLevelDirectory of await listDirectories(categoryRoot)) {
    const allImages = await listImages(topLevelDirectory)
      .then((files) => files.sort((left, right) => naturalSort(
        path.relative(topLevelDirectory, left),
        path.relative(topLevelDirectory, right),
      )))
    if (!allImages.length) continue

    const directImages = allImages.filter((filePath) => path.dirname(filePath) === topLevelDirectory)
    if (directImages.length) {
      candidates.push({ directory: topLevelDirectory, images: allImages })
      continue
    }

    for (const projectDirectory of await listDirectories(topLevelDirectory)) {
      const projectImages = allImages.filter((filePath) => isInsideDirectory(projectDirectory, filePath))
      if (projectImages.length) candidates.push({ directory: projectDirectory, images: projectImages })
    }
  }

  return candidates.sort((left, right) => naturalSort(
    path.relative(categoryRoot, left.directory),
    path.relative(categoryRoot, right.directory),
  ))
}

function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'project'
}

function encodePublicPath(relativePath) {
  return '/' + relativePath.split(path.sep).map((segment) => (
    encodeURIComponent(segment).replace(/%26/gi, '&')
  )).join('/')
}

async function readCacheManifest(manifestPath) {
  try {
    return JSON.parse(await fs.readFile(manifestPath, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT' || error instanceof SyntaxError) return {}
    throw error
  }
}

async function convertHeicImage(sourcePath, categoryDirectory, categoryRoot, cache, nextCache) {
  const relativePath = path.relative(categoryRoot, sourcePath)
  const cacheKey = `${categoryDirectory}/${relativePath}`
  const stats = await fs.stat(sourcePath)
  const signature = `${stats.size}:${stats.mtimeMs}`
  const cachedEntry = cache[cacheKey]
  const cacheFileName = cachedEntry?.signature === signature
    ? cachedEntry.fileName
    : `${createHash('sha256').update(`${cacheKey}:${signature}`).digest('hex')}.jpg`
  const cacheFilePath = path.join(cacheDirectory, cacheFileName)

  try {
    await fs.access(cacheFilePath)
  } catch {
    const sourceBuffer = await fs.readFile(sourcePath)
    const jpegBuffer = await convertHeic({ buffer: sourceBuffer, format: 'JPEG', quality: 0.9 })
    await fs.writeFile(cacheFilePath, jpegBuffer)
  }

  nextCache[cacheKey] = { signature, fileName: cacheFileName }

  const outputRelativePath = path.join(
    'generated-gallery',
    categoryDirectory,
    `${relativePath}.jpg`,
  )
  const outputPath = path.join(publicDirectory, outputRelativePath)
  await fs.mkdir(path.dirname(outputPath), { recursive: true })
  await fs.copyFile(cacheFilePath, outputPath)

  return encodePublicPath(outputRelativePath)
}

async function createPreviewImage(sourcePath, inputPath, categoryDirectory, categoryRoot, variant, cache, nextCache) {
  const relativePath = path.relative(categoryRoot, sourcePath)
  const cacheKey = `${categoryDirectory}/${relativePath}:${variant.width}`
  const stats = await fs.stat(sourcePath)
  const signature = `${stats.size}:${stats.mtimeMs}:webp-82-v1`
  const cachedEntry = cache[cacheKey]
  const cacheFileName = cachedEntry?.signature === signature
    ? cachedEntry.fileName
    : `${createHash('sha256').update(`${cacheKey}:${signature}`).digest('hex')}.webp`
  const cacheFilePath = path.join(previewCacheDirectory, cacheFileName)

  try {
    await fs.access(cacheFilePath)
  } catch {
    await sharp(inputPath)
      .rotate()
      .resize({ width: variant.width, height: variant.width, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toFile(cacheFilePath)
  }

  nextCache[cacheKey] = { signature, fileName: cacheFileName }

  const outputRelativePath = path.join(
    'generated-gallery-previews',
    categoryDirectory,
    `${relativePath}.${variant.width}.webp`,
  )
  const outputPath = path.join(publicDirectory, outputRelativePath)
  await fs.mkdir(path.dirname(outputPath), { recursive: true })
  await fs.copyFile(cacheFilePath, outputPath)

  return encodePublicPath(outputRelativePath)
}

function makeImportSpecifier(filePath) {
  return path.relative(sourceDirectory, filePath).split(path.sep).join('/')
}

function makeCaseInsensitiveGlob(extension) {
  const pattern = extension.slice(1).split('').map((character) => {
    const lower = character.toLowerCase()
    const upper = character.toUpperCase()
    return lower === upper ? lower : `[${lower}${upper}]`
  }).join('')
  return `../{builds,designs}/**/*.${pattern}`
}

async function writeIfChanged(filePath, contents) {
  try {
    if (await fs.readFile(filePath, 'utf8') === contents) return
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  await fs.writeFile(filePath, contents)
}

async function main() {
  const resolvedPublicDirectory = path.resolve(publicDirectory)
  for (const outputDirectory of [generatedPublicDirectory, generatedPreviewDirectory]) {
    if (!path.resolve(outputDirectory).startsWith(`${resolvedPublicDirectory}${path.sep}`)) {
      throw new Error('Generated gallery output must stay inside public/.')
    }
  }

  await fs.mkdir(previewCacheDirectory, { recursive: true })
  await fs.rm(generatedPublicDirectory, { recursive: true, force: true })
  await fs.mkdir(generatedPublicDirectory, { recursive: true })
  await fs.rm(generatedPreviewDirectory, { recursive: true, force: true })
  await fs.mkdir(generatedPreviewDirectory, { recursive: true })

  const cache = await readCacheManifest(cacheManifestPath)
  const nextCache = {}
  const previewCache = await readCacheManifest(previewCacheManifestPath)
  const nextPreviewCache = {}
  const projects = []
  let convertedCount = 0
  let importedImageCount = 0

  for (const category of categories) {
    const categoryRoot = path.join(projectRoot, category.directory)
    const categoryProjects = await listProjectDirectories(categoryRoot)

    for (const [projectIndex, candidate] of categoryProjects.entries()) {
      const projectName = path.basename(candidate.directory)
      const relativeDirectory = path.relative(categoryRoot, candidate.directory)
      const baseSlug = slugify(relativeDirectory.split(path.sep).join('-'))
      const slug = `${category.key}-${baseSlug}`
      const projectId = slug
      const images = []

      for (const imagePath of candidate.images) {
        const extension = path.extname(imagePath).toLowerCase()
        const imagePathFromProject = path.relative(candidate.directory, imagePath).split(path.sep).join('/')
        const fileName = path.basename(imagePath)
        let src
        let previewInputPath = imagePath

        if (extension === '.heic' || extension === '.heif') {
          src = await convertHeicImage(imagePath, category.directory, categoryRoot, cache, nextCache)
          previewInputPath = path.join(
            publicDirectory,
            'generated-gallery',
            category.directory,
            `${path.relative(categoryRoot, imagePath)}.jpg`,
          )
          convertedCount += 1
        } else {
          importedImageCount += 1
        }

        const metadata = await sharp(previewInputPath).metadata().catch((error) => {
          if (previewExtensions.has(extension)) throw error
          return {}
        })
        const { width, height } = metadata.autoOrient ?? metadata
        const previews = {}
        if (previewExtensions.has(extension)) {
          const variants = /^\.tiff?$/.test(extension)
            ? [...previewVariants, { name: 'viewerSrc', width: Math.max(width, height, 1441) }]
            : previewVariants
          const previewSources = await Promise.all(variants.map((variant) => createPreviewImage(
            imagePath,
            previewInputPath,
            category.directory,
            categoryRoot,
            variant,
            previewCache,
            nextPreviewCache,
          )))
          variants.forEach((variant, index) => {
            previews[variant.name] = previewSources[index]
          })
        }

        images.push({
          ...previews,
          width,
          height,
          ...(extension === '.heic' || extension === '.heif'
            ? { src }
            : { assetKey: makeImportSpecifier(imagePath) }),
          fileName,
          path: imagePathFromProject,
        })
      }

      projects.push({
        id: projectId,
        slug,
        category: category.key,
        name: projectName,
        title: `PROJECT ${String(projectIndex + 1).padStart(2, '0')} / ${projectName}`,
        folder: relativeDirectory.split(path.sep).join('/'),
        images,
      })
    }
  }

  const globPatterns = browserAssetExtensions.map(makeCaseInsensitiveGlob)
  const generatedModule = `const galleryImageUrls = import.meta.glob(${JSON.stringify(globPatterns, null, 2)}, { eager: true, query: '?url', import: 'default' })

export const PROJECTS = ${JSON.stringify(projects, null, 2)}.map((project) => ({
  ...project,
  images: project.images.map(({ assetKey, ...image }) => ({
    ...image,
    src: assetKey ? galleryImageUrls[assetKey] : image.src,
  })),
}))
`
  const modulePath = path.join(sourceDirectory, 'generatedGallery.js')
  await writeIfChanged(modulePath, generatedModule)
  await fs.writeFile(cacheManifestPath, JSON.stringify(nextCache, null, 2))
  await fs.writeFile(previewCacheManifestPath, JSON.stringify(nextPreviewCache, null, 2))

  const counts = Object.fromEntries(categories.map((category) => [
    category.directory,
    projects.filter((project) => project.category === category.key).length,
  ]))
  console.log(`Prepared ${counts.builds} build and ${counts.designs} design projects; ${importedImageCount} images linked, ${convertedCount} HEIC/HEIF images converted, and ${Object.keys(nextPreviewCache).length} previews generated.`)
}

// Vite's native images need the blur previews that next/image generated in the demo.
async function prepareZoomPreviews() {
  const directory = path.join(publicDirectory, 'zoom-parallax')
  const previews = {}
  for (const name of (await fs.readdir(directory)).filter(isImageFile).sort()) {
    const { data, info } = await sharp(path.join(directory, name))
      .rotate().resize(8, 8, { fit: 'inside' }).webp({ quality: 70 }).toBuffer({ resolveWithObject: true })
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${info.width * 40} ${info.height * 40}">
      <filter id="b" color-interpolation-filters="sRGB">
        <feGaussianBlur stdDeviation="20"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 100 -1" result="s"/>
        <feFlood x="0" y="0" width="100%" height="100%"/><feComposite operator="out" in="s"/>
        <feComposite in2="SourceGraphic"/><feGaussianBlur stdDeviation="20"/>
      </filter>
      <image width="100%" height="100%" preserveAspectRatio="none" style="filter:url(#b)" href="data:image/webp;base64,${data.toString('base64')}"/>
    </svg>`
    previews[name] = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
  }
  await writeIfChanged(path.join(sourceDirectory, 'components', 'ZoomParallax', 'blur-previews.json'), JSON.stringify(previews, null, 2) + '\n')
}

await Promise.all([main(), prepareZoomPreviews()])
