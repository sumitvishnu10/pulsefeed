import { Box } from '@mui/material'
import { ACCENT_COLORS, APP_COLUMN_WIDTH } from '../theme.js'
import BottomNav from './BottomNav.jsx'
import TopBar from './TopBar.jsx'

function AppShell({ children }) {
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: APP_COLUMN_WIDTH,
        mx: 'auto',
        minHeight: '100dvh',
        position: 'relative',
        overflowX: 'clip',
        borderLeft: {
          xs: 'none',
          sm: `1px solid ${ACCENT_COLORS.borderLight}`,
        },
        borderRight: {
          xs: 'none',
          sm: `1px solid ${ACCENT_COLORS.borderLight}`,
        },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Fixed to the 420px column instead of background-attachment: fixed for mobile reliability */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '100%',
          maxWidth: APP_COLUMN_WIDTH,
          pointerEvents: 'none',
          zIndex: 0,
          overflow: 'hidden',
          bgcolor: ACCENT_COLORS.background,
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundImage: "url('/bg-light.jpg')",
            backgroundRepeat: 'repeat-y',
            backgroundPosition: 'top center',
            backgroundSize: '100% auto',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            bgcolor: ACCENT_COLORS.backgroundOverlay,
          }}
        />
      </Box>

      <TopBar />

      <Box
        component="main"
        sx={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          px: '12px',
          pt: '12px',
          pb: 'calc(108px + env(safe-area-inset-bottom, 0px))',
          flex: 1,
        }}
      >
        {children}
      </Box>

      <BottomNav />
    </Box>
  )
}

export default AppShell
