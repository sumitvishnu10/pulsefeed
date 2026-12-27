import { Router } from 'express'
import {
  getSuggestedUsers,
  getUserProfile,
  toggleFollow,
  updateMyProfile,
} from '../controllers/userController.js'
import { protect } from '../middleware/auth.js'
import { uploadProfileImages } from '../middleware/upload.js'

const router = Router()

router.get('/suggestions', protect, getSuggestedUsers)
router.patch('/me', protect, uploadProfileImages, updateMyProfile)
router.post('/:id/follow', protect, toggleFollow)
router.get('/:id', protect, getUserProfile)

export default router
