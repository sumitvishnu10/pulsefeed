import mongoose from 'mongoose'
import Post from '../models/Post.js'
import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { formatPost } from '../utils/formatPost.js'

const BOOST_DURATION_MS = 24 * 60 * 60 * 1000
const REPORT_REASONS = new Set(['Spam', 'Abuse', 'Inappropriate', 'Other'])

export async function boostPost(req, res, next) {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid post ID', 400)
    }

    const post = await Post.findById(id)
    if (!post) {
      throw new AppError('Post not found', 404)
    }

    if (post.userId.toString() !== req.user.id) {
      throw new AppError('You can only boost your own posts', 403)
    }

    const now = new Date()
    // Enforce one active boost per user across all of their posts.
    const activeBoost = await Post.findOne({
      userId: req.user.userId,
      boostedUntil: { $gt: now },
    }).select('_id boostedUntil')

    if (activeBoost) {
      const message =
        activeBoost._id.toString() === id
          ? 'This post is already boosted'
          : 'You already have an active boosted post. Wait until it expires to boost another.'
      throw new AppError(message, 409)
    }

    post.boostedUntil = new Date(now.getTime() + BOOST_DURATION_MS)
    await post.save()
    await post.populate('userId', 'avatarUrl displayName')

    res.json({
      post: formatPost(post),
    })
  } catch (error) {
    next(error)
  }
}

export async function sharePost(req, res, next) {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid post ID', 400)
    }

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      { $inc: { sharesCount: 1 } },
      { new: true }
    ).populate('userId', 'avatarUrl displayName')

    if (!updatedPost) {
      throw new AppError('Post not found', 404)
    }

    res.json({
      sharesCount: updatedPost.sharesCount || 0,
      post: formatPost(updatedPost),
    })
  } catch (error) {
    next(error)
  }
}

export async function toggleLike(req, res, next) {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid post ID', 400)
    }

    let liked = false
    // Two-step conditional update avoids duplicate likes under rapid double-taps.
    let updatedPost = await Post.findOneAndUpdate(
      { _id: id, 'likes.userId': req.user.userId },
      { $pull: { likes: { userId: req.user.userId } } },
      { new: true }
    ).populate('userId', 'avatarUrl displayName')

    if (!updatedPost) {
      updatedPost = await Post.findOneAndUpdate(
        { _id: id, 'likes.userId': { $ne: req.user.userId } },
        {
          $push: {
            likes: {
              userId: req.user.userId,
              username: req.user.username,
            },
          },
        },
        { new: true }
      ).populate('userId', 'avatarUrl displayName')
      liked = Boolean(updatedPost)
    }

    if (!updatedPost) {
      const exists = await Post.exists({ _id: id })
      if (!exists) {
        throw new AppError('Post not found', 404)
      }
      updatedPost = await Post.findById(id).populate(
        'userId',
        'avatarUrl displayName'
      )
      liked = updatedPost.likes.some(
        (entry) => entry.userId.toString() === req.user.id
      )
    }

    res.json({
      liked,
      post: formatPost(updatedPost),
    })
  } catch (error) {
    next(error)
  }
}

export async function addComment(req, res, next) {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid post ID', 400)
    }

    const rawText = req.body?.text
    const text = typeof rawText === 'string' ? rawText.trim() : ''

    if (!text) {
      throw new AppError('Comment text cannot be empty', 400)
    }
    if (text.length > 500) {
      throw new AppError('Comment cannot exceed 500 characters', 400)
    }

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      {
        $push: {
          comments: {
            userId: req.user.userId,
            username: req.user.username,
            text,
          },
        },
      },
      { new: true, runValidators: true }
    ).populate('userId', 'avatarUrl displayName')

    if (!updatedPost) {
      throw new AppError('Post not found', 404)
    }

    const formatted = formatPost(updatedPost)
    const latestComment = formatted.comments[formatted.comments.length - 1]

    res.status(201).json({
      comment: latestComment,
      post: formatted,
    })
  } catch (error) {
    next(error)
  }
}

export async function toggleSavePost(req, res, next) {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid post ID', 400)
    }

    const exists = await Post.exists({ _id: id })
    if (!exists) {
      throw new AppError('Post not found', 404)
    }

    const postObjectId = new mongoose.Types.ObjectId(id)
    const alreadySaved = await User.exists({
      _id: req.user.userId,
      savedPosts: postObjectId,
    })

    let updatedUser
    let saved = false

    if (alreadySaved) {
      updatedUser = await User.findByIdAndUpdate(
        req.user.userId,
        { $pull: { savedPosts: postObjectId } },
        { new: true }
      ).select('savedPosts')
      saved = false
    } else {
      updatedUser = await User.findByIdAndUpdate(
        req.user.userId,
        { $addToSet: { savedPosts: postObjectId } },
        { new: true }
      ).select('savedPosts')
      saved = true
    }

    const savedPostIds = Array.isArray(updatedUser?.savedPosts)
      ? updatedUser.savedPosts.map((entry) => entry.toString())
      : []

    res.json({
      saved,
      savedPostIds,
    })
  } catch (error) {
    next(error)
  }
}

export async function reportPost(req, res, next) {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid post ID', 400)
    }

    const reason =
      typeof req.body?.reason === 'string' ? req.body.reason.trim() : ''
    if (!REPORT_REASONS.has(reason)) {
      throw new AppError(
        'Please select a valid report reason (Spam, Abuse, Inappropriate, or Other)',
        400
      )
    }

    const post = await Post.findById(id).select('_id userId')
    if (!post) {
      throw new AppError('Post not found', 404)
    }

    if (post.userId.toString() === req.user.id) {
      throw new AppError('You cannot report your own post', 403)
    }

    // Atomic $ne guard ensures at most one report per user per post.
    const updated = await Post.findOneAndUpdate(
      { _id: id, 'reports.userId': { $ne: req.user.userId } },
      {
        $push: {
          reports: {
            userId: req.user.userId,
            reason,
          },
        },
      },
      { new: false }
    ).select('_id')

    if (!updated) {
      throw new AppError('You have already reported this post', 409)
    }

    res.status(201).json({
      message: 'Report submitted',
    })
  } catch (error) {
    next(error)
  }
}
