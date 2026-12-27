import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { Alert, Box, Button, Stack } from '@mui/material'
import { useCallback, useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api/client.js'
import AppShell from '../components/AppShell.jsx'
import FeedSkeleton from '../components/FeedSkeleton.jsx'
import PostCard from '../components/PostCard.jsx'
import { ACCENT_COLORS, SOFT_SHADOWS } from '../theme.js'

function PostDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadPost = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiRequest(`/posts/${encodeURIComponent(id)}`)
      setPost(data.post)
    } catch (err) {
      setError(err.message || 'Could not load post.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    let active = true

    async function init() {
      setLoading(true)
      setError('')
      try {
        const data = await apiRequest(`/posts/${encodeURIComponent(id)}`)
        if (!active) return
        setPost(data.post)
      } catch (err) {
        if (!active) return
        setError(err.message || 'Could not load post.')
      } finally {
        if (active) setLoading(false)
      }
    }

    init()
    return () => {
      active = false
    }
  }, [id])

  return (
    <AppShell>
      <Stack spacing={1.5}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Button
            component={RouterLink}
            to="/"
            startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 18 }} />}
            sx={{
              bgcolor: ACCENT_COLORS.card,
              boxShadow: SOFT_SHADOWS.card,
              px: 2,
              minHeight: 44,
            }}
          >
            Back to Feed
          </Button>
        </Box>

        {loading ? (
          <FeedSkeleton count={1} />
        ) : error ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={loadPost}
                sx={{ minHeight: 44 }}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        ) : (
          post && (
            <PostCard
              post={post}
              onPostUpdated={setPost}
              onPostDeleted={() => navigate('/', { replace: true })}
            />
          )
        )}
      </Stack>
    </AppShell>
  )
}

export default PostDetail
