import mongoose from 'mongoose'
import { AppError } from './AppError.js'

/**
 * Formats a Post document (populated or unpopulated) for API responses,
 * intentionally omitting internal fields like `reports` and `imagePublicId`.
 */
export function formatPost(post) {
  const populatedAuthor =
    post.userId && typeof post.userId === 'object' && post.userId._id
      ? post.userId
      : null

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

  const boostedUntil = post.boostedUntil || null
  const isBoosted = Boolean(
    boostedUntil && new Date(boostedUntil).getTime() > Date.now()
  )

  return {
    id: post._id.toString(),
    userId: populatedAuthor
      ? populatedAuthor._id.toString()
      : post.userId.toString(),
    username: post.username,
    authorDisplayName: populatedAuthor?.displayName || '',
    authorAvatarUrl: populatedAuthor?.avatarUrl || '',
    text: post.text || '',
    imageUrl: post.imageUrl || '',
    likes,
    comments,
    likesCount: likes.length,
    commentsCount: comments.length,
    sharesCount: post.sharesCount || 0,
    boostedUntil,
    isBoosted,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  }
}

export function encodeCursor(post) {
  if (!post?.createdAt || !post?._id) return null
  return `${new Date(post.createdAt).toISOString()}_${post._id.toString()}`
}

export function decodeCursor(rawCursor) {
  if (typeof rawCursor !== 'string' || !rawCursor.trim()) return null
  const parts = rawCursor.trim().split('_')
  if (parts.length !== 2) {
    throw new AppError('Invalid pagination cursor', 400)
  }

  const [isoDate, id] = parts
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime()) || !mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid pagination cursor', 400)
  }

  return {
    createdAt: date,
    id: new mongoose.Types.ObjectId(id),
  }
}
