export type GalleryImage = {
  src: string
  width: number
  height: number
  title?: string
  description?: string
}

export const galleryGap = 20
const targetHeight = 400

export function layoutGallery(images: GalleryImage[], containerWidth: number) {
  const tiles = []
  let rowStart = 0
  let rowRatio = 0

  for (const [index, image] of images.entries()) {
    rowRatio += image.width / image.height
    // Tilda groups images at their target height before accounting for gaps.
    if (rowRatio * targetHeight < containerWidth && index < images.length - 1) {
      continue
    }

    const available = containerWidth - galleryGap * (index - rowStart)
    const fittedHeight = available / rowRatio
    // A short final row keeps its original size instead of stretching across the page.
    const height =
      fittedHeight < targetHeight * 1.5 ? fittedHeight : targetHeight
    let edge = 0
    for (let i = rowStart; i <= index; i++) {
      const next = edge + (images[i].width / images[i].height) * height
      // Round shared edges so the last tile never wraps due to fractional pixels.
      tiles.push({
        width: Math.round(next) - Math.round(edge),
        height,
        column: i - rowStart,
      })
      edge = next
    }
    rowRatio = 0
    rowStart = index + 1
  }
  return tiles
}
