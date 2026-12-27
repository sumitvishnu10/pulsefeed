import { Box, Typography } from '@mui/material'
import { ACCENT_COLORS, HEADING_FONT } from '../theme.js'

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
          fontFamily: HEADING_FONT,
          fontWeight: 700,
          fontSize: '15px',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          color: ACCENT_COLORS.burgundy,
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
