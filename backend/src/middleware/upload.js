import multer from 'multer'
import { AppError } from '../utils/AppError.js'

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new AppError(
          'Unsupported image format. Please upload JPEG, PNG, WebP, or GIF.',
          400
        )
      )
    }
    cb(null, true)
  },
})

export const uploadSingleImage = upload.single('image')

export const uploadProfileImages = upload.fields([
  { name: 'avatar', maxCount: 1 },
  { name: 'banner', maxCount: 1 },
])
