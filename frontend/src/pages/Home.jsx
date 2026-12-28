import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import PeopleOutlineRoundedIcon from '@mui/icons-material/PeopleOutlineRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputBase,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import { useEffect, useMemo, useState } from 'react'
import AppShell from '../components/AppShell.jsx'
import CreatePostCard from '../components/CreatePostCard.jsx'
import EmptyStateCard from '../components/EmptyStateCard.jsx'
import FeedSkeleton from '../components/FeedSkeleton.jsx'
import PostCard from '../components/PostCard.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import SegmentedTabs from '../components/SegmentedTabs.jsx'
import SuggestedUsers from '../components/SuggestedUsers.jsx'
import { usePaginatedPosts } from '../hooks/usePaginatedPosts.js'
import { ACCENT_COLORS, SOFT_SHADOWS } from '../theme.js'

const PAGE_LIMIT = 10

const FEED_TABS = [
  { key: 'all', label: 'All Posts' },
  { key: 'trending', label: 'Trending' },
  { key: 'following', label: 'Following' },
  { key: 'most_liked', label: 'Most Liked' },
  { key: 'most_commented', label: 'Most Commented' },
]

function Home() {
  const [activeTab, setActiveTab] = useState('all')
  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const {
    posts,
    pagination,
    loading,
    setLoading,
    loadingMore,
    error,
    setError,
    fetchPage,
    loadMore,
    prependPost,
    updatePost,
    removePost,
  } = usePaginatedPosts(PAGE_LIMIT)

  useEffect(() => {
    let active = true

    async function loadFeedForTab() {
      await fetchPage(
        { tab: activeTab },
        {
          page: 1,
          silentLoading: true,
          shouldApply: () => active,
        }
      )
    }

    loadFeedForTab()

    return () => {
      active = false
    }
  }, [activeTab, fetchPage])

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return posts
    return posts.filter((post) => {
      const usernameMatch = post.username.toLowerCase().includes(query)
      const displayNameMatch = (post.authorDisplayName || '')
        .toLowerCase()
        .includes(query)
      const textMatch = (post.text || '').toLowerCase().includes(query)
      return usernameMatch || displayNameMatch || textMatch
    })
  }, [posts, searchQuery])

  function handleSwitchTab(nextTab) {
    if (nextTab === activeTab) return
    setError('')
    setLoading(true)
    setActiveTab(nextTab)
  }

  function handlePostCreated(newPost) {
    if (activeTab === 'following') {
      handleSwitchTab('all')
      return
    }
    prependPost(newPost)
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
              bgcolor: ACCENT_COLORS.card,
              borderRadius: 999,
              pl: 2,
              pr: 0.5,
              boxShadow: SOFT_SHADOWS.card,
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
              bgcolor: ACCENT_COLORS.orange,
              color: ACCENT_COLORS.darkIndigo,
              width: 44,
              height: 44,
              flexShrink: 0,
              boxShadow: SOFT_SHADOWS.orangeButton,
              '&:hover': { bgcolor: ACCENT_COLORS.orangeHover },
            }}
          >
            <SearchRoundedIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>

        <SuggestedUsers />

        <CreatePostCard onPostCreated={handlePostCreated} />

        <SectionHeading title="Feed" />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
          }}
        >
          <SegmentedTabs
            tabs={FEED_TABS}
            value={activeTab}
            onChange={handleSwitchTab}
          />

          <Tooltip title="Refresh feed">
            <IconButton
              onClick={() => fetchPage({ tab: activeTab }, { page: 1 })}
              disabled={loading}
              aria-label="Refresh feed"
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                bgcolor: ACCENT_COLORS.card,
                border: `1px solid ${ACCENT_COLORS.borderSubtle}`,
                boxShadow: SOFT_SHADOWS.segmented,
                color: ACCENT_COLORS.indigo,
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
                onClick={() => fetchPage({ tab: activeTab }, { page: 1 })}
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
          <EmptyStateCard
            icon={
              searchQuery.trim() ? (
                <SearchOffRoundedIcon sx={{ fontSize: 26 }} />
              ) : activeTab === 'following' ? (
                <PeopleOutlineRoundedIcon sx={{ fontSize: 26 }} />
              ) : (
                <ArticleRoundedIcon sx={{ fontSize: 26 }} />
              )
            }
            iconBg={
              searchQuery.trim()
                ? ACCENT_COLORS.orangeSoftBg
                : ACCENT_COLORS.indigoSoftBg
            }
            iconColor={
              searchQuery.trim() ? ACCENT_COLORS.orange : ACCENT_COLORS.indigo
            }
            title={
              searchQuery.trim()
                ? 'No matching posts'
                : activeTab === 'following'
                  ? 'No posts from people you follow'
                  : 'No posts yet'
            }
            description={
              searchQuery.trim()
                ? 'Try a different username or keyword.'
                : activeTab === 'following'
                  ? 'Follow people from Suggested for you or the feed to see their posts here.'
                  : 'Be the first to share a post with the community.'
            }
            action={
              (searchQuery.trim() || activeTab !== 'all') && (
                <Button
                  sx={{ px: 2.5, minHeight: 44 }}
                  variant="outlined"
                  onClick={() => {
                    handleClearSearch()
                    handleSwitchTab('all')
                  }}
                >
                  Show all posts
                </Button>
              )
            }
          />
        ) : (
          <Stack spacing={1.5}>
            {filteredPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onPostUpdated={updatePost}
                onPostDeleted={removePost}
              />
            ))}

            {pagination.hasMore ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', pt: 0.5 }}>
                <Button
                  variant="outlined"
                  onClick={loadMore}
                  disabled={loadingMore}
                  startIcon={
                    loadingMore ? <CircularProgress size={16} /> : null
                  }
                  sx={{
                    px: 3,
                    minHeight: 44,
                    bgcolor: ACCENT_COLORS.card,
                    boxShadow: SOFT_SHADOWS.card,
                  }}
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
