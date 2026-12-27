import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import { Box, Button, Card, CardContent, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import { BLUE_GRADIENT } from '../theme.js'

function NotFound() {
  return (
    <AppShell>
      <Box sx={{ py: 3 }}>
        <Card sx={{ textAlign: 'center' }}>
          <CardContent sx={{ p: '12px', py: 4, '&:last-child': { pb: 4 } }}>
            <Typography variant="overline" color="primary" fontWeight={800}>
              404
            </Typography>
            <Typography variant="h6" fontWeight={800} sx={{ mt: 0.5 }}>
              Page not found
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1, mb: 3, fontSize: '14px' }}
            >
              The page you are looking for does not exist.
            </Typography>
            <Button
              component={RouterLink}
              to="/"
              variant="contained"
              startIcon={<HomeRoundedIcon sx={{ fontSize: 18 }} />}
              sx={{
                background: BLUE_GRADIENT,
                boxShadow: 'none',
                px: 3,
                minHeight: 44,
              }}
            >
              Back to Feed
            </Button>
          </CardContent>
        </Card>
      </Box>
    </AppShell>
  )
}

export default NotFound
