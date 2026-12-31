"use client"

import { AppError, ErrorType } from "@/lib/utils/error-handler"

const MAX_LONG_EDGE_PX = 2560
const ENCODING_QUALITY = 0.85

const STORED_AS_IS = ["image/gif", "image/svg+xml"]

const EXTENSION_BY_TYPE = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
} as const

type EncodedType = keyof typeof EXTENSION_BY_TYPE
type Encoded = { blob: Blob; type: EncodedType }
type Size = { width: number; height: number }

export function fitWithin({ width, height }: Size, maxLongEdgePx: number): Size {
  const scale = Math.min(1, maxLongEdgePx / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

function cannotCompress(file: File): AppError {
  return new AppError(ErrorType.UPLOAD_FAILED, `${file.name} couldn't be compressed in this browser.`)
}

async function decode(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" })
  } catch (error) {
    throw new AppError(
      ErrorType.INVALID_FILE_TYPE,
      `${file.name} can't be opened as an image in this browser. Export it as JPEG or PNG and try again.`,
      undefined,
      { originalError: error }
    )
  }
}

async function encodeAs(canvas: HTMLCanvasElement, type: EncodedType): Promise<Encoded | null> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, ENCODING_QUALITY))
  // A browser that can't encode the requested type returns a PNG instead of failing.
  return blob?.type === type ? { blob, type } : null
}

async function encode(bitmap: ImageBitmap, { width, height }: Size, source: File): Promise<Encoded> {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) throw cannotCompress(source)
  context.imageSmoothingQuality = "high"
  context.drawImage(bitmap, 0, 0, width, height)

  const encoded =
    (await encodeAs(canvas, "image/webp")) ??
    (await encodeAs(canvas, source.type === "image/png" ? "image/png" : "image/jpeg"))
  if (!encoded) throw cannotCompress(source)
  return encoded
}

export async function prepareImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || STORED_AS_IS.includes(file.type)) return file

  const bitmap = await decode(file)
  try {
    const size = fitWithin(bitmap, MAX_LONG_EDGE_PX)
    const isDownscaled = size.width !== bitmap.width || size.height !== bitmap.height
    const { blob, type } = await encode(bitmap, size, file)
    if (!isDownscaled && blob.size >= file.size) return file

    const stem = file.name.replace(/\.[^.]+$/, "")
    return new File([blob], `${stem}.${EXTENSION_BY_TYPE[type]}`, { type })
  } finally {
    bitmap.close()
  }
}
