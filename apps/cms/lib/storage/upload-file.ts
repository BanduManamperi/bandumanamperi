"use client"

import { createClient } from "@/lib/supabase/client"
import { AppError, ErrorType } from "@/lib/utils/error-handler"
import { prepareImageForUpload } from "@/lib/storage/prepare-image"

const CACHE_CONTROL_SECONDS = 365 * 24 * 60 * 60

export type StoredFile = { path: string; sizeBytes: number; mimeType: string }

function inMegabytes(bytes: number): string {
  return `${Number((bytes / 1024 / 1024).toFixed(1))}MB`
}

export async function uploadFile(
  bucket: string,
  file: File,
  pathFor: (prepared: File) => string,
  { maxSizeBytes = Infinity }: { maxSizeBytes?: number } = {}
): Promise<StoredFile> {
  const prepared = await prepareImageForUpload(file)
  if (prepared.size > maxSizeBytes) {
    throw new AppError(
      ErrorType.FILE_TOO_LARGE,
      `${file.name} is too large to store (${inMegabytes(prepared.size)}, the limit is ${inMegabytes(maxSizeBytes)}).`
    )
  }

  const path = pathFor(prepared)
  // The long cache is safe only while upsert stays off: a stored path never changes content.
  const { error } = await createClient().storage.from(bucket).upload(path, prepared, {
    cacheControl: String(CACHE_CONTROL_SECONDS),
    upsert: false,
  })
  if (error) throw error

  return { path, sizeBytes: prepared.size, mimeType: prepared.type }
}
