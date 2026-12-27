import { useCallback, useRef, useState } from 'react'
import { apiRequest } from '../api/client.js'

const DEFAULT_PAGINATION = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasMore: false,
  nextCursor: null,
}

export function usePaginatedPosts(limit = 10) {
  const [posts, setPosts] = useState([])
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const queryRef = useRef({})
  const filterRef = useRef(null)

  const fetchPage = useCallback(
    async (baseParams = {}, options = {}) => {
      const {
        append = false,
        cursor = null,
        page = 1,
        filterItem = append ? filterRef.current : null,
        silentLoading = false,
        shouldApply = null,
      } = options

      queryRef.current = baseParams
      filterRef.current = filterItem

      if (!silentLoading) {
        if (append) {
          setLoadingMore(true)
        } else {
          setLoading(true)
        }
        setError('')
      }

      try {
        const params = new URLSearchParams({
          ...baseParams,
          limit: String(limit),
        })
        if (cursor) {
          params.set('cursor', cursor)
        } else {
          params.set('page', String(page))
        }

        const data = await apiRequest(`/posts?${params.toString()}`)
        if (shouldApply && !shouldApply()) return null

        const items = filterItem ? data.posts.filter(filterItem) : data.posts
        setPosts((prev) => {
          if (!append) return items
          // Deduplicate by post ID in case new posts shift offsets on ranked tabs.
          const existingIds = new Set(prev.map((item) => item.id))
          const incoming = items.filter((item) => !existingIds.has(item.id))
          return [...prev, ...incoming]
        })
        setPagination(data.pagination)
        setError('')
        return data
      } catch (err) {
        if (shouldApply && !shouldApply()) return null
        setError(err.message || 'Failed to load posts. Please try again.')
        return null
      } finally {
        if (!shouldApply || shouldApply()) {
          setLoading(false)
          setLoadingMore(false)
        }
      }
    },
    [limit]
  )

  const loadMore = useCallback(() => {
    if (loadingMore || !pagination.hasMore) return Promise.resolve(null)
    return fetchPage(queryRef.current, {
      append: true,
      cursor: pagination.nextCursor || null,
      page: (pagination.page || 1) + 1,
      filterItem: filterRef.current,
    })
  }, [fetchPage, loadingMore, pagination])

  const prependPost = useCallback((newPost) => {
    setPosts((prev) => [newPost, ...prev.filter((p) => p.id !== newPost.id)])
    setPagination((prev) => ({ ...prev, total: (prev.total || 0) + 1 }))
  }, [])

  const updatePost = useCallback((updatedPost) => {
    setPosts((prev) =>
      prev.map((post) => (post.id === updatedPost.id ? updatedPost : post))
    )
  }, [])

  const removePost = useCallback((postId) => {
    setPosts((prev) => prev.filter((post) => post.id !== postId))
    setPagination((prev) => ({
      ...prev,
      total: Math.max(0, (prev.total || 0) - 1),
    }))
  }, [])

  return {
    posts,
    setPosts,
    pagination,
    setPagination,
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
  }
}
