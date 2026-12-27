import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import { Box, Button, Stack, Typography } from '@mui/material'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import CreatePostCard from '../components/CreatePostCard.jsx'
import { ACCENT_COLORS, SOFT_SHADOWS } from '../theme.js'

function CreatePost() {
  const navigate = useNavigate()

  return (
    <AppShell>
      <Stack spacing={1.5}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Button
            component={RouterLink}
            to="/"
            startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 18 }} />}
            sx={{
              bgcolor: ACCENT_COLORS.card,
              boxShadow: SOFT_SHADOWS.card,
              px: 2,
              minHeight: 44,
            }}
          >
            Back to Feed
          </Button>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            Share with everyone
          </Typography>
        </Box>

        <CreatePostCard autoFocus onPostCreated={() => navigate('/')} />
      </Stack>
    </AppShell>
  )
}

export default CreatePost
