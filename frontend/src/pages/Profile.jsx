import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded'
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Skeleton,
  Stack,
} from '@mui/material'
import { useCallback, useEffect, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { apiRequest } from '../api/client.js'
import AppShell from '../components/AppShell.jsx'
import EditProfileDialog from '../components/EditProfileDialog.jsx'
import EmptyStateCard from '../components/EmptyStateCard.jsx'
import FeedSkeleton from '../components/FeedSkeleton.jsx'
import PostCard from '../components/PostCard.jsx'
import ProfileHeader from '../components/ProfileHeader.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SegmentedTabs from '../components/SegmentedTabs.jsx'
import { useAuth } from '../context/useAuth.js'
import { usePaginatedPosts } from '../hooks/usePaginatedPosts.js'
import { ACCENT_COLORS, SHAPE_RADII, SOFT_SHADOWS } from '../theme.js'

const PAGE_LIMIT = 10

function buildTabParams(profileId, tab) {
  if (tab === 'saved') return { tab: 'saved' }
  if (tab === 'liked') return { likedBy: profileId }
  return { userId: profileId }
}

function ProfileHeaderSkeleton() {
  return (
    <Card
      sx={{
        overflow: 'hidden',
        mx: '-12px',
        mt: '-12px',
        borderRadius: `0 0 ${SHAPE_RADII.profileBottom}px ${SHAPE_RADII.profileBottom}px`,
      }}
    >
      <Skeleton variant="rectangular" height={84} />
      <CardContent
        sx={{
          pt: 0,
          px: '16px',
          pb: '22px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Box sx={{ mt: '-36px' }}>
          <Skeleton variant="circular" width={72} height={72} />
        </Box>
        <Skeleton variant="text" width={140} height={24} sx={{ mt: 1.25 }} />
        <Skeleton variant="text" width={100} height={18} />
        <Skeleton variant="text" width="75%" height={18} sx={{ mt: 0.75 }} />
        <Skeleton
          variant="rectangular"
          height={52}
          sx={{
            width: '100%',
            mt: 2,
            borderRadius: `${SHAPE_RADII.input}px`,
          }}
        />
      </CardContent>
    </Card>
  )
}

function Profile() {
  const { id: routeUserId, username: routeUsername } = useParams()
  const { user, updateUser, toggleFollowUser } = useAuth()

  const targetIdentifier = routeUserId || routeUsername || user.id
  const hasRouteParam = Boolean(routeUserId || routeUsername)

  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const [profileError, setProfileError] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('posts')
  const [followError, setFollowError] = useState('')

  const {
    posts,
    setPosts,
    pagination,
    loading: postsLoading,
    setLoading: setPostsLoading,
    loadingMore,
    error: postsError,
    setError: setPostsError,
    fetchPage,
    loadMore,
    removePost,
  } = usePaginatedPosts(PAGE_LIMIT)

  const loadTabPosts = useCallback(
    (profileId, tab, silentLoading = false, shouldApply = null) => {
      if (!profileId) return Promise.resolve(null)
      return fetchPage(buildTabParams(profileId, tab), {
        page: 1,
        silentLoading,
        shouldApply,
        filterItem:
          tab === 'posts' ? (post) => post.userId === profileId : null,
      })
    },
    [fetchPage]
  )

  const loadProfileAndPosts = useCallback(async () => {
    setProfileLoading(true)
    setPostsLoading(true)
    setProfileError('')
    setPostsError('')
    setFollowError('')

    try {
      const data = await apiRequest(
        `/users/${encodeURIComponent(targetIdentifier)}`
      )
      setProfile(data.profile)
      setProfileLoading(false)
      await loadTabPosts(data.profile.id, activeTab)
    } catch (err) {
      setProfileError(err.message || 'Could not load profile.')
      setProfileLoading(false)
      setPostsLoading(false)
    }
  }, [
    targetIdentifier,
    activeTab,
    loadTabPosts,
    setPostsError,
    setPostsLoading,
  ])

  useEffect(() => {
    let active = true

    async function init() {
      setProfileLoading(true)
      setPostsLoading(true)
      setProfileError('')
      setPostsError('')
      setFollowError('')
      setActiveTab('posts')

      try {
        const profileData = await apiRequest(
          `/users/${encodeURIComponent(targetIdentifier)}`
        )
        if (!active) return
        setProfile(profileData.profile)
        setProfileLoading(false)

        await loadTabPosts(profileData.profile.id, 'posts', true, () => active)
      } catch (err) {
        if (!active) return
        setProfileError(err.message || 'Could not load profile.')
        setProfileLoading(false)
        setPostsLoading(false)
      }
    }

    init()

    return () => {
      active = false
    }
  }, [targetIdentifier, loadTabPosts, setPostsError, setPostsLoading])

  function handleTabChange(nextTab) {
    if (nextTab === activeTab || !profile) return
    setActiveTab(nextTab)
    loadTabPosts(profile.id, nextTab)
  }

  const isProfileFollowing = Boolean(
    profile &&
    !profile.isOwnProfile &&
    (user.followingIds || []).includes(profile.id)
  )

  async function handleToggleFollow() {
    if (!profile || profile.isOwnProfile) return
    setFollowError('')

    const prevFollowing = isProfileFollowing
    const prevCount = profile.followersCount
    const nextFollowing = !prevFollowing

    setProfile((prev) => ({
      ...prev,
      isFollowing: nextFollowing,
      followersCount: Math.max(0, prevCount + (nextFollowing ? 1 : -1)),
    }))

    try {
      const data = await toggleFollowUser(profile.id)
      if (!data) return
      setProfile((prev) => ({
        ...prev,
        isFollowing: data.following,
        followersCount: data.followersCount,
        followingCount: data.followingCount,
      }))
    } catch (err) {
      setProfile((prev) => ({
        ...prev,
        isFollowing: prevFollowing,
        followersCount: prevCount,
      }))
      setFollowError(err.message || 'Could not update follow status.')
    }
  }

  function handleProfileSaved(updatedUser) {
    updateUser(updatedUser)
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            displayName: updatedUser.displayName,
            bio: updatedUser.bio,
            avatarUrl: updatedUser.avatarUrl,
            bannerUrl: updatedUser.bannerUrl,
          }
        : prev
    )
  }

  function handlePostUpdated(updatedPost) {
    const prevPost = posts.find((p) => p.id === updatedPost.id)
    if (prevPost && profile?.isOwnProfile) {
      const wasLiked = (prevPost.likes || []).some(
        (entry) => entry.userId === user.id
      )
      const isNowLiked = (updatedPost.likes || []).some(
        (entry) => entry.userId === user.id
      )
      if (wasLiked !== isNowLiked) {
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                likedPostsCount: Math.max(
                  0,
                  prev.likedPostsCount + (isNowLiked ? 1 : -1)
                ),
              }
            : prev
        )
      }
    }

    if (
      activeTab === 'liked' &&
      profile?.isOwnProfile &&
      !(updatedPost.likes || []).some((entry) => entry.userId === user.id)
    ) {
      setPosts((prev) => prev.filter((post) => post.id !== updatedPost.id))
      return
    }

    setPosts((prev) =>
      prev.map((post) => (post.id === updatedPost.id ? updatedPost : post))
    )
  }

  function handlePostDeleted(deletedId) {
    removePost(deletedId)
    setProfile((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        postsCount:
          activeTab === 'posts'
            ? Math.max(0, prev.postsCount - 1)
            : prev.postsCount,
        savedPostsCount:
          activeTab === 'saved' && typeof prev.savedPostsCount === 'number'
            ? Math.max(0, prev.savedPostsCount - 1)
            : prev.savedPostsCount,
      }
    })
  }

  function handlePostSaveToggled(postId, isNowSaved) {
    if (!profile?.isOwnProfile) return
    setProfile((prev) =>
      prev
        ? {
            ...prev,
            savedPostsCount: Math.max(
              0,
              (prev.savedPostsCount ?? 0) + (isNowSaved ? 1 : -1)
            ),
          }
        : prev
    )
    if (activeTab === 'saved' && !isNowSaved) {
      removePost(postId)
    }
  }

  return (
    <AppShell>
      <Stack spacing={1.5}>
        {profileLoading ? (
          <ProfileHeaderSkeleton />
        ) : profileError ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={loadProfileAndPosts}
                sx={{ minHeight: 44 }}
              >
                Retry
              </Button>
            }
          >
            {profileError}
          </Alert>
        ) : (
          profile && (
            <>
              <ProfileHeader
                profile={profile}
                ownEmail={user.email}
                isProfileFollowing={isProfileFollowing}
                onOpenEdit={() => setEditOpen(true)}
                onToggleFollow={handleToggleFollow}
                followError={followError}
                backTo={hasRouteParam ? '/' : null}
              />

              <SectionHeading
                title={profile.isOwnProfile ? 'Your Posts' : 'Activity'}
              />

              <SegmentedTabs
                fullWidth
                value={activeTab}
                onChange={handleTabChange}
                tabs={[
                  {
                    key: 'posts',
                    label: `${profile.isOwnProfile ? 'My Posts' : 'Posts'} (${profile.postsCount})`,
                    icon: <ArticleRoundedIcon sx={{ fontSize: 16 }} />,
                  },
                  {
                    key: 'liked',
                    label: `Liked (${profile.likedPostsCount})`,
                    icon: <FavoriteRoundedIcon sx={{ fontSize: 16 }} />,
                  },
                  ...(profile.isOwnProfile
                    ? [
                        {
                          key: 'saved',
                          label: `Saved (${profile.savedPostsCount ?? 0})`,
                          icon: <BookmarkRoundedIcon sx={{ fontSize: 16 }} />,
                        },
                      ]
                    : []),
                ]}
              />

              {postsError && (
                <Alert
                  severity="error"
                  action={
                    <Button
                      color="inherit"
                      size="small"
                      onClick={() => loadTabPosts(profile.id, activeTab)}
                      sx={{ minHeight: 44 }}
                    >
                      Retry
                    </Button>
                  }
                >
                  {postsError}
                </Alert>
              )}

              {postsLoading ? (
                <FeedSkeleton count={2} />
              ) : posts.length === 0 && !postsError ? (
                <EmptyStateCard
                  icon={
                    activeTab === 'saved' ? (
                      <BookmarkRoundedIcon sx={{ fontSize: 26 }} />
                    ) : activeTab === 'liked' ? (
                      <FavoriteRoundedIcon sx={{ fontSize: 26 }} />
                    ) : (
                      <ArticleRoundedIcon sx={{ fontSize: 26 }} />
                    )
                  }
                  iconBg={
                    activeTab === 'saved'
                      ? ACCENT_COLORS.orangeSoftBg
                      : activeTab === 'liked'
                        ? ACCENT_COLORS.orangeSoftBg
                        : ACCENT_COLORS.indigoSoftBg
                  }
                  iconColor={
                    activeTab === 'saved' || activeTab === 'liked'
                      ? ACCENT_COLORS.orange
                      : ACCENT_COLORS.indigo
                  }
                  title={
                    activeTab === 'saved'
                      ? 'No saved posts yet'
                      : activeTab === 'liked'
                        ? 'No liked posts yet'
                        : 'No posts yet'
                  }
                  description={
                    activeTab === 'saved'
                      ? 'Posts you save from the menu will appear here.'
                      : activeTab === 'liked'
                        ? profile.isOwnProfile
                          ? 'Posts you like will show up here.'
                          : `@${profile.username} has not liked any posts yet.`
                        : profile.isOwnProfile
                          ? 'Share your first photo or update with PulseFeed.'
                          : `@${profile.username} has not posted yet.`
                  }
                  action={
                    activeTab === 'posts' &&
                    profile.isOwnProfile && (
                      <Button
                        component={RouterLink}
                        to="/create"
                        variant="contained"
                        startIcon={<AddRoundedIcon sx={{ fontSize: 18 }} />}
                        sx={{
                          px: 2.5,
                          minHeight: 44,
                        }}
                      >
                        Create Post
                      </Button>
                    )
                  }
                />
              ) : (
                <Stack spacing={1.5}>
                  {posts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onPostUpdated={handlePostUpdated}
                      onPostDeleted={handlePostDeleted}
                      onPostSaveToggled={handlePostSaveToggled}
                    />
                  ))}

                  {pagination.hasMore && (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        pt: 0.5,
                      }}
                    >
                      <Button
                        variant="outlined"
                        onClick={loadMore}
                        disabled={loadingMore}
                        startIcon={
                          loadingMore ? <CircularProgress size={16} /> : null
                        }
                        sx={{
                          px: 3,
                          minHeight: 44,
                          bgcolor: ACCENT_COLORS.card,
                          boxShadow: SOFT_SHADOWS.card,
                        }}
                      >
                        {loadingMore ? 'Loading more...' : 'Load more posts'}
                      </Button>
                    </Box>
                  )}
                </Stack>
              )}
            </>
          )
        )}
      </Stack>

      {profile?.isOwnProfile && editOpen && (
        <EditProfileDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          user={user}
          onSaved={handleProfileSaved}
        />
      )}
    </AppShell>
  )
}

export default Profile
