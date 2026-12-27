import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  InputBase,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api/client.js'
import AppShell from '../components/AppShell.jsx'
import CreatePostCard from '../components/CreatePostCard.jsx'
import FeedSkeleton from '../components/FeedSkeleton.jsx'
import PostCard from '../components/PostCard.jsx'
import { useAuth } from '../context/useAuth.js'
import { BLUE_GRADIENT } from '../theme.js'

const PAGE_LIMIT = 10

function Home() {
  const { user } = useAuth()

  const [filterMode, setFilterMode] = useState('all')
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [posts, setPosts] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    hasMore: false,
  })
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')

  const fetchFeed = useCallback(
    async (page = 1, append = false, mode = filterMode) => {
      if (append) {
        setLoadingMore(true)
      } else {
        setLoading(true)
      }
      setError('')

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(PAGE_LIMIT),
        })
        if (mode === 'mine') {
          params.set('userId', user.id)
        }

        const data = await apiRequest(`/posts?${params.toString()}`)
        const list =
          mode === 'mine'
            ? data.posts.filter((item) => item.userId === user.id)
            : data.posts

        setPosts((prev) => {
          if (!append) return list
          const existingIds = new Set(prev.map((item) => item.id))
          const incoming = list.filter((item) => !existingIds.has(item.id))
          return [...prev, ...incoming]
        })
        setPagination(data.pagination)
      } catch (err) {
        setError(err.message || 'Failed to load feed. Please try again.')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [filterMode, user.id]
  )

  useEffect(() => {
    let active = true

    async function loadFeedForMode() {
      try {
        const params = new URLSearchParams({
          page: '1',
          limit: String(PAGE_LIMIT),
        })
        if (filterMode === 'mine') {
          params.set('userId', user.id)
        }

        const data = await apiRequest(`/posts?${params.toString()}`)
        if (!active) return
        const list =
          filterMode === 'mine'
            ? data.posts.filter((item) => item.userId === user.id)
            : data.posts
        setPosts(list)
        setPagination(data.pagination)
        setError('')
      } catch (err) {
        if (!active) return
        setError(err.message || 'Failed to load feed. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadFeedForMode()

    return () => {
      active = false
    }
  }, [filterMode, user.id])

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return posts.filter((post) => {
      if (filterMode === 'mine' && post.userId !== user.id) {
        return false
      }
      if (!query) return true
      const usernameMatch = post.username.toLowerCase().includes(query)
      const textMatch = (post.text || '').toLowerCase().includes(query)
      return usernameMatch || textMatch
    })
  }, [posts, filterMode, searchQuery, user.id])

  function handleSwitchFilter(nextMode) {
    if (nextMode === filterMode) return
    setLoading(true)
    setFilterMode(nextMode)
  }

  function handlePostCreated(newPost) {
    setPosts((prev) => [newPost, ...prev])
    setPagination((prev) => ({ ...prev, total: (prev.total || 0) + 1 }))
  }

  function handlePostUpdated(updatedPost) {
    setPosts((prev) =>
      prev.map((post) => (post.id === updatedPost.id ? updatedPost : post))
    )
  }

  function handleSearchSubmit(event) {
    event.preventDefault()
    setSearchQuery(searchInput)
  }

  function handleClearSearch() {
    setSearchInput('')
    setSearchQuery('')
  }

  return (
    <AppShell>
      <Stack spacing={1.5}>
        <Box
          component="form"
          onSubmit={handleSearchSubmit}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              minHeight: 44,
              display: 'flex',
              alignItems: 'center',
              bgcolor: '#e9eef5',
              borderRadius: 999,
              pl: 2,
              pr: 0.5,
              border: '1px solid',
              borderColor: '#dde4ef',
            }}
          >
            <InputBase
              placeholder="Search users or posts..."
              value={searchInput}
              onChange={(e) => {
                const val = e.target.value
                setSearchInput(val)
                setSearchQuery(val)
              }}
              inputProps={{ 'aria-label': 'Search posts' }}
              sx={{
                flex: 1,
                fontSize: '14px',
                color: 'text.primary',
              }}
            />
            {searchInput && (
              <IconButton
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                sx={{ width: 44, height: 44 }}
              >
                <CloseRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            )}
          </Box>

          <IconButton
            type="submit"
            aria-label="Search"
            sx={{
              background: BLUE_GRADIENT,
              color: '#ffffff',
              width: 44,
              height: 44,
              flexShrink: 0,
              boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
            }}
          >
            <SearchRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        <CreatePostCard onPostCreated={handlePostCreated} />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              bgcolor: '#e6ecf5',
              borderRadius: 999,
              p: 0.5,
              gap: 0.5,
            }}
          >
            <Button
              type="button"
              variant={filterMode === 'all' ? 'contained' : 'text'}
              onClick={() => handleSwitchFilter('all')}
              sx={{
                borderRadius: 999,
                px: 2,
                minHeight: 44,
                fontSize: '13px',
                boxShadow: 'none',
                ...(filterMode === 'all'
                  ? { background: BLUE_GRADIENT, color: '#ffffff' }
                  : { color: 'text.secondary' }),
              }}
            >
              All Posts
            </Button>

            <Button
              type="button"
              variant={filterMode === 'mine' ? 'contained' : 'text'}
              onClick={() => handleSwitchFilter('mine')}
              sx={{
                borderRadius: 999,
                px: 2,
                minHeight: 44,
                fontSize: '13px',
                boxShadow: 'none',
                ...(filterMode === 'mine'
                  ? { background: BLUE_GRADIENT, color: '#ffffff' }
                  : { color: 'text.secondary' }),
              }}
            >
              My Posts
            </Button>
          </Box>

          <Tooltip title="Refresh feed">
            <IconButton
              onClick={() => fetchFeed(1, false, filterMode)}
              disabled={loading}
              aria-label="Refresh feed"
              sx={{
                width: 44,
                height: 44,
                bgcolor: '#ffffff',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <RefreshRoundedIcon sx={{ fontSize: 20 }} />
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
                onClick={() => fetchFeed(1, false, filterMode)}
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
          <FeedSkeleton />
        ) : filteredPosts.length === 0 && !error ? (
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
                {searchQuery.trim()
                  ? 'No matching posts'
                  : filterMode === 'mine'
                    ? 'You have not posted yet'
                    : 'No posts yet'}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.75, fontSize: '14px' }}
              >
                {searchQuery.trim()
                  ? 'Try a different username or keyword.'
                  : filterMode === 'mine'
                    ? 'Share your first update using the Create Post card above.'
                    : 'Be the first to share a post with the community.'}
              </Typography>
              {(searchQuery.trim() || filterMode === 'mine') && (
                <Button
                  sx={{ mt: 2, px: 2.5, minHeight: 44 }}
                  variant="outlined"
                  onClick={() => {
                    handleClearSearch()
                    handleSwitchFilter('all')
                  }}
                >
                  Show all posts
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <Stack spacing={1.5}>
            {filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onPostUpdated={handlePostUpdated}
              />
            ))}

            {pagination.hasMore ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', pt: 0.5 }}>
                <Button
                  variant="outlined"
                  onClick={() =>
                    fetchFeed(pagination.page + 1, true, filterMode)
                  }
                  disabled={loadingMore}
                  startIcon={
                    loadingMore ? <CircularProgress size={16} /> : null
                  }
                  sx={{ px: 3, minHeight: 44, bgcolor: '#ffffff' }}
                >
                  {loadingMore ? 'Loading more...' : 'Load more posts'}
                </Button>
              </Box>
            ) : (
              filteredPosts.length > 0 && (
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
    </AppShell>
  )
}

export default Home
