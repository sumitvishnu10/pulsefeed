import { createTheme } from '@mui/material/styles'

export const APP_COLUMN_WIDTH = 420

export const SHAPE_RADII = {
  card: 20,
  image: 20,
  input: 16,
  profileBottom: 32,
  pill: 999,
}

export const HEADING_FONT = "'Oswald', 'Inter', sans-serif"
export const BODY_FONT =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"

export const ACCENT_COLORS = {
  background: '#F6EDE3',
  backgroundOverlay: 'rgba(246, 237, 227, 0.6)',
  card: '#FBF6EF',
  burgundy: '#6E1F33',
  darkBurgundy: '#4A1222',
  cream: '#F6EDE3',
  textPrimary: '#231A18',
  textSecondary: '#6A5853',
  softPink: '#EBC4C0',
  softPinkBg: 'rgba(235, 196, 192, 0.42)',
  burgundySoftBg: 'rgba(110, 31, 51, 0.09)',
  borderSubtle: 'rgba(110, 31, 51, 0.18)',
  borderLight: 'rgba(110, 31, 51, 0.12)',
  borderStrong: 'rgba(110, 31, 51, 0.36)',
  like: '#6E1F33',
  likeBg: '#EBC4C0',
  likeText: '#4A1222',
  comment: '#6E1F33',
  commentBg: 'rgba(235, 196, 192, 0.35)',
  save: '#6E1F33',
  saveBg: '#EBC4C0',
  saveText: '#4A1222',
  boost: '#6E1F33',
  boostBg: '#EBC4C0',
  boostText: '#4A1222',
  surfaceMuted: '#EFE4D8',
  overlayDark: 'rgba(35, 26, 24, 0.78)',
  overlayDarkHover: 'rgba(74, 18, 34, 0.92)',
  statRowBg: 'rgba(74, 18, 34, 0.56)',
  statDivider: 'rgba(235, 196, 192, 0.28)',
  navInactive: 'rgba(246, 237, 227, 0.78)',
}

export const SOFT_SHADOWS = {
  card: '0 4px 18px rgba(35, 26, 24, 0.06)',
  cardHover: '0 8px 24px rgba(35, 26, 24, 0.09)',
  topBar: '0 2px 12px rgba(35, 26, 24, 0.05)',
  panel: '0 8px 24px rgba(74, 18, 34, 0.18)',
  nav: '0 10px 28px rgba(74, 18, 34, 0.26)',
  segmented: '0 2px 10px rgba(35, 26, 24, 0.05)',
}

export const BURGUNDY_CONCENTRIC_PANEL = {
  backgroundColor: ACCENT_COLORS.burgundy,
  color: ACCENT_COLORS.cream,
  backgroundImage:
    "linear-gradient(rgba(110, 31, 51, 0.68), rgba(110, 31, 51, 0.74)), url('/bg-burgundy.jpg')",
  backgroundRepeat: 'repeat-y',
  backgroundPosition: 'top center',
  backgroundSize: '100% auto',
}

export const BURGUNDY_PANEL_FIELD_SX = {
  '& .MuiOutlinedInput-root': {
    bgcolor: ACCENT_COLORS.card,
    color: ACCENT_COLORS.textPrimary,
    borderRadius: `${SHAPE_RADII.input}px`,
    '& fieldset': {
      borderColor: ACCENT_COLORS.softPink,
    },
    '&:hover fieldset': {
      borderColor: ACCENT_COLORS.cream,
    },
    '&.Mui-focused fieldset': {
      borderColor: ACCENT_COLORS.cream,
    },
  },
  '& .MuiInputLabel-root': {
    color: ACCENT_COLORS.textSecondary,
    bgcolor: ACCENT_COLORS.card,
    px: 0.75,
    borderRadius: '6px',
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: ACCENT_COLORS.burgundy,
    fontWeight: 700,
  },
  '& .MuiFormHelperText-root': {
    color: ACCENT_COLORS.softPink,
  },
}

export const AVATAR_PALETTE = [
  '#6E1F33', // Burgundy
  '#4A1222', // Dark Burgundy
  '#8B2D45', // Wine
  '#7C2D12', // Terracotta
  '#5C3A21', // Espresso
  '#7E2239', // Deep Rose
  '#4F352E', // Cocoa
  '#231A18', // Charcoal Ink
]

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#6E1F33',
      dark: '#4A1222',
      light: '#EBC4C0',
      contrastText: '#F6EDE3',
    },
    secondary: {
      main: '#4A1222',
      contrastText: '#F6EDE3',
    },
    background: {
      default: '#F6EDE3',
      paper: '#FBF6EF',
    },
    text: {
      primary: '#231A18',
      secondary: '#6A5853',
    },
    divider: 'rgba(110, 31, 51, 0.16)',
  },
  shape: {
    borderRadius: SHAPE_RADII.card,
  },
  typography: {
    fontFamily: BODY_FONT,
    h4: { fontFamily: HEADING_FONT, fontWeight: 700 },
    h5: { fontFamily: HEADING_FONT, fontWeight: 700 },
    h6: { fontFamily: HEADING_FONT, fontWeight: 700 },
    subtitle1: { fontFamily: HEADING_FONT, fontWeight: 700 },
    body1: {
      fontSize: '0.875rem',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
  components: {
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: '#FBF6EF',
          border: 'none',
          boxShadow: SOFT_SHADOWS.card,
          borderRadius: SHAPE_RADII.card,
          transition: 'box-shadow 0.2s ease, transform 0.2s ease',
          '@media (hover: hover)': {
            '&:hover': {
              boxShadow: SOFT_SHADOWS.cardHover,
            },
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#FBF6EF',
          border: 'none',
          boxShadow: SOFT_SHADOWS.cardHover,
          borderRadius: SHAPE_RADII.card,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: SHAPE_RADII.pill,
          minHeight: 44,
          boxShadow: 'none',
          transition:
            'transform 0.14s ease, background-color 0.18s ease, border-color 0.18s ease',
          '&:hover': {
            boxShadow: 'none',
          },
          '&:active': {
            transform: 'scale(0.97)',
          },
        },
        containedPrimary: {
          backgroundColor: '#6E1F33',
          color: '#F6EDE3',
          '&:hover': {
            backgroundColor: '#4A1222',
          },
        },
        outlinedPrimary: {
          borderColor: 'rgba(110, 31, 51, 0.3)',
          color: '#6E1F33',
          '&:hover': {
            borderColor: '#6E1F33',
            backgroundColor: 'rgba(110, 31, 51, 0.06)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: 44,
          minHeight: 44,
          transition: 'transform 0.14s ease, background-color 0.18s ease',
          '&:active': {
            transform: 'scale(0.94)',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: SHAPE_RADII.input,
          backgroundColor: '#FBF6EF',
        },
      },
    },
  },
})

export default theme
