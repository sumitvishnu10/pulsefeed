import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  IconButton,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useRef, useState } from 'react'
import { apiRequest } from '../api/client.js'
import BottomNav from '../components/BottomNav.jsx'
import CreatePostCard from '../components/CreatePostCard.jsx'
import PostCard from '../components/PostCard.jsx'
import TopBar from '../components/TopBar.jsx'
import { useAuth } from '../context/useAuth.js'

const PAGE_LIMIT = 10

function FeedSkeleton() {
  return (
    <Stack spacing={2}>
      {[0, 1, 2].map((item) => (
        <Card key={item}>
          <CardContent sx={{ p: { xs: 1.75, sm: 2.25 } }}>
            <Stack spacing={1.5}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Skeleton variant="circular" width={40} height={40} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width={120} height={22} />
                  <Skeleton variant="text" width={70} height={16} />
                </Box>
              </Box>
              <Skeleton variant="text" width="95%" />
              <Skeleton variant="text" width="75%" />
              <Skeleton
                variant="rectangular"
                height={180}
                sx={{ borderRadius: 2.5 }}
              />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  )
}

function Home() {
  const { user, logout } = useAuth()
  const composerRef = useRef(null)

  const [navTab, setNavTab] = useState(0)
  const [posts, setPosts] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    hasMore: false,
  })
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const fetchFeed = useCallback(async (page = 1, append = false) => {
    if (append) {
      setLoadingMore(true)
    } else {
      setLoading(true)
    }
    setError('')

    try {
      const data = await apiRequest(`/posts?page=${page}&limit=${PAGE_LIMIT}`)
      setPosts((prev) => {
        if (!append) return data.posts
        const existingIds = new Set(prev.map((item) => item.id))
        const incoming = data.posts.filter((item) => !existingIds.has(item.id))
        return [...prev, ...incoming]
      })
      setPagination(data.pagination)
    } catch (err) {
      setError(err.message || 'Failed to load feed. Please try again.')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    async function loadInitialFeed() {
      try {
        const data = await apiRequest(`/posts?page=1&limit=${PAGE_LIMIT}`)
        if (!active) return
        setPosts(data.posts)
        setPagination(data.pagination)
        setError('')
      } catch (err) {
        if (!active) return
        setError(err.message || 'Failed to load feed. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadInitialFeed()

    return () => {
      active = false
    }
  }, [])

  function handlePostCreated(newPost) {
    setPosts((prev) => [newPost, ...prev])
    setPagination((prev) => ({ ...prev, total: (prev.total || 0) + 1 }))
  }

  function handlePostUpdated(updatedPost) {
    setPosts((prev) =>
      prev.map((post) => (post.id === updatedPost.id ? updatedPost : post))
    )
  }

  function handleBottomNavChange(newValue) {
    setNavTab(newValue)
    if (newValue === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (newValue === 1) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setTimeout(() => composerRef.current?.focus(), 150)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', pb: 11 }}>
      <TopBar />

      <Container
        maxWidth="sm"
        sx={{ py: { xs: 2, sm: 2.5 }, px: { xs: 1.5, sm: 2 } }}
      >
        {navTab === 2 ? (
          <Card>
            <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
              <Stack spacing={2.5}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    flexWrap: 'wrap',
                  }}
                >
                  <Avatar
                    sx={{
                      width: 52,
                      height: 52,
                      bgcolor: 'primary.main',
                      fontWeight: 700,
                      fontSize: '1.25rem',
                    }}
                  >
                    {user.username.charAt(0).toUpperCase()}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="subtitle1" fontWeight={700} noWrap>
                      @{user.username}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {user.email}
                    </Typography>
                  </Box>
                  <Chip
                    label="Active"
                    color="success"
                    variant="outlined"
                    size="small"
                  />
                </Box>

                <Stack direction="row" spacing={1.5} flexWrap="wrap">
                  <Button variant="contained" onClick={() => setNavTab(0)}>
                    Back to Feed
                  </Button>
                  <Button variant="outlined" color="inherit" onClick={logout}>
                    Log out
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ) : (
          <Stack spacing={2}>
            <CreatePostCard
              onPostCreated={handlePostCreated}
              inputRef={composerRef}
            />

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                px: 0.5,
                pt: 0.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Public Feed
                </Typography>
                {pagination.total > 0 && (
                  <Chip
                    label={pagination.total}
                    size="small"
                    variant="outlined"
                    sx={{ height: 22, fontSize: '0.75rem', fontWeight: 600 }}
                  />
                )}
              </Box>
              <Tooltip title="Refresh feed">
                <IconButton
                  size="small"
                  onClick={() => fetchFeed(1, false)}
                  disabled={loading}
                  aria-label="Refresh feed"
                >
                  <RefreshRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>

            {error && (
              <Alert
                severity="error"
                action={
                  <Button
                    color="inherit"
                    size="small"
                    onClick={() => fetchFeed(1, false)}
                  >
                    Retry
                  </Button>
                }
              >
                {error}
              </Alert>
            )}

            {loading ? (
              <FeedSkeleton />
            ) : posts.length === 0 && !error ? (
              <Card>
                <CardContent sx={{ textAlign: 'center', py: 5 }}>
                  <Typography variant="h6" fontWeight={700}>
                    No posts yet
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.75 }}
                  >
                    Be the first to share a post with the community.
                  </Typography>
                </CardContent>
              </Card>
            ) : (
              <Stack spacing={2}>
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onPostUpdated={handlePostUpdated}
                  />
                ))}

                {pagination.hasMore ? (
                  <Box
                    sx={{ display: 'flex', justifyContent: 'center', pt: 0.5 }}
                  >
                    <Button
                      variant="outlined"
                      onClick={() => fetchFeed(pagination.page + 1, true)}
                      disabled={loadingMore}
                      startIcon={
                        loadingMore ? <CircularProgress size={16} /> : null
                      }
                      sx={{ borderRadius: 999, px: 3 }}
                    >
                      {loadingMore ? 'Loading more...' : 'Load more posts'}
                    </Button>
                  </Box>
                ) : (
                  posts.length > 0 && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      textAlign="center"
                      sx={{ py: 1 }}
                    >
                      You&apos;re all caught up
                    </Typography>
                  )
                )}
              </Stack>
            )}
          </Stack>
        )}
      </Container>

      <BottomNav value={navTab} onChange={handleBottomNavChange} />
    </Box>
  )
}

export default Home
