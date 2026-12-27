import mongoose from 'mongoose'
import {
  deleteFromCloudinary,
  uploadBufferToCloudinary,
} from '../config/cloudinary.js'
import Post from '../models/Post.js'
import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { decodeCursor, encodeCursor, formatPost } from '../utils/formatPost.js'

const MAX_PAGE_LIMIT = 10
const TRENDING_WINDOW_MS = 7 * 24 * 60 * 60 * 1000

export async function getPosts(req, res, next) {
  try {
    const rawPage = Number.parseInt(req.query.page, 10)
    const rawLimit = Number.parseInt(req.query.limit, 10)

    const page = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1
    // Cap page size at 10 to keep feed payloads fast on mobile networks.
    const limit =
      Number.isFinite(rawLimit) && rawLimit >= 1
        ? Math.min(rawLimit, MAX_PAGE_LIMIT)
        : MAX_PAGE_LIMIT
    const skip = (page - 1) * limit

    const tab = typeof req.query.tab === 'string' ? req.query.tab.trim() : 'all'
    const baseFilter = {}

    if (typeof req.query.userId === 'string' && req.query.userId.trim()) {
      const userId = req.query.userId.trim()
      if (!mongoose.isValidObjectId(userId)) {
        throw new AppError('Invalid userId filter', 400)
      }
      baseFilter.userId = new mongoose.Types.ObjectId(userId)
    }

    if (typeof req.query.likedBy === 'string' && req.query.likedBy.trim()) {
      const likedBy = req.query.likedBy.trim()
      if (!mongoose.isValidObjectId(likedBy)) {
        throw new AppError('Invalid likedBy filter', 400)
      }
      baseFilter['likes.userId'] = new mongoose.Types.ObjectId(likedBy)
    }

    if (tab === 'following') {
      if (!req.user) {
        throw new AppError('Authentication required', 401)
      }
      baseFilter.userId = { $in: req.user.followingObjectIds || [] }
    }

    if (tab === 'saved') {
      if (!req.user) {
        throw new AppError('Authentication required', 401)
      }
      baseFilter._id = { $in: req.user.savedPostObjectIds || [] }
    }

    let posts = []
    let total = 0
    let hasMore = false
    let nextCursor = null

    if (tab === 'trending') {
      const now = new Date()
      const sevenDaysAgo = new Date(now.getTime() - TRENDING_WINDOW_MS)
      const trendingMatch = {
        ...baseFilter,
        $or: [
          { createdAt: { $gte: sevenDaysAgo } },
          { boostedUntil: { $gt: now } },
        ],
      }

      const [aggregated, countResult] = await Promise.all([
        Post.aggregate([
          { $match: trendingMatch },
          {
            $addFields: {
              isActiveBoost: {
                $cond: [
                  {
                    $gt: [{ $ifNull: ['$boostedUntil', new Date(0)] }, now],
                  },
                  1,
                  0,
                ],
              },
              likesCountSort: { $size: { $ifNull: ['$likes', []] } },
              commentsCountSort: { $size: { $ifNull: ['$comments', []] } },
              sharesCountSort: { $ifNull: ['$sharesCount', 0] },
            },
          },
          {
            $addFields: {
              trendingScore: {
                $add: [
                  '$likesCountSort',
                  { $multiply: [2, '$commentsCountSort'] },
                  { $multiply: [2, '$sharesCountSort'] },
                ],
              },
            },
          },
          // Stable sort with _id tie-breaker prevents skipped/duplicated rows across pages.
          {
            $sort: {
              isActiveBoost: -1,
              trendingScore: -1,
              createdAt: -1,
              _id: -1,
            },
          },
          { $skip: skip },
          { $limit: limit },
        ]),
        Post.countDocuments(trendingMatch),
      ])

      posts = await User.populate(aggregated, {
        path: 'userId',
        select: 'avatarUrl displayName',
      })
      total = countResult
      hasMore = page * limit < total
    } else if (tab === 'most_liked' || tab === 'most_commented') {
      const sortStage =
        tab === 'most_liked'
          ? { likesCountSort: -1, createdAt: -1, _id: -1 }
          : { commentsCountSort: -1, createdAt: -1, _id: -1 }

      const [aggregated, countResult] = await Promise.all([
        Post.aggregate([
          { $match: baseFilter },
          {
            $addFields: {
              likesCountSort: { $size: { $ifNull: ['$likes', []] } },
              commentsCountSort: { $size: { $ifNull: ['$comments', []] } },
            },
          },
          { $sort: sortStage },
          { $skip: skip },
          { $limit: limit },
        ]),
        Post.countDocuments(baseFilter),
      ])

      posts = await User.populate(aggregated, {
        path: 'userId',
        select: 'avatarUrl displayName',
      })
      total = countResult
      hasMore = page * limit < total
    } else {
      // Cursor pagination for chronological feeds avoids duplicate/skipped posts when new posts arrive.
      const cursor = decodeCursor(req.query.cursor)
      const queryFilter = cursor
        ? {
            $and: [
              baseFilter,
              {
                $or: [
                  { createdAt: { $lt: cursor.createdAt } },
                  {
                    createdAt: cursor.createdAt,
                    _id: { $lt: cursor.id },
                  },
                ],
              },
            ],
          }
        : baseFilter

      const query = Post.find(queryFilter)
        .sort({ createdAt: -1, _id: -1 })
        .limit(limit + 1)
        .populate('userId', 'avatarUrl displayName')

      if (!cursor && page > 1) {
        query.skip(skip)
      }

      const [found, countResult] = await Promise.all([
        query,
        Post.countDocuments(baseFilter),
      ])

      hasMore = found.length > limit
      posts = hasMore ? found.slice(0, limit) : found
      total = countResult
      nextCursor =
        hasMore && posts.length > 0
          ? encodeCursor(posts[posts.length - 1])
          : null
    }

    const totalPages = Math.max(1, Math.ceil(total / limit))

    res.json({
      posts: posts.map(formatPost),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore,
        nextCursor,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function getPostById(req, res, next) {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid post ID', 400)
    }

    const post = await Post.findById(id).populate(
      'userId',
      'avatarUrl displayName'
    )
    if (!post) {
      throw new AppError('Post not found', 404)
    }

    res.json({
      post: formatPost(post),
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

    await post.populate('userId', 'avatarUrl displayName')

    res.status(201).json({
      post: formatPost(post),
    })
  } catch (error) {
    next(error)
  }
}

export async function deletePost(req, res, next) {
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
      throw new AppError('You can only delete your own posts', 403)
    }

    const publicId = post.imagePublicId
    await Promise.all([
      post.deleteOne(),
      User.updateMany(
        { savedPosts: post._id },
        { $pull: { savedPosts: post._id } }
      ),
    ])

    if (publicId) {
      await deleteFromCloudinary(publicId)
    }

    res.json({
      message: 'Post deleted',
      id,
    })
  } catch (error) {
    next(error)
  }
}
