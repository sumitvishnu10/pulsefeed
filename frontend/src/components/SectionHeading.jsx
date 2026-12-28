import { Box, Typography } from '@mui/material'
import { ACCENT_COLORS } from '../theme.js'

function SectionHeading({ title, right = null }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
      }}
    >
      <Typography
        variant="subtitle1"
        component="h2"
        sx={{
          fontWeight: 700,
          fontSize: '14px',
          color: ACCENT_COLORS.indigo,
          lineHeight: 1.2,
          flexShrink: 0,
        }}
      >
        {title}
      </Typography>
      <Box
        aria-hidden="true"
        sx={{
          flex: 1,
          height: '1px',
          bgcolor: ACCENT_COLORS.borderSubtle,
        }}
      />
      {right}
    </Box>
  )
}

export default SectionHeading
