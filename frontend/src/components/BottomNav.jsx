import AddRoundedIcon from '@mui/icons-material/AddRounded'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import { Box, ButtonBase, Paper, Typography } from '@mui/material'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ACCENT_COLORS,
  APP_COLUMN_WIDTH,
  SHAPE_RADII,
  SOFT_SHADOWS,
} from '../theme.js'

function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  const isFeed = location.pathname === '/'
  const isCreate = location.pathname === '/create'
  const isProfile =
    location.pathname === '/profile' ||
    location.pathname.startsWith('/profile/') ||
    location.pathname.startsWith('/user/')

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        pointerEvents: 'none',
        px: '12px',
        pb: 'calc(12px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          pointerEvents: 'auto',
          width: '100%',
          maxWidth: APP_COLUMN_WIDTH - 24,
          mx: 'auto',
          bgcolor: ACCENT_COLORS.burgundy,
          borderRadius: SHAPE_RADII.pill,
          px: '12px',
          height: 60,
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          boxShadow: SOFT_SHADOWS.nav,
        }}
      >
        <ButtonBase
          onClick={() => navigate('/')}
          aria-label="Feed"
          sx={{
            flexDirection: 'column',
            gap: 0.25,
            minWidth: 68,
            minHeight: 44,
            px: 2,
            borderRadius: SHAPE_RADII.pill,
            justifySelf: 'center',
            color: ACCENT_COLORS.cream,
            opacity: isFeed ? 1 : 0.8,
            bgcolor: isFeed ? ACCENT_COLORS.darkBurgundy : 'transparent',
            transition: 'all 0.18s ease',
            '&:active': { transform: 'scale(0.96)' },
          }}
        >
          <HomeRoundedIcon sx={{ fontSize: 20 }} />
          <Typography
            variant="caption"
            sx={{
              fontSize: '0.7rem',
              fontWeight: isFeed ? 700 : 500,
              lineHeight: 1,
            }}
          >
            Feed
          </Typography>
        </ButtonBase>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            mt: -1.75,
          }}
        >
          <ButtonBase
            onClick={() => navigate('/create')}
            aria-label="Create post"
            sx={{
              width: 46,
              height: 46,
              borderRadius: '50%',
              bgcolor: ACCENT_COLORS.darkBurgundy,
              color: ACCENT_COLORS.cream,
              border: `2px solid ${isCreate ? ACCENT_COLORS.cream : ACCENT_COLORS.softPink}`,
              transition: 'transform 0.18s ease, background-color 0.18s ease',
              '&:active': {
                transform: 'scale(0.95)',
              },
            }}
          >
            <AddRoundedIcon sx={{ fontSize: 23 }} />
          </ButtonBase>
          <Typography
            variant="caption"
            sx={{
              color: ACCENT_COLORS.cream,
              fontSize: '0.7rem',
              fontWeight: isCreate ? 700 : 500,
              opacity: isCreate ? 1 : 0.88,
              mt: 0.25,
              lineHeight: 1,
            }}
          >
            Create
          </Typography>
        </Box>

        <ButtonBase
          onClick={() => navigate('/profile')}
          aria-label="Profile"
          sx={{
            flexDirection: 'column',
            gap: 0.25,
            minWidth: 68,
            minHeight: 44,
            px: 2,
            borderRadius: SHAPE_RADII.pill,
            justifySelf: 'center',
            color: ACCENT_COLORS.cream,
            opacity: isProfile ? 1 : 0.8,
            bgcolor: isProfile ? ACCENT_COLORS.darkBurgundy : 'transparent',
            transition: 'all 0.18s ease',
            '&:active': { transform: 'scale(0.96)' },
          }}
        >
          <PersonRoundedIcon sx={{ fontSize: 20 }} />
          <Typography
            variant="caption"
            sx={{
              fontSize: '0.7rem',
              fontWeight: isProfile ? 700 : 500,
              lineHeight: 1,
            }}
          >
            Profile
          </Typography>
        </ButtonBase>
      </Paper>
    </Box>
  )
}

export default BottomNav
