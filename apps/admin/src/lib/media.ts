/** Upload limits. The media bucket enforces the same ones (supabase/migrations/20261224010000_media_bucket.sql); change both together. */
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
export const MAX_IMAGE_MB = 5;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;

/** The file extension for an allowed image type, or undefined. An own-property check: a forged type like "constructor" must not match Object.prototype. */
export function imageExtension(type: string): string | undefined {
  return Object.hasOwn(IMAGE_TYPES, type) ? IMAGE_TYPES[type] : undefined;
}

/** The problem with an image, or null if it can be uploaded. Used by the upload action and, for a fast answer, the picker. */
export function checkImage(file: { type: string; size: number }): string | null {
  if (file.size === 0) return "Choose an image to upload.";
  if (!imageExtension(file.type)) return "Use a JPEG, PNG, WebP, GIF or AVIF image.";
  if (file.size > MAX_IMAGE_BYTES) return `Images must be ${MAX_IMAGE_MB} MB or smaller.`;
  return null;
}
