import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  IconButton,
  Toolbar,
  Tooltip,
} from '@mui/material'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { ACCENT_COLORS, APP_COLUMN_WIDTH, SOFT_SHADOWS } from '../theme.js'
import { getAvatarColor } from '../utils/avatarColor.js'
import { getAvatarImageUrl } from '../utils/optimizeImageUrl.js'
import BrandLogo from './BrandLogo.jsx'

function TopBar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{
        bgcolor: 'transparent',
        boxShadow: 'none',
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: APP_COLUMN_WIDTH,
          mx: 'auto',
          bgcolor: ACCENT_COLORS.background,
          borderBottom: `1px solid ${ACCENT_COLORS.borderSubtle}`,
          boxShadow: SOFT_SHADOWS.topBar,
        }}
      >
        <Toolbar
          disableGutters
          sx={{
            justifyContent: 'space-between',
            px: '12px',
            height: 56,
            minHeight: '56px !important',
            gap: 1,
          }}
        >
          <Box
            component={RouterLink}
            to="/"
            sx={{
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              minWidth: 0,
              minHeight: 44,
            }}
          >
            <BrandLogo />
          </Box>

          {isAuthenticated ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.25,
                flexShrink: 0,
              }}
            >
              <Tooltip title={`@${user.username}`}>
                <IconButton
                  component={RouterLink}
                  to="/profile"
                  aria-label="Open profile"
                  sx={{ width: 44, height: 44, p: 0 }}
                >
                  <Avatar
                    src={getAvatarImageUrl(user.avatarUrl) || undefined}
                    alt={user.displayName || user.username}
                    slotProps={{ img: { loading: 'lazy' } }}
                    sx={{
                      width: 34,
                      height: 34,
                      bgcolor: getAvatarColor(user.username),
                      color: ACCENT_COLORS.white,
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      border: `2px solid ${ACCENT_COLORS.card}`,
                      boxShadow: `0 0 0 1.5px ${ACCENT_COLORS.indigo}`,
                    }}
                  >
                    {user.username.charAt(0).toUpperCase()}
                  </Avatar>
                </IconButton>
              </Tooltip>

              <Tooltip title="Log out">
                <IconButton
                  onClick={handleLogout}
                  aria-label="Log out"
                  sx={{
                    width: 44,
                    height: 44,
                    color: ACCENT_COLORS.secondary,
                    '&:hover': { color: ACCENT_COLORS.indigo },
                  }}
                >
                  <LogoutRoundedIcon sx={{ fontSize: 20 }} />
                </IconButton>
              </Tooltip>
            </Box>
          ) : (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                flexShrink: 0,
              }}
            >
              <Button
                component={RouterLink}
                to="/login"
                size="small"
                variant="outlined"
                sx={{ px: 1.5, minHeight: 44 }}
              >
                Log in
              </Button>
              <Button
                component={RouterLink}
                to="/signup"
                size="small"
                variant="contained"
                sx={{
                  px: 1.75,
                  minHeight: 44,
                }}
              >
                Sign up
              </Button>
            </Box>
          )}
        </Toolbar>
      </Box>
    </AppBar>
  )
}

export default TopBar
