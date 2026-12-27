const CLOUDINARY_UPLOAD_SEGMENT = '/image/upload/'

/**
 * Inserts Cloudinary delivery transformations (auto format, auto quality, and
 * bounded dimensions) so mobile and desktop viewports avoid downloading raw originals.
 */
export function optimizeCloudinaryUrl(url, transform) {
  if (typeof url !== 'string' || !url) return ''
  if (
    !url.includes('res.cloudinary.com') ||
    !url.includes(CLOUDINARY_UPLOAD_SEGMENT)
  ) {
    return url
  }

  const [prefix, rest] = url.split(CLOUDINARY_UPLOAD_SEGMENT)
  if (!rest || rest.startsWith('f_auto')) {
    return url
  }

  return `${prefix}${CLOUDINARY_UPLOAD_SEGMENT}${transform}/${rest}`
}

export function getFeedImageUrl(url) {
  return optimizeCloudinaryUrl(url, 'f_auto,q_auto,w_900,c_limit')
}

export function getLightboxImageUrl(url) {
  return optimizeCloudinaryUrl(url, 'f_auto,q_auto,w_1400,c_limit')
}

export function getAvatarImageUrl(url) {
  return optimizeCloudinaryUrl(url, 'f_auto,q_auto,w_160,h_160,c_fill,g_face')
}

export function getBannerImageUrl(url) {
  return optimizeCloudinaryUrl(url, 'f_auto,q_auto,w_900,h_300,c_fill')
}
