import AddPhotoAlternateRoundedIcon from '@mui/icons-material/AddPhotoAlternateRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../api/client.js'
import { useAuth } from '../context/useAuth.js'

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
])

function CreatePostCard({ onPostCreated, inputRef }) {
  const { user } = useAuth()
  const fileInputRef = useRef(null)

  const [text, setText] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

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

  const canSubmit = Boolean(text.trim() || imageFile) && !submitting

  return (
    <Card>
      <CardContent
        sx={{
          p: { xs: 1.75, sm: 2.25 },
          '&:last-child': { pb: { xs: 1.75, sm: 2.25 } },
        }}
      >
        <Stack
          spacing={1.5}
          component="form"
          onSubmit={handleSubmit}
          noValidate
        >
          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}>
            <Avatar
              sx={{
                width: { xs: 36, sm: 40 },
                height: { xs: 36, sm: 40 },
                bgcolor: 'primary.main',
                fontWeight: 700,
                fontSize: { xs: '0.9rem', sm: '1rem' },
                mt: 0.25,
                flexShrink: 0,
              }}
            >
              {user.username.charAt(0).toUpperCase()}
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                variant="subtitle2"
                fontWeight={700}
                sx={{ mb: 0.75 }}
              >
                @{user.username}
              </Typography>
              <TextField
                inputRef={inputRef}
                placeholder="Share a thought, update, or photo..."
                multiline
                minRows={2}
                maxRows={6}
                size="small"
                value={text}
                onChange={(e) => {
                  setText(e.target.value)
                  if (error) setError('')
                }}
                slotProps={{ htmlInput: { maxLength: 1000 } }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: 'background.default',
                  },
                }}
                fullWidth
              />
            </Box>
          </Box>

          {previewUrl && (
            <Box
              sx={{
                position: 'relative',
                borderRadius: 2.5,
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
                  maxHeight: { xs: 240, sm: 280 },
                  objectFit: 'cover',
                }}
              />
              <IconButton
                size="small"
                onClick={handleRemoveImage}
                aria-label="Remove selected image"
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  bgcolor: 'rgba(15, 23, 42, 0.72)',
                  color: '#fff',
                  '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.9)' },
                }}
              >
                <CloseRoundedIcon fontSize="small" />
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
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                hidden
                onChange={handleFileChange}
              />
              <Button
                type="button"
                variant="outlined"
                size="small"
                startIcon={<AddPhotoAlternateRoundedIcon />}
                onClick={() => fileInputRef.current?.click()}
                disabled={submitting}
              >
                {imageFile ? 'Change photo' : 'Photo'}
              </Button>
              {text.length > 0 && (
                <Typography variant="caption" color="text.secondary">
                  {text.length}/1000
                </Typography>
              )}
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="small"
              endIcon={<SendRoundedIcon />}
              disabled={!canSubmit}
              sx={{ px: 2, py: 0.75 }}
            >
              {submitting ? 'Posting...' : 'Post'}
            </Button>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default CreatePostCard
