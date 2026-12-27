import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Typography,
} from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

function NotFound() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="xs">
        <Card sx={{ textAlign: 'center', p: 2 }}>
          <CardContent>
            <Typography variant="overline" color="primary" fontWeight={700}>
              404
            </Typography>
            <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
              Page not found
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1, mb: 3 }}
            >
              The page you are looking for does not exist.
            </Typography>
            <Button component={RouterLink} to="/" variant="contained">
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </Container>
    </Box>
  )
}

export default NotFound
