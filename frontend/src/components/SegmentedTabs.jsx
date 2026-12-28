import { Box, ButtonBase } from '@mui/material'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { ACCENT_COLORS, SHAPE_RADII, SOFT_SHADOWS } from '../theme.js'

function SegmentedTabs({ tabs, value, onChange, fullWidth = false }) {
  const scrollRef = useRef(null)
  const tabRefs = useRef([])
  const pillRef = useRef(null)

  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.key === value)
  )

  function syncIndicator(scrollActiveIntoView = false) {
    const activeButton = tabRefs.current[activeIndex]
    const pill = pillRef.current
    if (!activeButton || !pill) return

    pill.style.width = `${activeButton.offsetWidth}px`
    pill.style.transform = `translateX(${activeButton.offsetLeft - 4}px)`

    if (scrollActiveIntoView && scrollRef.current && !fullWidth) {
      activeButton.scrollIntoView({
        behavior: 'smooth',
        inline: 'nearest',
        block: 'nearest',
      })
    }
  }

  useLayoutEffect(() => {
    syncIndicator(true)
  })

  useEffect(() => {
    function handleResize() {
      syncIndicator(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  })

  return (
    <Box
      ref={scrollRef}
      sx={{
        flex: 1,
        minWidth: 0,
        position: 'relative',
        display: fullWidth ? 'grid' : 'flex',
        ...(fullWidth && {
          gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))`,
        }),
        alignItems: 'center',
        overflowX: fullWidth ? 'hidden' : 'auto',
        bgcolor: ACCENT_COLORS.pillTrack,
        border: `1px solid ${ACCENT_COLORS.borderSubtle}`,
        borderRadius: SHAPE_RADII.pill,
        p: '4px',
        boxShadow: SOFT_SHADOWS.segmented,
        scrollbarWidth: 'none',
        '&::-webkit-scrollbar': { display: 'none' },
      }}
    >
      <Box
        ref={pillRef}
        aria-hidden="true"
        sx={{
          position: 'absolute',
          top: 4,
          bottom: 4,
          left: 4,
          width: 0,
          borderRadius: SHAPE_RADII.pill,
          bgcolor: ACCENT_COLORS.indigo,
          transition:
            'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), width 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      {tabs.map((tab, index) => {
        const selected = tab.key === value
        return (
          <ButtonBase
            key={tab.key}
            ref={(el) => {
              tabRefs.current[index] = el
            }}
            type="button"
            onClick={() => onChange(tab.key)}
            aria-pressed={selected}
            sx={{
              position: 'relative',
              zIndex: 1,
              borderRadius: SHAPE_RADII.pill,
              minHeight: 44,
              px: fullWidth ? 0.75 : 1.75,
              gap: 0.5,
              fontSize: fullWidth ? '11.5px' : '12.5px',
              fontWeight: selected ? 700 : 600,
              whiteSpace: 'nowrap',
              flexShrink: 0,
              color: selected ? ACCENT_COLORS.white : ACCENT_COLORS.secondary,
              transition: 'color 0.2s ease',
            }}
          >
            {tab.icon}
            <Box
              component="span"
              sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}
            >
              {tab.label}
            </Box>
          </ButtonBase>
        )
      })}
    </Box>
  )
}

export default SegmentedTabs
