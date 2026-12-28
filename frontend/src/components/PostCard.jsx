import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded'
import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded'
import ShareRoundedIcon from '@mui/icons-material/ShareRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Link,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { apiRequest } from '../api/client.js'
import { useAuth } from '../context/useAuth.js'
import {
  ACCENT_COLORS,
  APP_COLUMN_WIDTH,
  SHAPE_RADII,
  SOFT_SHADOWS,
} from '../theme.js'
import { getAvatarColor } from '../utils/avatarColor.js'
import { formatFullDate } from '../utils/formatTime.js'
import {
  getAvatarImageUrl,
  getFeedImageUrl,
} from '../utils/optimizeImageUrl.js'
import PostActionSheet from './post/PostActionSheet.jsx'
import PostCommentsSection from './post/PostCommentsSection.jsx'
import {
  ConfirmDeleteDialog,
  ImageLightboxDialog,
  LikesListDialog,
  PostDetailsDialog,
  ReportPostDialog,
} from './post/PostDialogs.jsx'

function formatLikedSummary(likes) {
  if (!likes.length) return ''
  if (likes.length === 1) return `Liked by @${likes[0].username}`
  if (likes.length === 2) {
    return `Liked by @${likes[0].username} and @${likes[1].username}`
  }
  return `Liked by @${likes[0].username} and ${likes.length - 1} others`
}

function isPostCurrentlyBoosted(boostedUntil) {
  if (!boostedUntil) return false
  const ms = new Date(boostedUntil).getTime()
  return Number.isFinite(ms) && ms > Date.now()
}

function PostCard({ post, onPostUpdated, onPostDeleted, onPostSaveToggled }) {
  const { user, toggleFollowUser, toggleSavePost } = useAuth()
  const likeInFlightRef = useRef(false)
  const commentInFlightRef = useRef(false)
  const boostInFlightRef = useRef(false)
  const shareInFlightRef = useRef(false)

  const [commentsOpen, setCommentsOpen] = useState(false)
  const [likesDialogOpen, setLikesDialogOpen] = useState(false)
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false)
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [reportDialogOpen, setReportDialogOpen] = useState(false)
  const [reportReason, setReportReason] = useState('Spam')
  const [reportSubmitting, setReportSubmitting] = useState(false)
  const [reportError, setReportError] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [likePopping, setLikePopping] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [commentSending, setCommentSending] = useState(false)
  const [actionError, setActionError] = useState('')
  const [snackbarMessage, setSnackbarMessage] = useState('')
  const [nowTick, setNowTick] = useState(() => Date.now())

  useEffect(() => {
    if (!post.boostedUntil) return undefined
    const expiryMs = new Date(post.boostedUntil).getTime()
    const remaining = expiryMs - Date.now()
    if (!Number.isFinite(remaining) || remaining <= 0) return undefined

    // Re-render right after boost expiry so the Boosted badge clears automatically.
    const timer = setTimeout(
      () => setNowTick(Date.now()),
      Math.min(remaining + 50, 2147483647)
    )
    return () => clearTimeout(timer)
  }, [post.boostedUntil])

  const likes = post.likes || []
  const comments = post.comments || []
  const isLiked = likes.some((entry) => entry.userId === user.id)
  const isOwnPost = post.userId === user.id
  const isFollowingAuthor = (user.followingIds || []).includes(post.userId)
  const isSaved = (user.savedPostIds || []).includes(post.id)
  const isBoosted = Boolean(
    post.boostedUntil && new Date(post.boostedUntil).getTime() > nowTick
  )
  const boostAlreadyActive =
    isBoosted || isPostCurrentlyBoosted(post.boostedUntil)
  const avatarSrc = getAvatarImageUrl(
    isOwnPost ? user.avatarUrl || post.authorAvatarUrl : post.authorAvatarUrl
  )
  const displayName = isOwnPost
    ? user.displayName || post.authorDisplayName || post.username
    : post.authorDisplayName || post.username
  const profilePath = `/user/${encodeURIComponent(post.userId)}`

  async function handleToggleLike() {
    if (likeInFlightRef.current) return
    likeInFlightRef.current = true
    setActionError('')

    if (!isLiked) {
      setLikePopping(true)
      setTimeout(() => setLikePopping(false), 300)
    }

    const previousPost = post
    const nextLikes = isLiked
      ? likes.filter((entry) => entry.userId !== user.id)
      : [
          ...likes,
          {
            userId: user.id,
            username: user.username,
            createdAt: new Date().toISOString(),
          },
        ]

    onPostUpdated?.({
      ...post,
      likes: nextLikes,
      likesCount: nextLikes.length,
    })

    try {
      const data = await apiRequest(`/posts/${post.id}/like`, {
        method: 'POST',
      })
      onPostUpdated?.(data.post)
    } catch (err) {
      onPostUpdated?.(previousPost)
      setActionError(err.message || 'Could not update like. Please try again.')
    } finally {
      likeInFlightRef.current = false
    }
  }

  async function handleToggleFollow() {
    if (isOwnPost) return
    setActionError('')
    try {
      await toggleFollowUser(post.userId)
    } catch (err) {
      setActionError(err.message || 'Could not update follow status.')
    }
  }

  async function handleToggleSave() {
    setSheetOpen(false)
    setActionError('')
    try {
      const data = await toggleSavePost(post.id)
      if (!data) return
      setSnackbarMessage(data.saved ? 'Post saved' : 'Removed from saved')
      onPostSaveToggled?.(post.id, data.saved)
    } catch (err) {
      setActionError(err.message || 'Could not update saved state.')
    }
  }

  async function handleCopyLink() {
    setSheetOpen(false)
    const postUrl = `${window.location.origin}/post/${post.id}`
    try {
      await navigator.clipboard.writeText(postUrl)
      setSnackbarMessage('Link copied to clipboard')
    } catch {
      setActionError('Could not copy link to clipboard.')
    }
  }

  function handleOpenDetails() {
    setSheetOpen(false)
    setDetailsDialogOpen(true)
  }

  function handleOpenReport() {
    setSheetOpen(false)
    setReportReason('Spam')
    setReportError('')
    setReportDialogOpen(true)
  }

  async function handleReportSubmit(event) {
    event.preventDefault()
    if (reportSubmitting) return
    setReportError('')
    setReportSubmitting(true)
    try {
      const data = await apiRequest(`/posts/${post.id}/report`, {
        method: 'POST',
        body: JSON.stringify({ reason: reportReason }),
      })
      setReportDialogOpen(false)
      setSnackbarMessage(data.message || 'Report submitted')
    } catch (err) {
      setReportError(err.message || 'Could not submit report.')
    } finally {
      setReportSubmitting(false)
    }
  }

  async function handleCommentSubmit(event) {
    event.preventDefault()
    if (commentInFlightRef.current) return
    setActionError('')

    const trimmed = commentText.trim()
    if (!trimmed) {
      setActionError('Comment cannot be empty.')
      return
    }

    commentInFlightRef.current = true
    setCommentSending(true)

    const previousPost = post
    const optimisticComment = {
      id: `temp-${Date.now()}`,
      userId: user.id,
      username: user.username,
      text: trimmed,
      createdAt: new Date().toISOString(),
    }

    const nextComments = [...comments, optimisticComment]
    setCommentText('')
    setCommentsOpen(true)
    onPostUpdated?.({
      ...post,
      comments: nextComments,
      commentsCount: nextComments.length,
    })

    try {
      const data = await apiRequest(`/posts/${post.id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ text: trimmed }),
      })
      onPostUpdated?.(data.post)
    } catch (err) {
      onPostUpdated?.(previousPost)
      setCommentText(trimmed)
      setActionError(err.message || 'Could not post comment. Please try again.')
    } finally {
      commentInFlightRef.current = false
      setCommentSending(false)
    }
  }

  async function handleBoostPost() {
    setSheetOpen(false)
    if (!isOwnPost || boostInFlightRef.current) return
    boostInFlightRef.current = true
    setActionError('')

    try {
      const data = await apiRequest(`/posts/${post.id}/boost`, {
        method: 'POST',
      })
      setNowTick(Date.now())
      onPostUpdated?.(data.post)
      setSnackbarMessage('Post boosted for 24 hours')
    } catch (err) {
      setActionError(err.message || 'Could not boost post.')
    } finally {
      boostInFlightRef.current = false
    }
  }

  async function handleDeletePost() {
    setDeleting(true)
    setActionError('')
    try {
      await apiRequest(`/posts/${post.id}`, {
        method: 'DELETE',
      })
      setDeleteDialogOpen(false)
      onPostDeleted?.(post.id)
    } catch (err) {
      setActionError(err.message || 'Could not delete post.')
      setDeleteDialogOpen(false)
    } finally {
      setDeleting(false)
    }
  }

  async function handleShare() {
    if (shareInFlightRef.current) return
    setActionError('')

    const shareUrl = `${window.location.origin}/post/${post.id}`
    let shared = false
    let viaClipboard = false

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${displayName} on PulseFeed`,
          text: post.text || `Check out @${post.username}'s post on PulseFeed`,
          url: shareUrl,
        })
        shared = true
      } catch (err) {
        if (err?.name === 'AbortError') return
      }
    }

    if (!shared) {
      try {
        await navigator.clipboard.writeText(shareUrl)
        shared = true
        viaClipboard = true
      } catch {
        setActionError('Could not copy post link.')
        return
      }
    }

    if (!shared) return

    shareInFlightRef.current = true
    try {
      const data = await apiRequest(`/posts/${post.id}/share`, {
        method: 'POST',
      })
      onPostUpdated?.(data.post)
      setSnackbarMessage(
        viaClipboard ? 'Post link copied to clipboard' : 'Post shared'
      )
    } catch (err) {
      setSnackbarMessage(
        viaClipboard ? 'Post link copied to clipboard' : 'Post shared'
      )
      setActionError(err.message || 'Could not update share count.')
    } finally {
      shareInFlightRef.current = false
    }
  }

  const boostStatusText = boostAlreadyActive
    ? `Active until ${formatFullDate(post.boostedUntil)}`
    : post.boostedUntil
      ? `Expired (${formatFullDate(post.boostedUntil)})`
      : 'Not boosted'

  return (
    <Card
      sx={{
        ...(boostAlreadyActive && {
          boxShadow: `0 0 0 1.5px ${ACCENT_COLORS.orange}, ${SOFT_SHADOWS.card}`,
        }),
      }}
    >
      <CardContent sx={{ p: '14px', '&:last-child': { pb: '14px' } }}>
        <Stack spacing={1.25}>
          {boostAlreadyActive && (
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                alignSelf: 'flex-start',
                gap: 0.5,
                px: 1.25,
                py: 0.35,
                borderRadius: 999,
                bgcolor: ACCENT_COLORS.boostBg,
                border: '1px solid',
                borderColor: ACCENT_COLORS.boost,
                color: ACCENT_COLORS.boostText,
              }}
            >
              <RocketLaunchRoundedIcon
                sx={{ fontSize: 14, color: ACCENT_COLORS.boost }}
              />
              <Typography
                variant="caption"
                sx={{ fontSize: '11.5px', fontWeight: 700, lineHeight: 1 }}
              >
                Boosted
              </Typography>
            </Box>
          )}

          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
            <Box
              component={RouterLink}
              to={profilePath}
              aria-label={`View @${post.username} profile`}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 44,
                minHeight: 44,
                ml: -0.5,
                textDecoration: 'none',
                flexShrink: 0,
              }}
            >
              <Avatar
                src={avatarSrc || undefined}
                alt={displayName}
                slotProps={{ img: { loading: 'lazy' } }}
                sx={{
                  width: 36,
                  height: 36,
                  bgcolor: getAvatarColor(post.username),
                  color: ACCENT_COLORS.white,
                  border: `2px solid ${ACCENT_COLORS.card}`,
                  boxShadow: `0 0 0 1.5px ${ACCENT_COLORS.indigo}`,
                  fontSize: '0.875rem',
                  fontWeight: 700,
                }}
              >
                {post.username.charAt(0).toUpperCase()}
              </Avatar>
            </Box>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Link
                component={RouterLink}
                to={profilePath}
                underline="hover"
                color="text.primary"
                sx={{
                  display: 'block',
                  fontWeight: 700,
                  fontSize: '14.5px',
                  lineHeight: 1.25,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {displayName}
              </Link>
              <Link
                component={RouterLink}
                to={profilePath}
                underline="hover"
                color="text.secondary"
                sx={{
                  display: 'block',
                  fontSize: '12px',
                  lineHeight: 1.3,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                @{post.username}
              </Link>
              <Link
                component={RouterLink}
                to={`/post/${post.id}`}
                underline="hover"
                color="text.secondary"
                sx={{
                  display: 'inline-block',
                  fontSize: '11.5px',
                  lineHeight: 1.3,
                }}
              >
                {formatFullDate(post.createdAt)}
              </Link>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                flexShrink: 0,
                mr: -0.5,
              }}
            >
              {!isOwnPost && (
                <Button
                  type="button"
                  variant="outlined"
                  color={isFollowingAuthor ? 'inherit' : 'secondary'}
                  onClick={handleToggleFollow}
                  startIcon={
                    isFollowingAuthor ? (
                      <CheckRoundedIcon sx={{ fontSize: 15 }} />
                    ) : (
                      <PersonAddRoundedIcon sx={{ fontSize: 15 }} />
                    )
                  }
                  sx={{
                    minHeight: 44,
                    px: 1.5,
                    fontSize: '12px',
                    borderColor: ACCENT_COLORS.borderSubtle,
                    color: ACCENT_COLORS.indigo,
                    ...(isFollowingAuthor && {
                      bgcolor: ACCENT_COLORS.indigoSoftBg,
                    }),
                  }}
                >
                  {isFollowingAuthor ? 'Following' : 'Follow'}
                </Button>
              )}

              <IconButton
                onClick={() => setSheetOpen(true)}
                aria-label="Post actions"
                sx={{ width: 44, height: 44 }}
              >
                <MoreVertRoundedIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Box>
          </Box>

          {post.text && (
            <Typography
              variant="body1"
              sx={{
                fontSize: '14px',
                whiteSpace: 'pre-line',
                wordBreak: 'break-word',
                lineHeight: 1.5,
              }}
            >
              {post.text}
            </Typography>
          )}

          {post.imageUrl && (
            <Box
              onClick={() => setImagePreviewOpen(true)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setImagePreviewOpen(true)
                }
              }}
              aria-label={`View full image from @${post.username}`}
              sx={{
                borderRadius: `${SHAPE_RADII.image}px`,
                overflow: 'hidden',
                bgcolor: ACCENT_COLORS.surfaceMuted,
                cursor: 'pointer',
              }}
            >
              <Box
                component="img"
                src={getFeedImageUrl(post.imageUrl)}
                alt={`Post by @${post.username}`}
                loading="lazy"
                sx={{
                  display: 'block',
                  width: '100%',
                  maxHeight: 300,
                  objectFit: 'cover',
                }}
              />
            </Box>
          )}

          <Divider />

          <Stack spacing={0.25}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 0.75,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Button
                  type="button"
                  onClick={handleToggleLike}
                  startIcon={
                    isLiked ? (
                      <FavoriteRoundedIcon
                        className={likePopping ? 'like-pop' : ''}
                        sx={{ fontSize: 18, color: ACCENT_COLORS.like }}
                      />
                    ) : (
                      <FavoriteBorderRoundedIcon
                        sx={{ fontSize: 18, color: ACCENT_COLORS.like }}
                      />
                    )
                  }
                  sx={{
                    minWidth: 44,
                    minHeight: 44,
                    px: 1.5,
                    borderRadius: 999,
                    fontSize: '13px',
                    bgcolor: isLiked
                      ? ACCENT_COLORS.likeBg
                      : ACCENT_COLORS.surfaceMuted,
                    color: isLiked ? ACCENT_COLORS.likeText : 'text.secondary',
                  }}
                >
                  {post.likesCount}
                </Button>

                <Button
                  type="button"
                  onClick={() => setCommentsOpen((prev) => !prev)}
                  aria-expanded={commentsOpen}
                  aria-label="Toggle comments"
                  startIcon={
                    <ChatBubbleOutlineRoundedIcon
                      sx={{ fontSize: 18, color: ACCENT_COLORS.comment }}
                    />
                  }
                  sx={{
                    minWidth: 44,
                    minHeight: 44,
                    px: 1.5,
                    borderRadius: 999,
                    fontSize: '13px',
                    bgcolor: commentsOpen
                      ? ACCENT_COLORS.commentBg
                      : ACCENT_COLORS.surfaceMuted,
                    color: commentsOpen
                      ? ACCENT_COLORS.comment
                      : 'text.secondary',
                  }}
                >
                  {post.commentsCount}
                </Button>
              </Box>

              <Button
                type="button"
                color="inherit"
                onClick={handleShare}
                aria-label="Share post"
                startIcon={<ShareRoundedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  minWidth: 44,
                  minHeight: 44,
                  px: 1.5,
                  borderRadius: 999,
                  fontSize: '13px',
                  bgcolor: ACCENT_COLORS.surfaceMuted,
                  color: 'text.secondary',
                }}
              >
                {post.sharesCount ?? 0}
              </Button>
            </Box>

            {likes.length > 0 && (
              <Box>
                <Button
                  type="button"
                  variant="text"
                  onClick={() => setLikesDialogOpen(true)}
                  sx={{
                    px: 0.75,
                    minWidth: 44,
                    minHeight: 44,
                    fontSize: '12px',
                    color: 'text.secondary',
                    fontWeight: 500,
                    justifyContent: 'flex-start',
                  }}
                >
                  {formatLikedSummary(likes)}
                </Button>
              </Box>
            )}
          </Stack>

          {actionError && <Alert severity="error">{actionError}</Alert>}

          <PostCommentsSection
            open={commentsOpen}
            comments={comments}
            commentText={commentText}
            onCommentTextChange={(value) => {
              setCommentText(value)
              if (actionError) setActionError('')
            }}
            onCommentSubmit={handleCommentSubmit}
            commentSending={commentSending}
          />
        </Stack>
      </CardContent>

      <PostActionSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        isSaved={isSaved}
        isOwnPost={isOwnPost}
        boostAlreadyActive={boostAlreadyActive}
        onToggleSave={handleToggleSave}
        onOpenDetails={handleOpenDetails}
        onCopyLink={handleCopyLink}
        onBoost={handleBoostPost}
        onOpenDelete={() => {
          setSheetOpen(false)
          setDeleteDialogOpen(true)
        }}
        onOpenReport={handleOpenReport}
      />

      <PostDetailsDialog
        open={detailsDialogOpen}
        onClose={() => setDetailsDialogOpen(false)}
        post={post}
        displayName={displayName}
        avatarSrc={avatarSrc}
        profilePath={profilePath}
        boostAlreadyActive={boostAlreadyActive}
        boostStatusText={boostStatusText}
      />

      <ReportPostDialog
        open={reportDialogOpen}
        onClose={() => !reportSubmitting && setReportDialogOpen(false)}
        username={post.username}
        reason={reportReason}
        onReasonChange={setReportReason}
        onSubmit={handleReportSubmit}
        submitting={reportSubmitting}
        error={reportError}
      />

      <ConfirmDeleteDialog
        open={deleteDialogOpen}
        onClose={() => !deleting && setDeleteDialogOpen(false)}
        onConfirm={handleDeletePost}
        deleting={deleting}
      />

      <LikesListDialog
        open={likesDialogOpen}
        onClose={() => setLikesDialogOpen(false)}
        likes={likes}
      />

      {post.imageUrl && (
        <ImageLightboxDialog
          open={imagePreviewOpen}
          onClose={() => setImagePreviewOpen(false)}
          imageUrl={post.imageUrl}
          username={post.username}
        />
      )}

      <Snackbar
        open={Boolean(snackbarMessage)}
        autoHideDuration={2500}
        onClose={() => setSnackbarMessage('')}
        message={snackbarMessage}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        slotProps={{
          content: {
            sx: {
              width: '100%',
              borderRadius: `${SHAPE_RADII.input}px`,
              bgcolor: ACCENT_COLORS.darkIndigo,
              color: ACCENT_COLORS.white,
            },
          },
        }}
        sx={{
          mb: 10,
          left: 0,
          right: 0,
          mx: 'auto',
          width: 'calc(100% - 24px)',
          maxWidth: APP_COLUMN_WIDTH - 24,
        }}
      />
    </Card>
  )
}

export default PostCard
