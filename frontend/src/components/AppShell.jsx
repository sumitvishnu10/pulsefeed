import { Box } from '@mui/material'
import {
  ACCENT_COLORS,
  APP_COLUMN_WIDTH,
  AUTH_GRADIENT,
  SOFT_SHADOWS,
} from '../theme.js'
import BottomNav from './BottomNav.jsx'
import TopBar from './TopBar.jsx'

function AppShell({ children, authMode = false }) {
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: APP_COLUMN_WIDTH,
        mx: 'auto',
        minHeight: '100dvh',
        position: 'relative',
        overflowX: 'clip',
        ...(authMode
          ? { background: AUTH_GRADIENT }
          : { bgcolor: ACCENT_COLORS.background }),
        boxShadow: { xs: 'none', sm: SOFT_SHADOWS.card },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {!authMode && <TopBar />}

      <Box
        component="main"
        sx={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          px: authMode ? '20px' : '12px',
          pt: authMode ? '24px' : '12px',
          pb: authMode
            ? '32px'
            : 'calc(108px + env(safe-area-inset-bottom, 0px))',
          flex: 1,
          ...(authMode && {
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }),
        }}
      >
        {children}
      </Box>

      {!authMode && <BottomNav />}
    </Box>
  )
}

export default AppShell
