import { Box, Card, CardContent, Typography } from '@mui/material'
import { ACCENT_COLORS, HEADING_FONT } from '../theme.js'

function EmptyStateCard({
  icon,
  title,
  description,
  iconBg = ACCENT_COLORS.burgundySoftBg,
  iconColor = ACCENT_COLORS.burgundy,
  action = null,
}) {
  return (
    <Card>
      <CardContent
        sx={{
          textAlign: 'center',
          p: '12px',
          py: 4,
          '&:last-child': { pb: 4 },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            bgcolor: iconBg,
            color: iconColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 1.5,
          }}
        >
          {icon}
        </Box>
        <Typography
          variant="subtitle1"
          sx={{ fontFamily: HEADING_FONT, fontWeight: 700 }}
        >
          {title}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.5, fontSize: '14px', maxWidth: 280 }}
        >
          {description}
        </Typography>
        {action && <Box sx={{ mt: 2 }}>{action}</Box>}
      </CardContent>
    </Card>
  )
}

export default EmptyStateCard
