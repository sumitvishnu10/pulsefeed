import { Box } from '@mui/material'
import BottomNav from './BottomNav.jsx'
import TopBar from './TopBar.jsx'

function AppShell({ children }) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <TopBar />

      <Box
        component="main"
        sx={{
          width: '100%',
          maxWidth: 420,
          mx: 'auto',
          px: '12px',
          pt: '12px',
          pb: '92px',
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
