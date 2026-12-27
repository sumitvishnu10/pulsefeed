import jwt from 'jsonwebtoken'
import { getJwtSecret } from '../middleware/auth.js'
import User from '../models/User.js'
import { AppError } from '../utils/AppError.js'
import { formatAuthUser } from '../utils/formatUser.js'
import {
  validateLoginInput,
  validateSignupInput,
} from '../utils/validateAuth.js'

function signToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), username: user.username },
    getJwtSecret(),
    { expiresIn: '7d' }
  )
}

export async function signup(req, res, next) {
  try {
    getJwtSecret()
    const { username, email, password } = validateSignupInput(req.body)

    const existing = await User.findOne({
      $or: [{ email }, { username }],
    }).select('_id email username')

    if (existing) {
      const conflictMessage =
        existing.email === email
          ? 'Email is already registered'
          : 'Username is already taken'
      throw new AppError(conflictMessage, 409)
    }

    const user = await User.create({ username, email, password })
    const token = signToken(user)

    res.status(201).json({
      token,
      user: formatAuthUser(user),
    })
  } catch (error) {
    next(error)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = validateLoginInput(req.body)

    const user = await User.findOne({ email }).select('+password')
    if (!user) {
      throw new AppError('Invalid email or password', 401)
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      throw new AppError('Invalid email or password', 401)
    }

    const token = signToken(user)

    res.json({
      token,
      user: formatAuthUser(user),
    })
  } catch (error) {
    next(error)
  }
}

export function getMe(req, res) {
  res.json({
    user: {
      id: req.user.id,
      username: req.user.username,
      email: req.user.email,
      displayName: req.user.displayName,
      bio: req.user.bio,
      avatarUrl: req.user.avatarUrl,
      bannerUrl: req.user.bannerUrl,
      followersCount: req.user.followersCount,
      followingCount: req.user.followingCount,
      followingIds: req.user.followingIds || [],
      savedPostIds: req.user.savedPostIds || [],
      createdAt: req.user.createdAt,
    },
  })
}
