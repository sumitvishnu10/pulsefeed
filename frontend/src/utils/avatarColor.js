import { AVATAR_PALETTE } from '../theme.js'

export function getAvatarColor(username = '') {
  const input = String(username || '')
    .trim()
    .toLowerCase()
  if (!input) return AVATAR_PALETTE[0]

  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0
  }

  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length]
}
