import SendRoundedIcon from '@mui/icons-material/SendRounded'
import {
  Avatar,
  Box,
  Collapse,
  Divider,
  IconButton,
  Link,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { ACCENT_COLORS, SHAPE_RADII } from '../../theme.js'
import { getAvatarColor } from '../../utils/avatarColor.js'
import { formatFullDate, formatRelativeTime } from '../../utils/formatTime.js'

function PostCommentsSection({
  open,
  comments,
  commentText,
  onCommentTextChange,
  onCommentSubmit,
  commentSending,
}) {
  return (
    <Collapse in={open} timeout="auto" unmountOnExit>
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
                  component={RouterLink}
                  to={`/user/${encodeURIComponent(comment.userId)}`}
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: '0.75rem',
                    bgcolor: getAvatarColor(comment.username),
                    fontWeight: 700,
                    mt: 0.25,
                    flexShrink: 0,
                    textDecoration: 'none',
                  }}
                >
                  {comment.username.charAt(0).toUpperCase()}
                </Avatar>
                <Box
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    bgcolor: ACCENT_COLORS.surfaceMuted,
                    borderRadius: `${SHAPE_RADII.input}px`,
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
                    <Link
                      component={RouterLink}
                      to={`/user/${encodeURIComponent(comment.userId)}`}
                      underline="hover"
                      color="text.primary"
                      sx={{
                        fontWeight: 700,
                        fontSize: '12px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      @{comment.username}
                    </Link>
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
          onSubmit={onCommentSubmit}
          noValidate
          sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
        >
          <TextField
            size="small"
            placeholder="Write a comment..."
            value={commentText}
            onChange={(e) => onCommentTextChange(e.target.value)}
            slotProps={{
              htmlInput: { maxLength: 500, style: { fontSize: '14px' } },
            }}
            disabled={commentSending}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 999,
                bgcolor: ACCENT_COLORS.surfaceMuted,
                minHeight: 44,
              },
            }}
            fullWidth
          />
          <IconButton
            type="submit"
            disabled={!commentText.trim() || commentSending}
            aria-label="Send comment"
            sx={{ width: 44, height: 44, color: ACCENT_COLORS.comment }}
          >
            <SendRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>
      </Stack>
    </Collapse>
  )
}

export default PostCommentsSection
