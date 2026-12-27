import { Box, Typography } from '@mui/material'

function BrandLogo({ size = 30, showText = true }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        component="svg"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 36 36"
        fill="none"
        sx={{ width: size, height: size, flexShrink: 0 }}
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="10" fill="#2563EB" />
        <path
          d="M8 19h4.5l2.5-6 4 12 2.5-6H28"
          stroke="#FFFFFF"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Box>
      {showText && (
        <Typography
          variant="h6"
          component="span"
          sx={{
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: 'text.primary',
          }}
        >
          PulseFeed
        </Typography>
      )}
    </Box>
  )
}

export default BrandLogo
