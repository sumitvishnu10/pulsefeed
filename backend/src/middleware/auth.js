import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new AppError('Server JWT configuration is missing', 500)
  }
  return secret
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

    const decoded = jwt.verify(token, getJwtSecret())
    const user = await User.findById(decoded.userId).select(
      '_id username email createdAt'
    )

    if (!user) {
      throw new AppError('User account no longer exists', 401)
    }

    req.user = {
      id: user._id.toString(),
      userId: user._id,
      username: user.username,
      email: user.email,
      createdAt: user.createdAt,
    }

    next()
  } catch (error) {
    next(error)
  }
}
