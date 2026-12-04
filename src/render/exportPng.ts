import type { Assets } from '../designs'

const toDataUrl = async (url: string) => {
  const blob = await (await fetch(url)).blob()
  return new Promise<string>((ok, fail) => {
    const fr = new FileReader()
    fr.onload = () => ok(fr.result as string)
    fr.onerror = fail
    fr.readAsDataURL(blob)
  })
}

let assets: Promise<Assets> | null = null
/** Seal (WebP, 64KB) and Inter (Latin subset woff2, ~9KB each) as data URLs, fetched once. Full originals: kit assets/. An SVG inside <img> can't load external files. */
export const loadAssets = () =>
  (assets ??= Promise.all(['seal.webp', 'fonts/Inter-SemiBold.woff2', 'fonts/Inter-ExtraBold.woff2', 'fonts/Inter-Medium.woff2'].map((p) => toDataUrl(import.meta.env.BASE_URL + p)))
    .then(([seal, inter600, inter800, inter500]) => ({ seal, inter500, inter600, inter800 })))

export const svgUrl = (svg: string) => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = () => fail(new Error('Could not draw the background'))
    img.src = src
  })

/** Rasterise the SVG at 1920×1080 × scale and download it as a PNG. */
export async function exportPng(svg: string, scale: 1 | 2, filename: string) {
  const url = svgUrl(svg)
  try {
    const img = await loadImg(url)
    // Safari sometimes paints an SVG's embedded fonts a frame late; decode first.
    await img.decode().catch(() => {})
    const canvas = document.createElement('canvas')
    canvas.width = 1920 * scale
    canvas.height = 1080 * scale
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    const png = await new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('PNG export failed'))), 'image/png'))
    const a = document.createElement('a')
    a.href = URL.createObjectURL(png)
    a.download = filename
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  } finally {
    URL.revokeObjectURL(url)
  }
}
