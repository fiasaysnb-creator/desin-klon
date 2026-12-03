const SAMPLE_SIZE = 96

function toHex(value) {
  return Math.max(0, Math.min(255, value)).toString(16).padStart(2, '0')
}

async function loadImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file)
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      }
    } catch {
      // SVG dan beberapa format lain lebih aman dibaca lewat <img>.
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      URL.revokeObjectURL(url)
      resolve({
        source: image,
        width: image.naturalWidth,
        height: image.naturalHeight,
        close: () => {},
      })
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Gambar tidak dapat dibaca.'))
    }
    image.src = url
  })
}

// Ringkas gambar referensi menjadi deskripsi gaya lokal: palet dominan,
// orientasi, dan kesan gelap/terang. Tidak memakai API atau mengirim file.
export async function describeReferenceImage(file) {
  const image = await loadImage(file)
  const originalWidth = image.width
  const originalHeight = image.height
  const scale = Math.min(1, SAMPLE_SIZE / Math.max(originalWidth, originalHeight))
  const width = Math.max(1, Math.round(originalWidth * scale))
  const height = Math.max(1, Math.round(originalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) {
    image.close()
    throw new Error('Canvas tidak tersedia pada browser ini.')
  }

  context.drawImage(image.source, 0, 0, width, height)
  image.close()

  const { data } = context.getImageData(0, 0, width, height)
  const buckets = new Map()
  let totalBrightness = 0
  let pixelCount = 0

  for (let index = 0; index < data.length; index += 4) {
    const red = data[index]
    const green = data[index + 1]
    const blue = data[index + 2]
    if (data[index + 3] < 128) continue

    totalBrightness += (red + green + blue) / 3
    pixelCount += 1

    const key = `${red >> 4}-${green >> 4}-${blue >> 4}`
    const bucket = buckets.get(key) || { count: 0, red: 0, green: 0, blue: 0 }
    bucket.count += 1
    bucket.red += red
    bucket.green += green
    bucket.blue += blue
    buckets.set(key, bucket)
  }

  if (!pixelCount) throw new Error('Gambar tidak memiliki piksel yang bisa dianalisis.')

  const palette = [...buckets.values()]
    .sort((first, second) => second.count - first.count)
    .slice(0, 4)
    .map((bucket) => `#${toHex(Math.round(bucket.red / bucket.count))}${toHex(Math.round(bucket.green / bucket.count))}${toHex(Math.round(bucket.blue / bucket.count))}`)

  const averageBrightness = totalBrightness / pixelCount
  const tone = averageBrightness > 190 ? 'cerah dan lapang' : averageBrightness < 70 ? 'gelap dan dramatis' : 'seimbang'
  const orientation = width > height ? 'landscape' : height > width ? 'portrait' : 'square'

  const description = [
    `Ikuti gaya visual poster pada gambar referensi "${file.name}".`,
    `Karakter terdeteksi: format ${orientation}, palet dominan ${palette.join(', ')}, kesan ${tone}.`,
    'Pertahankan komposisi, hierarki tipografi, penggunaan ruang, dan palet warna referensi.',
  ].join(' ')

  return {
    description,
    palette,
    orientation,
    tone,
    width: originalWidth,
    height: originalHeight,
  }
}
