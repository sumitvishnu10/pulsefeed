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
import { BLUE_GRADIENT } from '../theme.js'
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
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 420,
          mx: 'auto',
          bgcolor: '#ffffff',
          borderBottom: '1px solid #e6ecf5',
          borderLeft: { xs: 'none', sm: '1px solid #e6ecf5' },
          borderRight: { xs: 'none', sm: '1px solid #e6ecf5' },
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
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
                fontWeight: 700,
                color: 'text.secondary',
                borderLeft: '1px solid',
                borderColor: 'divider',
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
                    sx={{
                      width: 34,
                      height: 34,
                      background: BLUE_GRADIENT,
                      color: '#ffffff',
                      fontSize: '0.875rem',
                      fontWeight: 700,
                    }}
                  >
                    {user.username.charAt(0).toUpperCase()}
                  </Avatar>
                </IconButton>
              </Tooltip>

              <Tooltip title="Log out">
                <IconButton
                  onClick={handleLogout}
                  color="default"
                  aria-label="Log out"
                  sx={{ width: 44, height: 44 }}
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
                color="inherit"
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
                  background: BLUE_GRADIENT,
                  boxShadow: 'none',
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
