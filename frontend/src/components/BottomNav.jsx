import AddRoundedIcon from '@mui/icons-material/AddRounded'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import { Box, ButtonBase, Paper, Typography } from '@mui/material'
import { useLocation, useNavigate } from 'react-router-dom'
import { BLUE_GRADIENT } from '../theme.js'

function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  const isFeed = location.pathname === '/'
  const isCreate = location.pathname === '/create'
  const isProfile = location.pathname === '/profile'

  return (
    <Box
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        pointerEvents: 'none',
      }}
    >
      <Paper
        elevation={8}
        sx={{
          pointerEvents: 'auto',
          width: '100%',
          maxWidth: 420,
          mx: 'auto',
          background: BLUE_GRADIENT,
          borderRadius: { xs: 0, sm: '12px 12px 0 0' },
          px: '12px',
          height: 60,
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          boxShadow: '0 -4px 18px rgba(37, 99, 235, 0.24)',
        }}
      >
        <ButtonBase
          onClick={() => navigate('/')}
          aria-label="Feed"
          sx={{
            flexDirection: 'column',
            gap: 0.25,
            minWidth: 64,
            minHeight: 46,
            px: 2,
            borderRadius: 999,
            justifySelf: 'center',
            color: '#ffffff',
            opacity: isFeed ? 1 : 0.78,
            bgcolor: isFeed ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
            transition: 'all 0.18s ease',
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
            mt: -2.5,
          }}
        >
          <ButtonBase
            onClick={() => navigate('/create')}
            aria-label="Create post"
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: isCreate ? '#ffffff' : BLUE_GRADIENT,
              color: isCreate ? 'primary.main' : '#ffffff',
              border: '3px solid #ffffff',
              boxShadow: '0 4px 14px rgba(15, 23, 42, 0.22)',
              transition: 'transform 0.18s ease',
              '&:hover': {
                transform: 'translateY(-1px)',
              },
            }}
          >
            <AddRoundedIcon sx={{ fontSize: 24 }} />
          </ButtonBase>
          <Typography
            variant="caption"
            sx={{
              color: '#ffffff',
              fontSize: '0.7rem',
              fontWeight: isCreate ? 700 : 500,
              opacity: isCreate ? 1 : 0.9,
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
            minWidth: 64,
            minHeight: 46,
            px: 2,
            borderRadius: 999,
            justifySelf: 'center',
            color: '#ffffff',
            opacity: isProfile ? 1 : 0.78,
            bgcolor: isProfile ? 'rgba(255, 255, 255, 0.18)' : 'transparent',
            transition: 'all 0.18s ease',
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
