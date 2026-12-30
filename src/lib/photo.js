const MAX = 1600

/** Reconnaît un HEIC à ses premiers octets : le nom et le type du fichier ne sont pas fiables. */
async function isHeic(file) {
  const start = await file.slice(4, 12).text()
  return /^ftyp(hei|hev|mif1|msf1)/.test(start)
}

/** Lit la photo ; les HEIC d'iPhone passent par un convertisseur si le navigateur ne les connaît pas. */
async function readImage(file) {
  try {
    return await createImageBitmap(file)
  } catch (error) {
    if (!(await isHeic(file))) throw error
    const { heicTo } = await import('heic-to') // 3 Mo : chargé seulement dans ce cas
    return heicTo({ blob: file, type: 'bitmap' })
  }
}

/** Réduit la photo et retire ses données cachées (dont le lieu GPS) avant l'envoi. */
export async function preparePhoto(file) {
  const image = await readImage(file)
  const ratio = Math.min(1, MAX / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * ratio)
  canvas.height = Math.round(image.height * ratio)
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  if (!blob) throw new Error('Conversion impossible')
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' })
}
