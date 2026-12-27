import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  List,
  ListItem,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { ACCENT_COLORS, APP_COLUMN_WIDTH, SHAPE_RADII } from '../../theme.js'
import { getAvatarColor } from '../../utils/avatarColor.js'
import { formatFullDate, formatRelativeTime } from '../../utils/formatTime.js'
import {
  getAvatarImageUrl,
  getLightboxImageUrl,
} from '../../utils/optimizeImageUrl.js'

const REPORT_REASONS = ['Spam', 'Abuse', 'Inappropriate', 'Other']

const DIALOG_PAPER_SX = {
  width: 'calc(100% - 24px)',
  maxWidth: APP_COLUMN_WIDTH - 24,
  mx: 'auto',
  borderRadius: `${SHAPE_RADII.card}px`,
  bgcolor: ACCENT_COLORS.card,
}

export function PostDetailsDialog({
  open,
  onClose,
  post,
  displayName,
  avatarSrc,
  profilePath,
  boostAlreadyActive,
  boostStatusText,
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={false}
      slotProps={{ paper: { sx: DIALOG_PAPER_SX } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 1,
          pr: 1,
          fontWeight: 700,
        }}
      >
        Post details
        <IconButton
          onClick={onClose}
          aria-label="Close post details"
          sx={{ width: 44, height: 44 }}
        >
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: '12px' }}>
        <Stack spacing={1.5}>
          <Box
            component={RouterLink}
            to={profilePath}
            onClick={onClose}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              textDecoration: 'none',
              color: 'inherit',
              minHeight: 44,
            }}
          >
            <Avatar
              src={getAvatarImageUrl(avatarSrc) || undefined}
              alt={displayName}
              slotProps={{ img: { loading: 'lazy' } }}
              sx={{
                width: 40,
                height: 40,
                bgcolor: getAvatarColor(post.username),
                fontWeight: 700,
              }}
            >
              {post.username.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2" fontWeight={700} noWrap>
                {displayName}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                @{post.username}
              </Typography>
            </Box>
          </Box>

          <Divider />

          <Stack spacing={1}>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                Published
              </Typography>
              <Typography variant="body2" fontWeight={600} textAlign="right">
                {formatFullDate(post.createdAt)}
              </Typography>
            </Box>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                Likes
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {post.likesCount}
              </Typography>
            </Box>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                Comments
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {post.commentsCount}
              </Typography>
            </Box>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                Shares
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {post.sharesCount ?? 0}
              </Typography>
            </Box>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
            >
              <Typography variant="body2" color="text.secondary">
                Boost status
              </Typography>
              <Typography
                variant="body2"
                fontWeight={600}
                color={
                  boostAlreadyActive ? ACCENT_COLORS.boostText : 'text.primary'
                }
                textAlign="right"
              >
                {boostStatusText}
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  )
}

export function ReportPostDialog({
  open,
  onClose,
  username,
  reason,
  onReasonChange,
  onSubmit,
  submitting,
  error,
}) {
  return (
    <Dialog
      open={open}
      onClose={submitting ? undefined : onClose}
      fullWidth
      maxWidth={false}
      slotProps={{ paper: { sx: DIALOG_PAPER_SX } }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: 1,
          pr: 1,
          fontWeight: 700,
        }}
      >
        Report post
        <IconButton
          onClick={onClose}
          disabled={submitting}
          aria-label="Close report dialog"
          sx={{ width: 44, height: 44 }}
        >
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>
      <Box component="form" onSubmit={onSubmit}>
        <DialogContent dividers sx={{ p: '12px' }}>
          <Stack spacing={1.25}>
            <Typography variant="body2" color="text.secondary">
              Why are you reporting @{username}&apos;s post?
            </Typography>
            {error && <Alert severity="error">{error}</Alert>}
            <RadioGroup
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
            >
              {REPORT_REASONS.map((item) => (
                <FormControlLabel
                  key={item}
                  value={item}
                  control={<Radio />}
                  label={item}
                  sx={{ minHeight: 44 }}
                />
              ))}
            </RadioGroup>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: '12px', gap: 1 }}>
          <Button
            type="button"
            color="inherit"
            onClick={onClose}
            disabled={submitting}
            sx={{ minHeight: 44, px: 2 }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            color="error"
            variant="contained"
            disabled={submitting}
            sx={{ minHeight: 44, px: 2.5, boxShadow: 'none' }}
          >
            {submitting ? 'Submitting...' : 'Submit report'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export function ConfirmDeleteDialog({ open, onClose, onConfirm, deleting }) {
  return (
    <Dialog
      open={open}
      onClose={deleting ? undefined : onClose}
      fullWidth
      maxWidth={false}
      slotProps={{ paper: { sx: DIALOG_PAPER_SX } }}
    >
      <DialogTitle sx={{ fontWeight: 700 }}>Delete post?</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ fontSize: '14px' }}>
          This action cannot be undone. Your post will be permanently removed.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: '12px', gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={deleting}
          color="inherit"
          sx={{ minHeight: 44, px: 2 }}
        >
          Cancel
        </Button>
        <Button
          onClick={onConfirm}
          disabled={deleting}
          color="error"
          variant="contained"
          sx={{ minHeight: 44, px: 2.5, boxShadow: 'none' }}
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export function LikesListDialog({ open, onClose, likes }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={false}
      slotProps={{ paper: { sx: DIALOG_PAPER_SX } }}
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
          onClick={onClose}
          aria-label="Close likes list"
          sx={{ width: 44, height: 44 }}
        >
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers sx={{ p: 0 }}>
        <List dense disablePadding>
          {likes.map((like) => (
            <ListItem key={like.userId} disablePadding>
              <ListItemButton
                component={RouterLink}
                to={`/user/${encodeURIComponent(like.userId)}`}
                onClick={onClose}
                sx={{ minHeight: 48 }}
              >
                <ListItemAvatar>
                  <Avatar
                    sx={{
                      width: 34,
                      height: 34,
                      bgcolor: getAvatarColor(like.username),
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
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </DialogContent>
    </Dialog>
  )
}

export function ImageLightboxDialog({ open, onClose, imageUrl, username }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={false}
      slotProps={{ paper: { sx: DIALOG_PAPER_SX } }}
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
        @{username}
        <IconButton
          onClick={onClose}
          aria-label="Close image preview"
          sx={{ width: 44, height: 44 }}
        >
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>
      <DialogContent
        sx={{ p: 1, textAlign: 'center', bgcolor: ACCENT_COLORS.textPrimary }}
      >
        <Box
          component="img"
          src={getLightboxImageUrl(imageUrl)}
          alt={`Full view of post by @${username}`}
          loading="lazy"
          sx={{
            maxWidth: '100%',
            maxHeight: '78vh',
            objectFit: 'contain',
            borderRadius: 1,
          }}
        />
      </DialogContent>
    </Dialog>
  )
}
