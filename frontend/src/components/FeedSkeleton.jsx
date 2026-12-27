import { Box, Card, CardContent, Skeleton, Stack } from '@mui/material'

import { SHAPE_RADII } from '../theme.js'

function FeedSkeleton({ count = 3 }) {
  return (
    <Stack spacing={1.5}>
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index}>
          <CardContent sx={{ p: '12px', '&:last-child': { pb: '12px' } }}>
            <Stack spacing={1.25}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Skeleton variant="circular" width={36} height={36} />
                <Box sx={{ flex: 1 }}>
                  <Skeleton variant="text" width={110} height={20} />
                  <Skeleton variant="text" width={65} height={15} />
                </Box>
              </Box>
              <Skeleton variant="text" width="95%" />
              <Skeleton variant="text" width="70%" />
              <Skeleton
                variant="rectangular"
                height={160}
                sx={{ borderRadius: `${SHAPE_RADII.image}px` }}
              />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  )
}

export default FeedSkeleton
