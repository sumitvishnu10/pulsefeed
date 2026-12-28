import AddRoundedIcon from '@mui/icons-material/AddRounded'
import { Box, ButtonBase, Paper, Tooltip, Typography } from '@mui/material'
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
          bgcolor: ACCENT_COLORS.card,
          border: `1px solid ${ACCENT_COLORS.borderSubtle}`,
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
            minWidth: 68,
            minHeight: 44,
            px: 2,
            borderRadius: SHAPE_RADII.pill,
            justifySelf: 'center',
            color: isFeed ? ACCENT_COLORS.indigo : ACCENT_COLORS.secondary,
            bgcolor: isFeed ? ACCENT_COLORS.indigoSoftBg : 'transparent',
            transition: 'all 0.18s ease',
            '&:active': { transform: 'scale(0.96)' },
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontSize: '0.875rem',
              fontWeight: isFeed ? 700 : 600,
              lineHeight: 1,
            }}
          >
            Feed
          </Typography>
        </ButtonBase>

        <Tooltip title="Create post">
          <ButtonBase
            onClick={() => navigate('/create')}
            aria-label="Create post"
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              bgcolor: ACCENT_COLORS.orange,
              color: ACCENT_COLORS.darkIndigo,
              boxShadow: SOFT_SHADOWS.orangeButton,
              outline: isCreate ? `2px solid ${ACCENT_COLORS.indigo}` : 'none',
              outlineOffset: '2px',
              transition: 'transform 0.18s ease, background-color 0.18s ease',
              '&:hover': {
                bgcolor: ACCENT_COLORS.orangeHover,
                transform: 'translateY(-1px)',
              },
              '&:active': {
                transform: 'scale(0.95)',
              },
            }}
          >
            <AddRoundedIcon sx={{ fontSize: 26 }} />
          </ButtonBase>
        </Tooltip>

        <ButtonBase
          onClick={() => navigate('/profile')}
          aria-label="Profile"
          sx={{
            minWidth: 68,
            minHeight: 44,
            px: 2,
            borderRadius: SHAPE_RADII.pill,
            justifySelf: 'center',
            color: isProfile ? ACCENT_COLORS.indigo : ACCENT_COLORS.secondary,
            bgcolor: isProfile ? ACCENT_COLORS.indigoSoftBg : 'transparent',
            transition: 'all 0.18s ease',
            '&:active': { transform: 'scale(0.96)' },
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontSize: '0.875rem',
              fontWeight: isProfile ? 700 : 600,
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
