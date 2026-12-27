import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import PersonAddRoundedIcon from '@mui/icons-material/PersonAddRounded'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Typography,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import {
  ACCENT_COLORS,
  BURGUNDY_CONCENTRIC_PANEL,
  HEADING_FONT,
  SHAPE_RADII,
  SOFT_SHADOWS,
} from '../theme.js'
import { getAvatarColor } from '../utils/avatarColor.js'
import {
  getAvatarImageUrl,
  getBannerImageUrl,
} from '../utils/optimizeImageUrl.js'

function formatJoinDate(dateInput) {
  const date = new Date(dateInput)
  if (Number.isNaN(date.getTime())) return ''
  return `Joined ${date.toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  })}`
}

function ProfileHeader({
  profile,
  ownEmail,
  isProfileFollowing,
  onOpenEdit,
  onToggleFollow,
  followError,
  backTo = null,
}) {
  return (
    <Card
      sx={{
        overflow: 'hidden',
        mx: '-12px',
        mt: '-12px',
        borderRadius: `0 0 ${SHAPE_RADII.profileBottom}px ${SHAPE_RADII.profileBottom}px`,
        boxShadow: SOFT_SHADOWS.panel,
        ...BURGUNDY_CONCENTRIC_PANEL,
        '&:hover': {
          boxShadow: SOFT_SHADOWS.panel,
        },
      }}
    >
      {profile.bannerUrl ? (
        <Box sx={{ height: 96, position: 'relative' }}>
          <Box
            component="img"
            src={getBannerImageUrl(profile.bannerUrl)}
            alt={`@${profile.username} banner`}
            loading="lazy"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
          {backTo && (
            <Button
              component={RouterLink}
              to={backTo}
              startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                position: 'absolute',
                top: 10,
                left: 12,
                bgcolor: ACCENT_COLORS.overlayDark,
                color: ACCENT_COLORS.cream,
                px: 1.75,
                minHeight: 44,
                fontSize: '12.5px',
                '&:hover': { bgcolor: ACCENT_COLORS.overlayDarkHover },
              }}
            >
              Back to Feed
            </Button>
          )}
        </Box>
      ) : (
        <Box sx={{ pt: backTo ? 1.25 : 3, px: '12px' }}>
          {backTo && (
            <Button
              component={RouterLink}
              to={backTo}
              startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                bgcolor: ACCENT_COLORS.statRowBg,
                color: ACCENT_COLORS.cream,
                px: 1.75,
                minHeight: 44,
                fontSize: '12.5px',
                '&:hover': { bgcolor: ACCENT_COLORS.darkBurgundy },
              }}
            >
              Back to Feed
            </Button>
          )}
        </Box>
      )}

      <CardContent
        sx={{
          pt: 0,
          px: '16px',
          pb: '22px',
          '&:last-child': { pb: '22px' },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <Box
          sx={{
            mt: profile.bannerUrl ? '-36px' : 0.5,
            position: 'relative',
            zIndex: 1,
          }}
        >
          <Avatar
            src={getAvatarImageUrl(profile.avatarUrl) || undefined}
            alt={profile.displayName || profile.username}
            slotProps={{ img: { loading: 'lazy' } }}
            sx={{
              width: 72,
              height: 72,
              bgcolor: getAvatarColor(profile.username),
              color: ACCENT_COLORS.cream,
              border: `3px solid ${ACCENT_COLORS.cream}`,
              fontSize: '1.6rem',
              fontWeight: 800,
            }}
          >
            {profile.username.charAt(0).toUpperCase()}
          </Avatar>
        </Box>

        <Box sx={{ mt: 1.25, width: '100%' }}>
          <Typography
            variant="h6"
            noWrap
            sx={{
              fontFamily: HEADING_FONT,
              fontWeight: 700,
              fontSize: '21px',
              lineHeight: 1.2,
              color: ACCENT_COLORS.cream,
            }}
          >
            {profile.displayName || profile.username}
          </Typography>
          <Typography
            variant="body2"
            noWrap
            sx={{ fontSize: '13px', color: ACCENT_COLORS.softPink, mt: 0.25 }}
          >
            @{profile.username}
          </Typography>
          {profile.isOwnProfile && ownEmail && (
            <Typography
              variant="caption"
              noWrap
              sx={{
                display: 'block',
                mt: 0.25,
                color: ACCENT_COLORS.navInactive,
              }}
            >
              {ownEmail}
            </Typography>
          )}
        </Box>

        {profile.bio && (
          <Typography
            variant="body1"
            sx={{
              mt: 1,
              fontSize: '14px',
              whiteSpace: 'pre-line',
              wordBreak: 'break-word',
              lineHeight: 1.45,
              color: ACCENT_COLORS.cream,
              maxWidth: 320,
            }}
          >
            {profile.bio}
          </Typography>
        )}

        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 0.5,
            mt: 1,
            color: ACCENT_COLORS.softPink,
          }}
        >
          <CalendarMonthRoundedIcon sx={{ fontSize: 16 }} />
          <Typography variant="caption" sx={{ fontSize: '12px' }}>
            {formatJoinDate(profile.createdAt)}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            width: '100%',
            mt: 2,
            py: 1.25,
            borderRadius: `${SHAPE_RADII.input}px`,
            bgcolor: ACCENT_COLORS.statRowBg,
          }}
        >
          <Box
            sx={{
              px: 1,
              borderRight: `1px solid ${ACCENT_COLORS.statDivider}`,
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontFamily: HEADING_FONT,
                fontWeight: 700,
                fontSize: '17px',
                lineHeight: 1.2,
                color: ACCENT_COLORS.cream,
              }}
            >
              {profile.postsCount}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontSize: '11.5px',
                fontWeight: 600,
                color: ACCENT_COLORS.softPink,
              }}
            >
              Posts
            </Typography>
          </Box>

          <Box
            sx={{
              px: 1,
              borderRight: `1px solid ${ACCENT_COLORS.statDivider}`,
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontFamily: HEADING_FONT,
                fontWeight: 700,
                fontSize: '17px',
                lineHeight: 1.2,
                color: ACCENT_COLORS.cream,
              }}
            >
              {profile.followersCount}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontSize: '11.5px',
                fontWeight: 600,
                color: ACCENT_COLORS.softPink,
              }}
            >
              {profile.followersCount === 1 ? 'Follower' : 'Followers'}
            </Typography>
          </Box>

          <Box sx={{ px: 1 }}>
            <Typography
              variant="subtitle1"
              sx={{
                fontFamily: HEADING_FONT,
                fontWeight: 700,
                fontSize: '17px',
                lineHeight: 1.2,
                color: ACCENT_COLORS.cream,
              }}
            >
              {profile.followingCount}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontSize: '11.5px',
                fontWeight: 600,
                color: ACCENT_COLORS.softPink,
              }}
            >
              Following
            </Typography>
          </Box>
        </Box>

        <Box sx={{ mt: 2 }}>
          {profile.isOwnProfile ? (
            <Button
              type="button"
              variant="contained"
              onClick={onOpenEdit}
              startIcon={<EditRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                minHeight: 44,
                px: 3,
                fontSize: '13px',
                bgcolor: ACCENT_COLORS.darkBurgundy,
                color: ACCENT_COLORS.cream,
                border: `1px solid ${ACCENT_COLORS.softPink}`,
                '&:hover': { bgcolor: ACCENT_COLORS.textPrimary },
              }}
            >
              Edit Profile
            </Button>
          ) : (
            <Button
              type="button"
              variant="outlined"
              onClick={onToggleFollow}
              startIcon={
                isProfileFollowing ? (
                  <CheckRoundedIcon sx={{ fontSize: 18 }} />
                ) : (
                  <PersonAddRoundedIcon sx={{ fontSize: 18 }} />
                )
              }
              sx={{
                minHeight: 44,
                px: 3,
                fontSize: '13px',
                borderColor: ACCENT_COLORS.softPink,
                color: ACCENT_COLORS.cream,
                bgcolor: isProfileFollowing
                  ? ACCENT_COLORS.darkBurgundy
                  : 'transparent',
                '&:hover': {
                  borderColor: ACCENT_COLORS.cream,
                  bgcolor: ACCENT_COLORS.darkBurgundy,
                },
              }}
            >
              {isProfileFollowing ? 'Following' : 'Follow'}
            </Button>
          )}
        </Box>

        {followError && (
          <Alert severity="error" sx={{ mt: 1.5, width: '100%' }}>
            {followError}
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

export default ProfileHeader
