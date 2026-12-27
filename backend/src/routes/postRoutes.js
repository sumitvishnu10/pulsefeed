import { Router } from 'express'
import {
  createPost,
  deletePost,
  getPostById,
  getPosts,
} from '../controllers/postController.js'
import {
  addComment,
  boostPost,
  reportPost,
  sharePost,
  toggleLike,
  toggleSavePost,
} from '../controllers/postInteractionController.js'
import { optionalProtect, protect } from '../middleware/auth.js'
import { uploadSingleImage } from '../middleware/upload.js'

const router = Router()

router.get('/', optionalProtect, getPosts)
router.get('/:id', getPostById)
router.post('/', protect, uploadSingleImage, createPost)
router.delete('/:id', protect, deletePost)
router.post('/:id/boost', protect, boostPost)
router.post('/:id/save', protect, toggleSavePost)
router.post('/:id/report', protect, reportPost)
router.post('/:id/share', protect, sharePost)
router.post('/:id/like', protect, toggleLike)
router.post('/:id/comments', protect, addComment)

export default router
