import { v2 as cloudinary } from 'cloudinary'
import { AppError } from '../utils/AppError.js'

function ensureCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    throw new AppError(
      'Cloudinary image upload is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to backend/.env.',
      500
    )
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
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
