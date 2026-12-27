import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded'
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import FlagRoundedIcon from '@mui/icons-material/FlagRounded'
import InfoRoundedIcon from '@mui/icons-material/InfoRounded'
import LinkRoundedIcon from '@mui/icons-material/LinkRounded'
import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded'
import {
  Box,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import {
  ACCENT_COLORS,
  APP_COLUMN_WIDTH,
  SHAPE_RADII,
  SOFT_SHADOWS,
} from '../../theme.js'

function PostActionSheet({
  open,
  onClose,
  isSaved,
  isOwnPost,
  boostAlreadyActive,
  onToggleSave,
  onOpenDetails,
  onCopyLink,
  onBoost,
  onOpenDelete,
  onOpenReport,
}) {
  return (
    <Drawer
      anchor="bottom"
      open={open}
      onClose={onClose}
      sx={{ zIndex: (theme) => theme.zIndex.modal }}
      slotProps={{
        paper: {
          sx: {
            left: 0,
            right: 0,
            mx: 'auto',
            width: '100%',
            maxWidth: APP_COLUMN_WIDTH,
            borderRadius: `${SHAPE_RADII.card}px ${SHAPE_RADII.card}px 0 0`,
            boxShadow: SOFT_SHADOWS.cardHover,
            pb: 'calc(16px + env(safe-area-inset-bottom, 0px))',
            bgcolor: ACCENT_COLORS.card,
          },
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          pt: 1.25,
          pb: 0.75,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 4,
            borderRadius: 999,
            bgcolor: ACCENT_COLORS.borderSubtle,
          }}
        />
      </Box>

      <List disablePadding sx={{ px: 1 }}>
        <ListItem disablePadding>
          <ListItemButton
            onClick={onToggleSave}
            sx={{
              minHeight: 48,
              borderRadius: `${SHAPE_RADII.input}px`,
              ...(isSaved && {
                bgcolor: ACCENT_COLORS.saveBg,
                border: '1px solid',
                borderColor: ACCENT_COLORS.save,
              }),
            }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: ACCENT_COLORS.save }}>
              {isSaved ? (
                <BookmarkRoundedIcon sx={{ fontSize: 22 }} />
              ) : (
                <BookmarkBorderRoundedIcon sx={{ fontSize: 22 }} />
              )}
            </ListItemIcon>
            <ListItemText
              primary={isSaved ? 'Unsave' : 'Save'}
              slotProps={{
                primary: {
                  fontWeight: 600,
                  fontSize: '14px',
                  color: isSaved ? ACCENT_COLORS.saveText : 'text.primary',
                },
              }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton
            onClick={onOpenDetails}
            sx={{ minHeight: 48, borderRadius: '12px' }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: 'text.primary' }}>
              <InfoRoundedIcon sx={{ fontSize: 22 }} />
            </ListItemIcon>
            <ListItemText
              primary="Post details"
              slotProps={{ primary: { fontWeight: 600, fontSize: '14px' } }}
            />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton
            onClick={onCopyLink}
            sx={{ minHeight: 48, borderRadius: '12px' }}
          >
            <ListItemIcon sx={{ minWidth: 40, color: 'text.primary' }}>
              <LinkRoundedIcon sx={{ fontSize: 22 }} />
            </ListItemIcon>
            <ListItemText
              primary="Copy link"
              slotProps={{ primary: { fontWeight: 600, fontSize: '14px' } }}
            />
          </ListItemButton>
        </ListItem>

        <Divider sx={{ my: 0.75 }} />

        {isOwnPost ? (
          <>
            <ListItem disablePadding>
              <ListItemButton
                onClick={onBoost}
                disabled={boostAlreadyActive}
                sx={{
                  minHeight: 48,
                  borderRadius: '12px',
                  ...(boostAlreadyActive && {
                    bgcolor: ACCENT_COLORS.boostBg,
                    border: '1px solid',
                    borderColor: ACCENT_COLORS.boost,
                  }),
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: ACCENT_COLORS.boost }}>
                  <RocketLaunchRoundedIcon sx={{ fontSize: 22 }} />
                </ListItemIcon>
                <ListItemText
                  primary={boostAlreadyActive ? 'Boosted (active)' : 'Boost'}
                  slotProps={{
                    primary: {
                      fontWeight: 600,
                      fontSize: '14px',
                      color: boostAlreadyActive
                        ? ACCENT_COLORS.boostText
                        : 'text.primary',
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>

            <ListItem disablePadding>
              <ListItemButton
                onClick={onOpenDelete}
                sx={{
                  minHeight: 48,
                  borderRadius: '12px',
                  color: 'error.main',
                }}
              >
                <ListItemIcon sx={{ minWidth: 40, color: 'error.main' }}>
                  <DeleteOutlineRoundedIcon sx={{ fontSize: 22 }} />
                </ListItemIcon>
                <ListItemText
                  primary="Delete"
                  slotProps={{
                    primary: { fontWeight: 600, fontSize: '14px' },
                  }}
                />
              </ListItemButton>
            </ListItem>
          </>
        ) : (
          <ListItem disablePadding>
            <ListItemButton
              onClick={onOpenReport}
              sx={{
                minHeight: 48,
                borderRadius: '12px',
                color: 'error.main',
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'error.main' }}>
                <FlagRoundedIcon sx={{ fontSize: 22 }} />
              </ListItemIcon>
              <ListItemText
                primary="Report"
                slotProps={{
                  primary: { fontWeight: 600, fontSize: '14px' },
                }}
              />
            </ListItemButton>
          </ListItem>
        )}
      </List>
    </Drawer>
  )
}

export default PostActionSheet
