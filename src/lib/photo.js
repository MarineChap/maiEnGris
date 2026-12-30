const MAX = 1600

/** Réduit la photo et retire ses données cachées (dont le lieu GPS) avant l'envoi. */
export async function preparePhoto(file) {
  const image = await createImageBitmap(file)
  const ratio = Math.min(1, MAX / Math.max(image.width, image.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(image.width * ratio)
  canvas.height = Math.round(image.height * ratio)
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
  if (!blob) throw new Error('Conversion impossible')
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' })
}
