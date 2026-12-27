import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { formatAuthUser } from '../utils/formatUser.js'

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new AppError('Server JWT configuration is missing', 500)
  }
  return secret
}

async function resolveUserFromToken(token) {
  const decoded = jwt.verify(token, getJwtSecret())
  const user = await User.findById(decoded.userId).select(
    '_id username email displayName bio avatarUrl bannerUrl followers following savedPosts createdAt'
  )

  if (!user) {
    throw new AppError('User account no longer exists', 401)
  }

  return {
    ...formatAuthUser(user),
    userId: user._id,
    followingObjectIds: Array.isArray(user.following) ? user.following : [],
    savedPostObjectIds: Array.isArray(user.savedPosts) ? user.savedPosts : [],
  }
}

export async function protect(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || ''
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError('Authentication required', 401)
    }

    const token = authHeader.slice(7).trim()
    if (!token) {
      throw new AppError('Authentication required', 401)
    }

    req.user = await resolveUserFromToken(token)
    next()
  } catch (error) {
    next(error)
  }
}

export async function optionalProtect(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || ''
    if (!authHeader.startsWith('Bearer ')) {
      return next()
    }

    const token = authHeader.slice(7).trim()
    if (!token) {
      return next()
    }

    req.user = await resolveUserFromToken(token)
    next()
  } catch {
    next()
  }
}
