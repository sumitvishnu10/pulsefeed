import mongoose from 'mongoose'
import { uploadBufferToCloudinary } from '../config/cloudinary.js'
import Post from '../models/Post.js'
import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { formatAuthUser, formatPublicProfile } from '../utils/formatUser.js'

export async function getSuggestedUsers(req, res, next) {
  try {
    const excludeIds = [req.user.userId, ...(req.user.followingObjectIds || [])]

    const candidates = await User.find({ _id: { $nin: excludeIds } })
      .select(
        '_id username displayName avatarUrl followers following createdAt'
      )
      .sort({ createdAt: -1 })
      .limit(10)

    const users = candidates.map((candidate) => ({
      id: candidate._id.toString(),
      username: candidate.username,
      displayName: candidate.displayName || '',
      avatarUrl: candidate.avatarUrl || '',
      followersCount: Array.isArray(candidate.followers)
        ? candidate.followers.length
        : 0,
      followingCount: Array.isArray(candidate.following)
        ? candidate.following.length
        : 0,
      isFollowing: false,
    }))

    res.json({ users })
  } catch (error) {
    next(error)
  }
}

export async function getUserProfile(req, res, next) {
  try {
    const rawParam = (req.params.id || req.params.username || '').trim()
    if (!rawParam) {
      throw new AppError('User identifier is required', 400)
    }

    let targetUser = null
    if (mongoose.isValidObjectId(rawParam)) {
      targetUser = await User.findById(rawParam).select('-password -email')
    }
    if (!targetUser) {
      targetUser = await User.findOne({ username: rawParam }).select(
        '-password -email'
      )
    }

    if (!targetUser) {
      throw new AppError('User not found', 404)
    }

    const isOwnProfile = targetUser._id.toString() === req.user.id
    const [postsCount, likedPostsCount, savedPostsCount] = await Promise.all([
      Post.countDocuments({ userId: targetUser._id }),
      Post.countDocuments({ 'likes.userId': targetUser._id }),
      isOwnProfile
        ? Post.countDocuments({ _id: { $in: targetUser.savedPosts || [] } })
        : Promise.resolve(0),
    ])

    res.json({
      profile: formatPublicProfile(targetUser, req.user.id, {
        postsCount,
        likedPostsCount,
        savedPostsCount,
      }),
    })
  } catch (error) {
    next(error)
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const updates = {}

    if (typeof req.body?.displayName === 'string') {
      const displayName = req.body.displayName.trim()
      if (displayName.length > 50) {
        throw new AppError('Display name cannot exceed 50 characters', 400)
      }
      updates.displayName = displayName
    }

    if (typeof req.body?.bio === 'string') {
      const bio = req.body.bio.trim()
      if (bio.length > 200) {
        throw new AppError('Bio cannot exceed 200 characters', 400)
      }
      updates.bio = bio
    }

    const avatarFile = req.files?.avatar?.[0]
    const bannerFile = req.files?.banner?.[0]

    const [avatarUpload, bannerUpload] = await Promise.all([
      avatarFile
        ? uploadBufferToCloudinary(avatarFile.buffer, 'pulsefeed/avatars')
        : null,
      bannerFile
        ? uploadBufferToCloudinary(bannerFile.buffer, 'pulsefeed/banners')
        : null,
    ])

    if (avatarUpload) {
      updates.avatarUrl = avatarUpload.secure_url
      updates.avatarPublicId = avatarUpload.public_id
    }

    if (bannerUpload) {
      updates.bannerUrl = bannerUpload.secure_url
      updates.bannerPublicId = bannerUpload.public_id
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { new: true, runValidators: true }
    )

    if (!updatedUser) {
      throw new AppError('User account not found', 404)
    }

    res.json({
      user: formatAuthUser(updatedUser),
    })
  } catch (error) {
    next(error)
  }
}

export async function toggleFollow(req, res, next) {
  try {
    const targetId = (req.params.id || '').trim()
    if (!mongoose.isValidObjectId(targetId)) {
      throw new AppError('Invalid user ID', 400)
    }

    if (targetId === req.user.id) {
      throw new AppError('You cannot follow yourself', 400)
    }

    const targetExists = await User.exists({ _id: targetId })
    if (!targetExists) {
      throw new AppError('User not found', 404)
    }

    const targetObjectId = new mongoose.Types.ObjectId(targetId)
    const alreadyFollowing = await User.exists({
      _id: req.user.userId,
      following: targetObjectId,
    })

    let followingNow = false
    let updatedTarget

    if (alreadyFollowing) {
      const [, targetAfterPull] = await Promise.all([
        User.findByIdAndUpdate(req.user.userId, {
          $pull: { following: targetObjectId },
        }),
        User.findByIdAndUpdate(
          targetObjectId,
          { $pull: { followers: req.user.userId } },
          { new: true }
        ),
      ])
      updatedTarget = targetAfterPull
      followingNow = false
    } else {
      const [, targetAfterAdd] = await Promise.all([
        User.findByIdAndUpdate(req.user.userId, {
          $addToSet: { following: targetObjectId },
        }),
        User.findByIdAndUpdate(
          targetObjectId,
          { $addToSet: { followers: req.user.userId } },
          { new: true }
        ),
      ])
      updatedTarget = targetAfterAdd
      followingNow = true
    }

    res.json({
      following: followingNow,
      followersCount: (updatedTarget?.followers || []).length,
      followingCount: (updatedTarget?.following || []).length,
    })
  } catch (error) {
    next(error)
  }
}
