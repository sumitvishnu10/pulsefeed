import AddPhotoAlternateRoundedIcon from '@mui/icons-material/AddPhotoAlternateRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../api/client.js'
import {
  ACCENT_COLORS,
  APP_COLUMN_WIDTH,
  PROFILE_HEADER_GRADIENT,
  SHAPE_RADII,
} from '../theme.js'
import { getAvatarColor } from '../utils/avatarColor.js'
import {
  getAvatarImageUrl,
  getBannerImageUrl,
} from '../utils/optimizeImageUrl.js'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

function EditProfileDialog({ open, onClose, user, onSaved }) {
  const avatarInputRef = useRef(null)
  const bannerInputRef = useRef(null)

  const [displayName, setDisplayName] = useState(() => user?.displayName || '')
  const [bio, setBio] = useState(() => user?.bio || '')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(
    () => user?.avatarUrl || ''
  )
  const [bannerFile, setBannerFile] = useState(null)
  const [bannerPreview, setBannerPreview] = useState(
    () => user?.bannerUrl || ''
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith('blob:')) {
        URL.revokeObjectURL(avatarPreview)
      }
      if (bannerPreview && bannerPreview.startsWith('blob:')) {
        URL.revokeObjectURL(bannerPreview)
      }
    }
  }, [avatarPreview, bannerPreview])

  function validateAndPreview(
    file,
    setFile,
    prevPreview,
    setPreview,
    inputRef
  ) {
    setError('')
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError(
        'Unsupported image format. Please choose JPEG, PNG, WebP, or GIF.'
      )
      if (inputRef.current) inputRef.current.value = ''
      return
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Image size must be 5 MB or less.')
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    if (prevPreview && prevPreview.startsWith('blob:')) {
      URL.revokeObjectURL(prevPreview)
    }
    setFile(file)
    setPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const trimmedName = displayName.trim()
    const trimmedBio = bio.trim()

    if (trimmedName.length > 50) {
      setError('Display name cannot exceed 50 characters.')
      return
    }
    if (trimmedBio.length > 200) {
      setError('Bio cannot exceed 200 characters.')
      return
    }

    const formData = new FormData()
    formData.append('displayName', trimmedName)
    formData.append('bio', trimmedBio)
    if (avatarFile) formData.append('avatar', avatarFile)
    if (bannerFile) formData.append('banner', bannerFile)

    setSaving(true)
    try {
      const data = await apiRequest('/users/me', {
        method: 'PATCH',
        body: formData,
      })
      onSaved?.(data.user)
      onClose?.()
    } catch (err) {
      setError(err.message || 'Could not save profile changes.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      fullWidth
      maxWidth={false}
      slotProps={{
        paper: {
          sx: {
            width: 'calc(100% - 24px)',
            maxWidth: APP_COLUMN_WIDTH - 24,
            mx: 'auto',
            borderRadius: `${SHAPE_RADII.card}px`,
            bgcolor: ACCENT_COLORS.card,
          },
        },
      }}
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
        Edit Profile
        <IconButton
          onClick={onClose}
          disabled={saving}
          aria-label="Close edit profile"
          sx={{ width: 44, height: 44 }}
        >
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogContent dividers sx={{ p: '12px' }}>
          <Stack spacing={2}>
            <Box>
              <Box
                sx={{
                  position: 'relative',
                  height: 84,
                  borderRadius: `${SHAPE_RADII.image}px`,
                  overflow: 'hidden',
                  background: bannerPreview
                    ? undefined
                    : PROFILE_HEADER_GRADIENT,
                }}
              >
                {bannerPreview && (
                  <Box
                    component="img"
                    src={getBannerImageUrl(bannerPreview)}
                    alt="Banner preview"
                    loading="lazy"
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                )}

                <input
                  ref={bannerInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  hidden
                  onChange={(e) =>
                    validateAndPreview(
                      e.target.files?.[0],
                      setBannerFile,
                      bannerPreview,
                      setBannerPreview,
                      bannerInputRef
                    )
                  }
                />

                <Button
                  type="button"
                  size="small"
                  onClick={() => bannerInputRef.current?.click()}
                  disabled={saving}
                  startIcon={
                    <AddPhotoAlternateRoundedIcon sx={{ fontSize: 18 }} />
                  }
                  sx={{
                    position: 'absolute',
                    right: 8,
                    bottom: 8,
                    minHeight: 44,
                    px: 1.5,
                    bgcolor: ACCENT_COLORS.overlayDark,
                    color: ACCENT_COLORS.white,
                    fontSize: '12px',
                    '&:hover': { bgcolor: ACCENT_COLORS.overlayDarkHover },
                  }}
                >
                  Banner
                </Button>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  mt: '-28px',
                  px: 1,
                }}
              >
                <Avatar
                  src={getAvatarImageUrl(avatarPreview) || undefined}
                  alt={user?.username}
                  slotProps={{ img: { loading: 'lazy' } }}
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: getAvatarColor(user?.username),
                    color: ACCENT_COLORS.white,
                    border: `3px solid ${ACCENT_COLORS.white}`,
                    fontSize: '1.4rem',
                    fontWeight: 800,
                  }}
                >
                  {user?.username?.charAt(0).toUpperCase()}
                </Avatar>

                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  hidden
                  onChange={(e) =>
                    validateAndPreview(
                      e.target.files?.[0],
                      setAvatarFile,
                      avatarPreview,
                      setAvatarPreview,
                      avatarInputRef
                    )
                  }
                />

                <Button
                  type="button"
                  variant="outlined"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={saving}
                  startIcon={
                    <AddPhotoAlternateRoundedIcon sx={{ fontSize: 18 }} />
                  }
                  sx={{
                    mt: 3,
                    minHeight: 44,
                    px: 2,
                    fontSize: '13px',
                  }}
                >
                  Change Avatar
                </Button>
              </Box>

              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mt: 0.75 }}
              >
                JPEG, PNG, WebP, or GIF up to 5 MB
              </Typography>
            </Box>

            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Display name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              slotProps={{ htmlInput: { maxLength: 50 } }}
              helperText={`${displayName.length}/50`}
              disabled={saving}
              fullWidth
            />

            <TextField
              label="Bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              multiline
              minRows={2}
              maxRows={4}
              slotProps={{ htmlInput: { maxLength: 200 } }}
              helperText={`${bio.length}/200`}
              disabled={saving}
              fullWidth
            />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: '12px', gap: 1 }}>
          <Button
            type="button"
            color="inherit"
            onClick={onClose}
            disabled={saving}
            sx={{ minHeight: 44, px: 2 }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving}
            sx={{
              minHeight: 44,
              px: 3,
              boxShadow: 'none',
            }}
          >
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

export default EditProfileDialog
