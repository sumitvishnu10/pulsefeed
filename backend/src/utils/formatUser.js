export function formatAuthUser(user) {
  const following = Array.isArray(user.following) ? user.following : []
  const followers = Array.isArray(user.followers) ? user.followers : []
  const savedPosts = Array.isArray(user.savedPosts) ? user.savedPosts : []

  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    displayName: user.displayName || '',
    bio: user.bio || '',
    avatarUrl: user.avatarUrl || '',
    bannerUrl: user.bannerUrl || '',
    followersCount: followers.length,
    followingCount: following.length,
    followingIds: following.map((id) => id.toString()),
    savedPostIds: savedPosts.map((id) => id.toString()),
    createdAt: user.createdAt,
  }
}

export function formatPublicProfile(
  user,
  viewerId,
  counts = { postsCount: 0, likedPostsCount: 0, savedPostsCount: 0 }
) {
  const userId = user._id.toString()
  const followers = Array.isArray(user.followers) ? user.followers : []
  const following = Array.isArray(user.following) ? user.following : []
  const isOwnProfile = Boolean(viewerId && userId === viewerId.toString())

  return {
    id: userId,
    username: user.username,
    displayName: user.displayName || '',
    bio: user.bio || '',
    avatarUrl: user.avatarUrl || '',
    bannerUrl: user.bannerUrl || '',
    followersCount: followers.length,
    followingCount: following.length,
    isFollowing: Boolean(
      viewerId &&
      followers.some(
        (followerId) => followerId.toString() === viewerId.toString()
      )
    ),
    isOwnProfile,
    postsCount: counts.postsCount ?? 0,
    likedPostsCount: counts.likedPostsCount ?? 0,
    ...(isOwnProfile ? { savedPostsCount: counts.savedPostsCount ?? 0 } : {}),
    createdAt: user.createdAt,
  }
}
