import { AppError } from '../utils/AppError.js'

const EMAIL_REGEX = /^\S+@\S+\.\S+$/
const USERNAME_REGEX = /^[a-zA-Z0-9_.-]+$/

export function validateSignupInput(body = {}) {
  const username = typeof body.username === 'string' ? body.username.trim() : ''
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!username) {
    throw new AppError('Username is required', 400)
  }
  if (username.length < 3 || username.length > 30) {
    throw new AppError('Username must be between 3 and 30 characters', 400)
  }
  if (!USERNAME_REGEX.test(username)) {
    throw new AppError(
      'Username can only contain letters, numbers, underscores, dots, and hyphens',
      400
    )
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    throw new AppError('Please provide a valid email address', 400)
  }
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400)
  }
  if (password.length > 128) {
    throw new AppError('Password cannot exceed 128 characters', 400)
  }

  return { username, email, password }
}

export function validateLoginInput(body = {}) {
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body.password === 'string' ? body.password : ''

  if (!email || !EMAIL_REGEX.test(email)) {
    throw new AppError('Please provide a valid email address', 400)
  }
  if (!password) {
    throw new AppError('Password is required', 400)
  }

  return { email, password }
}
