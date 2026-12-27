import AddPhotoAlternateRoundedIcon from '@mui/icons-material/AddPhotoAlternateRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import SentimentSatisfiedAltRoundedIcon from '@mui/icons-material/SentimentSatisfiedAltRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Popover,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../api/client.js'
import { useAuth } from '../context/useAuth.js'
import { BLUE_GRADIENT } from '../theme.js'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

const QUICK_EMOJIS = [
  '😀',
  '😂',
  '😍',
  '🥳',
  '🔥',
  '👏',
  '🙌',
  '❤️',
  '👍',
  '✨',
  '🚀',
  '🎉',
  '😎',
  '🤔',
  '💯',
  '📸',
]

function CreatePostCard({ onPostCreated, inputRef, autoFocus = false }) {
  const { user } = useAuth()
  const fileInputRef = useRef(null)
  const localInputRef = useRef(null)
  const resolvedInputRef = inputRef || localInputRef

  const [text, setText] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [emojiAnchor, setEmojiAnchor] = useState(null)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  function handleFileChange(event) {
    setError('')
    const file = event.target.files?.[0]
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setError('Please select a JPEG, PNG, WebP, or GIF image.')
      event.target.value = ''
      return
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('Image size must be 5 MB or less.')
      event.target.value = ''
      return
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  function handleRemoveImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setImageFile(null)
    setPreviewUrl('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleInsertEmoji(emoji) {
    setText((prev) => `${prev}${emoji}`.slice(0, 1000))
    if (error) setError('')
    setEmojiAnchor(null)
    resolvedInputRef.current?.focus()
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const trimmedText = text.trim()
    if (!trimmedText && !imageFile) {
      setError('Please write something or attach an image before posting.')
      return
    }

    const formData = new FormData()
    if (trimmedText) formData.append('text', trimmedText)
    if (imageFile) formData.append('image', imageFile)

    setSubmitting(true)
    try {
      const data = await apiRequest('/posts', {
        method: 'POST',
        body: formData,
      })

      setText('')
      handleRemoveImage()
      onPostCreated?.(data.post)
    } catch (err) {
      setError(err.message || 'Could not create post. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const hasContent = Boolean(text.trim() || imageFile)

  return (
    <Card>
      <CardContent sx={{ p: '12px', '&:last-child': { pb: '12px' } }}>
        <Stack
          spacing={1.25}
          component="form"
          onSubmit={handleSubmit}
          noValidate
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={700}
              sx={{ fontSize: 15 }}
            >
              Create Post
            </Typography>
            {text.length > 0 && (
              <Typography variant="caption" color="text.secondary">
                {text.length}/1000
              </Typography>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                background: BLUE_GRADIENT,
                fontSize: '0.875rem',
                fontWeight: 700,
                mt: 0.25,
                flexShrink: 0,
              }}
            >
              {user.username.charAt(0).toUpperCase()}
            </Avatar>

            <TextField
              inputRef={resolvedInputRef}
              autoFocus={autoFocus}
              placeholder="What's on your mind?"
              multiline
              minRows={2}
              maxRows={6}
              size="small"
              value={text}
              onChange={(e) => {
                setText(e.target.value)
                if (error) setError('')
              }}
              slotProps={{
                htmlInput: {
                  maxLength: 1000,
                  style: { fontSize: '14px' },
                },
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#f1f5f9',
                  borderRadius: '12px',
                  fontSize: '14px',
                },
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'transparent',
                },
                '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline':
                  {
                    borderColor: '#cbd5e1',
                  },
                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline':
                  {
                    borderColor: 'primary.main',
                  },
              }}
              fullWidth
            />
          </Box>

          {previewUrl && (
            <Box
              sx={{
                position: 'relative',
                borderRadius: '10px',
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'grey.100',
              }}
            >
              <Box
                component="img"
                src={previewUrl}
                alt="Selected upload preview"
                sx={{
                  display: 'block',
                  width: '100%',
                  maxHeight: 260,
                  objectFit: 'cover',
                }}
              />
              <IconButton
                onClick={handleRemoveImage}
                aria-label="Remove selected image"
                sx={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  width: 44,
                  height: 44,
                  bgcolor: 'rgba(15, 23, 42, 0.72)',
                  color: '#fff',
                  '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.9)' },
                }}
              >
                <CloseRoundedIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Box>
          )}

          {error && <Alert severity="error">{error}</Alert>}

          <Divider />

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                hidden
                onChange={handleFileChange}
              />
              <Tooltip title="Add photo">
                <IconButton
                  type="button"
                  color="primary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={submitting}
                  aria-label="Add photo"
                  sx={{ width: 44, height: 44 }}
                >
                  <AddPhotoAlternateRoundedIcon sx={{ fontSize: 22 }} />
                </IconButton>
              </Tooltip>

              <Tooltip title="Add emoji">
                <IconButton
                  type="button"
                  color="primary"
                  onClick={(e) => setEmojiAnchor(e.currentTarget)}
                  disabled={submitting}
                  aria-label="Add emoji"
                  sx={{ width: 44, height: 44 }}
                >
                  <SentimentSatisfiedAltRoundedIcon sx={{ fontSize: 22 }} />
                </IconButton>
              </Tooltip>
            </Box>

            <Button
              type="submit"
              variant="contained"
              disabled={!hasContent || submitting}
              sx={{
                borderRadius: 999,
                px: 3,
                minHeight: 44,
                boxShadow: 'none',
                background: BLUE_GRADIENT,
                '&.Mui-disabled': {
                  background: '#e2e8f0',
                  color: '#64748b',
                },
              }}
            >
              {submitting ? 'Posting...' : 'Post'}
            </Button>
          </Box>
        </Stack>
      </CardContent>

      <Popover
        open={Boolean(emojiAnchor)}
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box
          sx={{
            p: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 0.5,
          }}
        >
          {QUICK_EMOJIS.map((emoji) => (
            <IconButton
              key={emoji}
              onClick={() => handleInsertEmoji(emoji)}
              sx={{ fontSize: '1.15rem', width: 44, height: 44 }}
            >
              {emoji}
            </IconButton>
          ))}
        </Box>
      </Popover>
    </Card>
  )
}

export default CreatePostCard
