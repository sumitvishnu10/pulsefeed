import { Typography } from '@mui/material'
import { ACCENT_COLORS } from '../theme.js'

function BrandLogo({ fontSize = '1.35rem', invert = false }) {
  return (
    <Typography
      variant="h6"
      component="span"
      sx={{
        fontSize,
        fontWeight: 800,
        fontStyle: 'italic',
        letterSpacing: '-0.025em',
        color: invert ? ACCENT_COLORS.white : ACCENT_COLORS.orange,
        lineHeight: 1.1,
        userSelect: 'none',
      }}
    >
      PulseFeed
    </Typography>
  )
}

export default BrandLogo
