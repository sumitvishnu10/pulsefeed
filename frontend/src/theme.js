import { createTheme } from '@mui/material/styles'

export const APP_COLUMN_WIDTH = 420

export const SHAPE_RADII = {
  card: 20,
  image: 20,
  input: 16,
  profileBottom: 32,
  pill: 999,
}

export const BODY_FONT =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"

export const AUTH_GRADIENT =
  'linear-gradient(180deg, #14093A 0%, #261A66 44%, #EF5F18 100%)'

export const PROFILE_HEADER_GRADIENT =
  'linear-gradient(160deg, #14093A 0%, #261A66 65%, #3A2A88 100%)'

export const ACCENT_COLORS = {
  background: '#F6F5FB',
  card: '#FFFFFF',
  indigo: '#261A66',
  darkIndigo: '#14093A',
  secondary: '#5F5A80',
  orange: '#EF5F18',
  orangeHover: '#D95312',
  orangeSoftBg: 'rgba(239, 95, 24, 0.12)',
  orangeText: '#B4440D',
  indigoSoftBg: 'rgba(38, 26, 102, 0.08)',
  pillTrack: '#ECEAF6',
  borderSubtle: '#E6E3F2',
  borderStrong: '#CFC9E6',
  like: '#EF5F18',
  likeBg: 'rgba(239, 95, 24, 0.12)',
  likeText: '#B4440D',
  comment: '#5F5A80',
  commentBg: '#ECEAF6',
  save: '#EF5F18',
  saveBg: 'rgba(239, 95, 24, 0.12)',
  saveText: '#B4440D',
  boost: '#EF5F18',
  boostBg: 'rgba(239, 95, 24, 0.12)',
  boostText: '#14093A',
  surfaceMuted: '#F3F1FA',
  overlayDark: 'rgba(20, 9, 58, 0.78)',
  overlayDarkHover: 'rgba(20, 9, 58, 0.92)',
  statRowBg: 'rgba(20, 9, 58, 0.42)',
  statDivider: 'rgba(246, 245, 251, 0.28)',
  white: '#FFFFFF',
}

export const SOFT_SHADOWS = {
  card: '0 4px 16px rgba(38, 26, 102, 0.05)',
  cardHover: '0 8px 24px rgba(38, 26, 102, 0.09)',
  topBar: '0 2px 10px rgba(38, 26, 102, 0.04)',
  panel: '0 8px 24px rgba(20, 9, 58, 0.22)',
  nav: '0 8px 24px rgba(38, 26, 102, 0.10)',
  segmented: '0 2px 8px rgba(38, 26, 102, 0.04)',
  orangeButton: '0 4px 12px rgba(239, 95, 24, 0.24)',
}

export const AVATAR_PALETTE = [ACCENT_COLORS.indigo]

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#EF5F18',
      dark: '#D95312',
      light: '#FF8547',
      contrastText: '#14093A',
    },
    secondary: {
      main: '#261A66',
      dark: '#14093A',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#F6F5FB',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#261A66',
      secondary: '#5F5A80',
    },
    divider: '#E6E3F2',
  },
  shape: {
    borderRadius: SHAPE_RADII.card,
  },
  typography: {
    fontFamily: BODY_FONT,
    h4: { fontWeight: 800 },
    h5: { fontWeight: 800 },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 700 },
    body1: {
      fontSize: '0.875rem',
    },
    button: {
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  components: {
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          border: `1px solid ${ACCENT_COLORS.borderSubtle}`,
          boxShadow: SOFT_SHADOWS.card,
          borderRadius: SHAPE_RADII.card,
          transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
          '@media (hover: hover)': {
            '&:hover': {
              borderColor: ACCENT_COLORS.borderStrong,
              boxShadow: SOFT_SHADOWS.cardHover,
            },
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#FFFFFF',
          border: `1px solid ${ACCENT_COLORS.borderSubtle}`,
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
          backgroundColor: ACCENT_COLORS.orange,
          color: ACCENT_COLORS.darkIndigo,
          '&:hover': {
            backgroundColor: ACCENT_COLORS.orangeHover,
          },
        },
        outlinedPrimary: {
          borderColor: ACCENT_COLORS.borderSubtle,
          color: ACCENT_COLORS.indigo,
          '&:hover': {
            borderColor: ACCENT_COLORS.indigo,
            backgroundColor: ACCENT_COLORS.indigoSoftBg,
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
          backgroundColor: '#FFFFFF',
          '& fieldset': {
            borderColor: ACCENT_COLORS.borderSubtle,
          },
          '&:hover fieldset': {
            borderColor: ACCENT_COLORS.borderStrong,
          },
          '&.Mui-focused fieldset': {
            borderColor: ACCENT_COLORS.indigo,
          },
        },
      },
    },
  },
})

export default theme
