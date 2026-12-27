import { v2 as cloudinary } from 'cloudinary'
import { AppError } from '../utils/AppError.js'

function hasCloudinaryEnv() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  )
}

function ensureCloudinaryConfig() {
  if (!hasCloudinaryEnv()) {
    throw new AppError(
      'Cloudinary image upload is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to backend/.env.',
      500
    )
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  })
}

export function uploadBufferToCloudinary(buffer, folder = 'pulsefeed/posts') {
  ensureCloudinaryConfig()

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          return reject(
            new AppError(
              error.message || 'Failed to upload image to Cloudinary',
              502
            )
          )
        }
        resolve(result)
      }
    )

    stream.end(buffer)
  })
}

export async function deleteFromCloudinary(publicId) {
  if (!publicId || !hasCloudinaryEnv()) return
  try {
    ensureCloudinaryConfig()
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
  } catch (err) {
    console.warn('[Cloudinary] Cleanup skipped:', err.message)
  }
}
