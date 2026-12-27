import { useCallback, useEffect, useRef, useState } from 'react'
import { apiRequest, getStoredToken, setStoredToken } from '../api/client.js'
import { AuthContext } from './useAuth.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => getStoredToken())
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(getStoredToken())
  )
  const followLocksRef = useRef(new Set())
  const saveLocksRef = useRef(new Set())

  useEffect(() => {
    let active = true

    async function loadCurrentUser() {
      const existingToken = getStoredToken()
      if (!existingToken) {
        if (active) setAuthLoading(false)
        return
      }

      try {
        const data = await apiRequest('/auth/me')
        if (active) {
          setUser(data.user)
          setToken(existingToken)
        }
      } catch {
        setStoredToken(null)
        if (active) {
          setUser(null)
          setToken(null)
        }
      } finally {
        if (active) setAuthLoading(false)
      }
    }

    loadCurrentUser()

    return () => {
      active = false
    }
  }, [])

  async function signup(credentials) {
    const data = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    setStoredToken(data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  async function login(credentials) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    setStoredToken(data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  function updateUser(nextUser) {
    setUser(nextUser)
  }

  const toggleFollowUser = useCallback(async (targetUserId) => {
    if (!targetUserId || followLocksRef.current.has(targetUserId)) {
      return null
    }
    followLocksRef.current.add(targetUserId)

    let wasFollowing = false
    setUser((prev) => {
      if (!prev) return prev
      const currentIds = prev.followingIds || []
      wasFollowing = currentIds.includes(targetUserId)
      const nextIds = wasFollowing
        ? currentIds.filter((id) => id !== targetUserId)
        : [...currentIds, targetUserId]

      return {
        ...prev,
        followingIds: nextIds,
        followingCount: nextIds.length,
      }
    })

    try {
      const data = await apiRequest(`/users/${targetUserId}/follow`, {
        method: 'POST',
      })
      setUser((prev) => {
        if (!prev) return prev
        const currentIds = prev.followingIds || []
        const hasId = currentIds.includes(targetUserId)
        let nextIds = currentIds
        if (data.following && !hasId) {
          nextIds = [...currentIds, targetUserId]
        } else if (!data.following && hasId) {
          nextIds = currentIds.filter((id) => id !== targetUserId)
        }
        return {
          ...prev,
          followingIds: nextIds,
          followingCount: nextIds.length,
        }
      })
      return data
    } catch (error) {
      setUser((prev) => {
        if (!prev) return prev
        const currentIds = prev.followingIds || []
        const hasId = currentIds.includes(targetUserId)
        let revertedIds = currentIds
        if (wasFollowing && !hasId) {
          revertedIds = [...currentIds, targetUserId]
        } else if (!wasFollowing && hasId) {
          revertedIds = currentIds.filter((id) => id !== targetUserId)
        }
        return {
          ...prev,
          followingIds: revertedIds,
          followingCount: revertedIds.length,
        }
      })
      throw error
    } finally {
      followLocksRef.current.delete(targetUserId)
    }
  }, [])

  const toggleSavePost = useCallback(async (postId) => {
    if (!postId || saveLocksRef.current.has(postId)) {
      return null
    }
    saveLocksRef.current.add(postId)

    let wasSaved = false
    setUser((prev) => {
      if (!prev) return prev
      const currentIds = prev.savedPostIds || []
      wasSaved = currentIds.includes(postId)
      const nextIds = wasSaved
        ? currentIds.filter((id) => id !== postId)
        : [...currentIds, postId]
      return {
        ...prev,
        savedPostIds: nextIds,
      }
    })

    try {
      const data = await apiRequest(`/posts/${postId}/save`, {
        method: 'POST',
      })
      setUser((prev) =>
        prev ? { ...prev, savedPostIds: data.savedPostIds || [] } : prev
      )
      return data
    } catch (error) {
      setUser((prev) => {
        if (!prev) return prev
        const currentIds = prev.savedPostIds || []
        const hasId = currentIds.includes(postId)
        let revertedIds = currentIds
        if (wasSaved && !hasId) {
          revertedIds = [...currentIds, postId]
        } else if (!wasSaved && hasId) {
          revertedIds = currentIds.filter((id) => id !== postId)
        }
        return {
          ...prev,
          savedPostIds: revertedIds,
        }
      })
      throw error
    } finally {
      saveLocksRef.current.delete(postId)
    }
  }, [])

  function logout() {
    setStoredToken(null)
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user),
        authLoading,
        signup,
        login,
        updateUser,
        toggleFollowUser,
        toggleSavePost,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
