import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Link,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { apiRequest } from '../api/client.js'
import { useAuth } from '../context/useAuth.js'
import { ACCENT_COLORS } from '../theme.js'
import { getAvatarColor } from '../utils/avatarColor.js'
import { getAvatarImageUrl } from '../utils/optimizeImageUrl.js'
import SectionHeading from './SectionHeading.jsx'

function SuggestedUsers() {
  const { user, toggleFollowUser } = useAuth()
  const [candidates, setCandidates] = useState([])
  const [dismissedIds, setDismissedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadSuggestions() {
      try {
        const data = await apiRequest('/users/suggestions')
        if (!active) return
        setCandidates(data.users || [])
      } catch {
        if (!active) return
        setCandidates([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadSuggestions()
    return () => {
      active = false
    }
  }, [])

  const followingIds = user?.followingIds || []
  const visible = candidates.filter(
    (candidate) =>
      candidate.id !== user?.id && !dismissedIds.includes(candidate.id)
  )

  if (!loading && visible.length === 0) {
    return null
  }

  async function handleFollow(candidateId) {
    setError('')
    try {
      await toggleFollowUser(candidateId)
    } catch (err) {
      setError(err.message || 'Could not update follow status.')
    }
  }

  return (
    <Box>
      <Box sx={{ mb: 1 }}>
        <SectionHeading title="Suggested for you" />
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 1 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: 'flex',
          gap: 1.25,
          overflowX: 'auto',
          py: 0.75,
          px: 0.25,
          scrollbarWidth: 'thin',
        }}
      >
        {loading
          ? [0, 1, 2].map((idx) => (
              <Card
                key={idx}
                sx={{
                  minWidth: 148,
                  maxWidth: 148,
                  flexShrink: 0,
                }}
              >
                <CardContent
                  sx={{
                    p: '12px',
                    '&:last-child': { pb: '12px' },
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Skeleton variant="circular" width={44} height={44} />
                  <Skeleton variant="text" width={90} height={18} />
                  <Skeleton variant="text" width={70} height={16} />
                  <Skeleton
                    variant="rectangular"
                    width="100%"
                    height={44}
                    sx={{ borderRadius: 999 }}
                  />
                </CardContent>
              </Card>
            ))
          : visible.map((candidate) => {
              const isFollowing = followingIds.includes(candidate.id)
              const displayName = candidate.displayName || candidate.username
              const profilePath = `/user/${encodeURIComponent(candidate.id)}`

              return (
                <Card
                  key={candidate.id}
                  sx={{
                    minWidth: 152,
                    maxWidth: 152,
                    flexShrink: 0,
                    position: 'relative',
                  }}
                >
                  <IconButton
                    onClick={() =>
                      setDismissedIds((prev) => [...prev, candidate.id])
                    }
                    aria-label={`Dismiss @${candidate.username}`}
                    sx={{
                      position: 'absolute',
                      top: 2,
                      right: 2,
                      width: 44,
                      height: 44,
                      color: 'text.secondary',
                    }}
                  >
                    <CloseRoundedIcon sx={{ fontSize: 18 }} />
                  </IconButton>

                  <CardContent
                    sx={{
                      p: '12px',
                      pt: 2.5,
                      '&:last-child': { pb: '12px' },
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                    }}
                  >
                    <Box
                      component={RouterLink}
                      to={profilePath}
                      sx={{ textDecoration: 'none' }}
                    >
                      <Avatar
                        src={
                          getAvatarImageUrl(candidate.avatarUrl) || undefined
                        }
                        alt={displayName}
                        slotProps={{ img: { loading: 'lazy' } }}
                        sx={{
                          width: 44,
                          height: 44,
                          bgcolor: getAvatarColor(candidate.username),
                          fontWeight: 700,
                        }}
                      >
                        {candidate.username.charAt(0).toUpperCase()}
                      </Avatar>
                    </Box>

                    <Stack
                      spacing={0.25}
                      sx={{ mt: 1, width: '100%', minWidth: 0 }}
                    >
                      <Link
                        component={RouterLink}
                        to={profilePath}
                        underline="hover"
                        color="text.primary"
                        sx={{
                          fontWeight: 700,
                          fontSize: '13px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {displayName}
                      </Link>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        noWrap
                        sx={{ fontSize: '12px' }}
                      >
                        @{candidate.username}
                      </Typography>
                    </Stack>

                    <Button
                      type="button"
                      variant="outlined"
                      color={isFollowing ? 'inherit' : 'secondary'}
                      onClick={() => handleFollow(candidate.id)}
                      fullWidth
                      startIcon={
                        isFollowing ? (
                          <CheckRoundedIcon sx={{ fontSize: 16 }} />
                        ) : (
                          <PersonAddRoundedIcon sx={{ fontSize: 16 }} />
                        )
                      }
                      sx={{
                        mt: 1.25,
                        minHeight: 44,
                        fontSize: '12px',
                        px: 1.5,
                        borderColor: ACCENT_COLORS.borderSubtle,
                        color: ACCENT_COLORS.indigo,
                        ...(isFollowing && {
                          bgcolor: ACCENT_COLORS.indigoSoftBg,
                        }),
                      }}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
      </Box>
    </Box>
  )
}

export default SuggestedUsers
