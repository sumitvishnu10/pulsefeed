import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Collapse,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { useRef, useState } from 'react'
import { apiRequest } from '../api/client.js'
import { useAuth } from '../context/useAuth.js'
import { BLUE_GRADIENT } from '../theme.js'
import { formatFullDate, formatRelativeTime } from '../utils/formatTime.js'

function formatLikedSummary(likes) {
  if (!likes.length) return ''
  if (likes.length === 1) return `Liked by @${likes[0].username}`
  if (likes.length === 2) {
    return `Liked by @${likes[0].username} and @${likes[1].username}`
  }
  return `Liked by @${likes[0].username} and ${likes.length - 1} others`
}

function PostCard({ post, onPostUpdated }) {
  const { user } = useAuth()
  const likeInFlightRef = useRef(false)
  const commentInFlightRef = useRef(false)

  const [commentsOpen, setCommentsOpen] = useState(false)
  const [likesDialogOpen, setLikesDialogOpen] = useState(false)
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false)
  const [likePopping, setLikePopping] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [commentSending, setCommentSending] = useState(false)
  const [actionError, setActionError] = useState('')

  const likes = post.likes || []
  const comments = post.comments || []
  const isLiked = likes.some((entry) => entry.userId === user.id)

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

  return (
    <Card>
      <CardContent sx={{ p: '12px', '&:last-child': { pb: '12px' } }}>
        <Stack spacing={1.25}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                background: BLUE_GRADIENT,
                fontSize: '0.875rem',
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {post.username.charAt(0).toUpperCase()}
            </Avatar>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                variant="subtitle2"
                fontWeight={700}
                noWrap
                sx={{ fontSize: '14px', lineHeight: 1.25 }}
              >
                @{post.username}
              </Typography>
              <Tooltip title={formatFullDate(post.createdAt)} placement="right">
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'inline-block', fontSize: '12px' }}
                >
                  {formatRelativeTime(post.createdAt)}
                </Typography>
              </Tooltip>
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
                borderRadius: '10px',
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'grey.100',
                cursor: 'pointer',
              }}
            >
              <Box
                component="img"
                src={post.imageUrl}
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
                gap: 1,
                flexWrap: 'wrap',
              }}
            >
              <Button
                type="button"
                color={isLiked ? 'error' : 'inherit'}
                onClick={handleToggleLike}
                startIcon={
                  isLiked ? (
                    <FavoriteRoundedIcon
                      className={likePopping ? 'like-pop' : ''}
                      sx={{ fontSize: 18 }}
                    />
                  ) : (
                    <FavoriteBorderRoundedIcon sx={{ fontSize: 18 }} />
                  )
                }
                sx={{
                  minWidth: 44,
                  minHeight: 44,
                  px: 1.75,
                  borderRadius: 999,
                  fontSize: '13px',
                  bgcolor: isLiked ? 'rgba(244, 63, 94, 0.1)' : '#f1f5f9',
                  color: isLiked ? 'error.main' : 'text.secondary',
                }}
              >
                {post.likesCount}
              </Button>

              <Button
                type="button"
                color={commentsOpen ? 'primary' : 'inherit'}
                onClick={() => setCommentsOpen((prev) => !prev)}
                aria-expanded={commentsOpen}
                aria-label="Toggle comments"
                startIcon={
                  <ChatBubbleOutlineRoundedIcon sx={{ fontSize: 18 }} />
                }
                sx={{
                  minWidth: 44,
                  minHeight: 44,
                  px: 1.75,
                  borderRadius: 999,
                  fontSize: '13px',
                  bgcolor: commentsOpen ? 'rgba(37, 99, 235, 0.1)' : '#f1f5f9',
                  color: commentsOpen ? 'primary.main' : 'text.secondary',
                }}
              >
                {post.commentsCount}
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

          <Collapse in={commentsOpen} timeout="auto" unmountOnExit>
            <Stack spacing={1.25} sx={{ pt: 0.5 }}>
              <Divider />

              {comments.length === 0 ? (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ fontSize: '13px' }}
                >
                  No comments yet. Be the first to comment!
                </Typography>
              ) : (
                <Stack spacing={1}>
                  {comments.map((comment) => (
                    <Box
                      key={comment.id}
                      sx={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 1,
                      }}
                    >
                      <Avatar
                        sx={{
                          width: 28,
                          height: 28,
                          fontSize: '0.75rem',
                          background: BLUE_GRADIENT,
                          fontWeight: 700,
                          mt: 0.25,
                          flexShrink: 0,
                        }}
                      >
                        {comment.username.charAt(0).toUpperCase()}
                      </Avatar>
                      <Box
                        sx={{
                          flex: 1,
                          minWidth: 0,
                          bgcolor: '#f1f5f9',
                          borderRadius: '10px',
                          px: 1.25,
                          py: 0.875,
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'baseline',
                            justifyContent: 'space-between',
                            gap: 1,
                          }}
                        >
                          <Typography variant="caption" fontWeight={700} noWrap>
                            @{comment.username}
                          </Typography>
                          <Tooltip title={formatFullDate(comment.createdAt)}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ flexShrink: 0 }}
                            >
                              {formatRelativeTime(comment.createdAt)}
                            </Typography>
                          </Tooltip>
                        </Box>
                        <Typography
                          variant="body2"
                          sx={{
                            mt: 0.25,
                            fontSize: '13px',
                            whiteSpace: 'pre-line',
                            wordBreak: 'break-word',
                          }}
                        >
                          {comment.text}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}

              <Box
                component="form"
                onSubmit={handleCommentSubmit}
                noValidate
                sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
              >
                <TextField
                  size="small"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => {
                    setCommentText(e.target.value)
                    if (actionError) setActionError('')
                  }}
                  slotProps={{
                    htmlInput: { maxLength: 500, style: { fontSize: '14px' } },
                  }}
                  disabled={commentSending}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 999,
                      bgcolor: '#f1f5f9',
                      minHeight: 44,
                    },
                  }}
                  fullWidth
                />
                <IconButton
                  type="submit"
                  color="primary"
                  disabled={!commentText.trim() || commentSending}
                  aria-label="Send comment"
                  sx={{ width: 44, height: 44 }}
                >
                  <SendRoundedIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Box>
            </Stack>
          </Collapse>
        </Stack>
      </CardContent>

      <Dialog
        open={likesDialogOpen}
        onClose={() => setLikesDialogOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: 1,
            pr: 1,
          }}
        >
          Liked by ({likes.length})
          <IconButton
            onClick={() => setLikesDialogOpen(false)}
            aria-label="Close likes list"
            sx={{ width: 44, height: 44 }}
          >
            <CloseRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          <List dense>
            {likes.map((like) => (
              <ListItem key={like.userId}>
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      width: 34,
                      height: 34,
                      background: BLUE_GRADIENT,
                      fontSize: '0.875rem',
                      fontWeight: 700,
                    }}
                  >
                    {like.username.charAt(0).toUpperCase()}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={`@${like.username}`}
                  secondary={
                    like.createdAt ? formatRelativeTime(like.createdAt) : ''
                  }
                  slotProps={{ primary: { fontWeight: 600 } }}
                />
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>

      {post.imageUrl && (
        <Dialog
          open={imagePreviewOpen}
          onClose={() => setImagePreviewOpen(false)}
          maxWidth="md"
          fullWidth
        >
          <DialogTitle
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              py: 1,
              pr: 1,
            }}
          >
            @{post.username}
            <IconButton
              onClick={() => setImagePreviewOpen(false)}
              aria-label="Close image preview"
              sx={{ width: 44, height: 44 }}
            >
              <CloseRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </DialogTitle>
          <DialogContent sx={{ p: 1, textAlign: 'center', bgcolor: '#0f172a' }}>
            <Box
              component="img"
              src={post.imageUrl}
              alt={`Full view of post by @${post.username}`}
              sx={{
                maxWidth: '100%',
                maxHeight: '78vh',
                objectFit: 'contain',
                borderRadius: 1,
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </Card>
  )
}

export default PostCard
