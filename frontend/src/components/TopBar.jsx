import LogoutIcon from '@mui/icons-material/Logout'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  IconButton,
  Toolbar,
  Tooltip,
} from '@mui/material'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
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
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <Container maxWidth="sm" disableGutters>
        <Toolbar
          sx={{
            justifyContent: 'space-between',
            px: { xs: 1.5, sm: 2 },
            minHeight: { xs: 56, sm: 62 },
            gap: 1,
          }}
        >
          <Box
            component={RouterLink}
            to="/"
            sx={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <BrandLogo size={28} />
          </Box>

          {isAuthenticated ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                minWidth: 0,
              }}
            >
              <Chip
                avatar={
                  <Avatar sx={{ bgcolor: 'primary.main', color: '#fff' }}>
                    {user.username.charAt(0).toUpperCase()}
                  </Avatar>
                }
                label={`@${user.username}`}
                variant="outlined"
                size="small"
                sx={{
                  fontWeight: 600,
                  maxWidth: { xs: 135, sm: 220 },
                  '& .MuiChip-label': {
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  },
                }}
              />
              <Tooltip title="Log out">
                <IconButton
                  onClick={handleLogout}
                  color="default"
                  size="small"
                  aria-label="Log out"
                >
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                component={RouterLink}
                to="/login"
                size="small"
                color="inherit"
              >
                Log in
              </Button>
              <Button
                component={RouterLink}
                to="/signup"
                size="small"
                variant="contained"
              >
                Sign up
              </Button>
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  )
}

export default TopBar
