import mongoose from 'mongoose'
import { uploadBufferToCloudinary } from '../config/cloudinary.js'
import Post from '../models/Post.js'
import { AppError } from '../utils/AppError.js'

export function formatPost(post) {
  const likes = (post.likes || []).map((like) => ({
    userId: like.userId.toString(),
    username: like.username,
    createdAt: like.createdAt,
  }))

  const comments = (post.comments || []).map((comment) => ({
    id: comment._id.toString(),
    userId: comment.userId.toString(),
    username: comment.username,
    text: comment.text,
    createdAt: comment.createdAt,
  }))

  return {
    id: post._id.toString(),
    userId: post.userId.toString(),
    username: post.username,
    text: post.text || '',
    imageUrl: post.imageUrl || '',
    likes,
    comments,
    likesCount: likes.length,
    commentsCount: comments.length,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  }
}

export async function getPosts(req, res, next) {
  try {
    const rawPage = Number.parseInt(req.query.page, 10)
    const rawLimit = Number.parseInt(req.query.limit, 10)

    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.min(rawLimit, 20) : 10
    const skip = (page - 1) * limit

    const filter = {}
    if (typeof req.query.userId === 'string' && req.query.userId.trim()) {
      const userId = req.query.userId.trim()
      if (!mongoose.isValidObjectId(userId)) {
        throw new AppError('Invalid userId filter', 400)
      }
      filter.userId = userId
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments(filter),
    ])

    const totalPages = Math.max(1, Math.ceil(total / limit))

    res.json({
      posts: posts.map(formatPost),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page * limit < total,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function createPost(req, res, next) {
  try {
    const rawText = req.body?.text
    const text = typeof rawText === 'string' ? rawText.trim() : ''

    if (text.length > 1000) {
      throw new AppError('Post text cannot exceed 1000 characters', 400)
    }

    if (!text && !req.file) {
      throw new AppError('Post must contain text or an image', 400)
    }

    let imageUrl = ''
    let imagePublicId = ''

    if (req.file) {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer)
      imageUrl = uploaded.secure_url
      imagePublicId = uploaded.public_id
    }

    const post = await Post.create({
      userId: req.user.userId,
      username: req.user.username,
      text,
      imageUrl,
      imagePublicId,
    })

    res.status(201).json({
      post: formatPost(post),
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
    let updatedPost = await Post.findOneAndUpdate(
      { _id: id, 'likes.userId': req.user.userId },
      { $pull: { likes: { userId: req.user.userId } } },
      { new: true }
    )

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
      )
      liked = Boolean(updatedPost)
    }

    if (!updatedPost) {
      const exists = await Post.exists({ _id: id })
      if (!exists) {
        throw new AppError('Post not found', 404)
      }
      updatedPost = await Post.findById(id)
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
    )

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
