import { Router } from 'express'
import {
  addComment,
  createPost,
  getPosts,
  toggleLike,
} from '../controllers/postController.js'
import { protect } from '../middleware/auth.js'
import { uploadSingleImage } from '../middleware/upload.js'

const router = Router()

router.get('/', getPosts)
router.post('/', protect, uploadSingleImage, createPost)
router.post('/:id/like', protect, toggleLike)
router.post('/:id/comments', protect, addComment)

export default router
