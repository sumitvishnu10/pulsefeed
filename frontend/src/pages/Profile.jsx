import AddRoundedIcon from '@mui/icons-material/AddRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { apiRequest } from '../api/client.js'
import AppShell from '../components/AppShell.jsx'
import FeedSkeleton from '../components/FeedSkeleton.jsx'
import PostCard from '../components/PostCard.jsx'
import { useAuth } from '../context/useAuth.js'
import { BLUE_GRADIENT } from '../theme.js'

const PAGE_LIMIT = 10

function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [myPosts, setMyPosts] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    hasMore: false,
  })
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const loadMyPosts = useCallback(
    async (page = 1, append = false) => {
      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }
      setError('')

      try {
        const params = new URLSearchParams({
          userId: user.id,
          page: String(page),
          limit: String(PAGE_LIMIT),
        })
        const data = await apiRequest(`/posts?${params.toString()}`)
        const authorPosts = data.posts.filter((post) => post.userId === user.id)

        setMyPosts((prev) => {
          if (!append) return authorPosts
          const existingIds = new Set(prev.map((item) => item.id))
          const incoming = authorPosts.filter(
            (item) => !existingIds.has(item.id)
          )
          return [...prev, ...incoming]
        })
        setPagination(data.pagination)
      } catch (err) {
        setError(err.message || 'Could not load your posts.')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [user.id]
  )

  useEffect(() => {
    let active = true

    async function fetchInitial() {
      try {
        const params = new URLSearchParams({
          userId: user.id,
          page: '1',
          limit: String(PAGE_LIMIT),
        })
        const data = await apiRequest(`/posts?${params.toString()}`)
        if (!active) return
        setMyPosts(data.posts.filter((post) => post.userId === user.id))
        setPagination(data.pagination)
        setError('')
      } catch (err) {
        if (!active) return
        setError(err.message || 'Could not load your posts.')
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchInitial()
    return () => {
      active = false
    }
  }, [user.id])

  function handlePostUpdated(updatedPost) {
    setMyPosts((prev) =>
      prev.map((post) => (post.id === updatedPost.id ? updatedPost : post))
    )
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const totalCount = pagination.total

  return (
    <AppShell>
      <Stack spacing={1.5}>
        <Card sx={{ overflow: 'hidden' }}>
          <Box sx={{ height: 72, background: BLUE_GRADIENT }} />
          <CardContent
            sx={{
              pt: 0,
              px: '12px',
              pb: '12px',
              '&:last-child': { pb: '12px' },
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: 1,
                mt: '-32px',
              }}
            >
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  background: BLUE_GRADIENT,
                  border: '3px solid #ffffff',
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.14)',
                }}
              >
                {user.username.charAt(0).toUpperCase()}
              </Avatar>

              <Chip
                label={
                  loading
                    ? '... posts'
                    : `${totalCount} ${totalCount === 1 ? 'post' : 'posts'}`
                }
                color="primary"
                variant="outlined"
                size="small"
                sx={{ fontWeight: 700 }}
              />
            </Box>

            <Box sx={{ mt: 1.25 }}>
              <Typography variant="subtitle1" fontWeight={800} noWrap>
                @{user.username}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                noWrap
                sx={{ fontSize: '13px' }}
              >
                {user.email}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} flexWrap="wrap">
              <Button
                component={RouterLink}
                to="/create"
                variant="contained"
                startIcon={<AddRoundedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  background: BLUE_GRADIENT,
                  boxShadow: 'none',
                  px: 2,
                  minHeight: 44,
                  fontSize: '13px',
                }}
              >
                New Post
              </Button>
              <Button
                type="button"
                variant="outlined"
                color="inherit"
                startIcon={<LogoutRoundedIcon sx={{ fontSize: 18 }} />}
                onClick={handleLogout}
                sx={{ px: 2, minHeight: 44, fontSize: '13px' }}
              >
                Log out
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Typography
          variant="subtitle2"
          fontWeight={700}
          sx={{ px: 0.5, fontSize: '14px' }}
        >
          My Posts ({loading ? '...' : totalCount})
        </Typography>

        {error && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => loadMyPosts(1, false)}
                sx={{ minHeight: 44 }}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {loading ? (
          <FeedSkeleton count={2} />
        ) : myPosts.length === 0 && !error ? (
          <Card>
            <CardContent
              sx={{
                textAlign: 'center',
                p: '12px',
                py: 4,
                '&:last-child': { pb: 4 },
              }}
            >
              <Typography variant="subtitle1" fontWeight={700}>
                No posts yet
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.75, mb: 2, fontSize: '14px' }}
              >
                Share your first photo or update with PulseFeed.
              </Typography>
              <Button
                component={RouterLink}
                to="/create"
                variant="contained"
                startIcon={<AddRoundedIcon sx={{ fontSize: 18 }} />}
                sx={{
                  background: BLUE_GRADIENT,
                  boxShadow: 'none',
                  px: 2.5,
                  minHeight: 44,
                }}
              >
                Create Post
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Stack spacing={1.5}>
            {myPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onPostUpdated={handlePostUpdated}
              />
            ))}

            {pagination.hasMore && (
              <Box sx={{ display: 'flex', justifyContent: 'center', pt: 0.5 }}>
                <Button
                  variant="outlined"
                  onClick={() => loadMyPosts(pagination.page + 1, true)}
                  disabled={loadingMore}
                  startIcon={
                    loadingMore ? <CircularProgress size={16} /> : null
                  }
                  sx={{ px: 3, minHeight: 44, bgcolor: '#ffffff' }}
                >
                  {loadingMore ? 'Loading more...' : 'Load more posts'}
                </Button>
              </Box>
            )}
          </Stack>
        )}
      </Stack>
    </AppShell>
  )
}

export default Profile
