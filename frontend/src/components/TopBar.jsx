import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import {
  ACCENT_COLORS,
  APP_COLUMN_WIDTH,
  HEADING_FONT,
  SOFT_SHADOWS,
} from '../theme.js'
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
          bgcolor: ACCENT_COLORS.card,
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
              gap: 1,
              minWidth: 0,
              minHeight: 44,
            }}
          >
            <BrandLogo size={26} />
            <Typography
              variant="subtitle2"
              component="span"
              sx={{
                fontFamily: HEADING_FONT,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: ACCENT_COLORS.burgundy,
                borderLeft: `1px solid ${ACCENT_COLORS.borderSubtle}`,
                pl: 1,
                lineHeight: 1.1,
              }}
            >
              Social
            </Typography>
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
                      color: ACCENT_COLORS.cream,
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      border: `1px solid ${ACCENT_COLORS.borderSubtle}`,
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
                    color: ACCENT_COLORS.burgundy,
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
                color="primary"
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
