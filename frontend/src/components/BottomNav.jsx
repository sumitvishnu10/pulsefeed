import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import {
  BottomNavigation,
  BottomNavigationAction,
  Container,
  Paper,
} from '@mui/material'

function BottomNav({ value = 0, onChange }) {
  return (
    <Paper
      elevation={0}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        borderTop: '1px solid',
        borderColor: 'divider',
        bgcolor: 'rgba(255, 255, 255, 0.94)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <Container maxWidth="sm" disableGutters>
        <BottomNavigation
          showLabels
          value={value}
          onChange={(_event, newValue) => onChange?.(newValue)}
          sx={{
            bgcolor: 'transparent',
            height: 60,
            '& .MuiBottomNavigationAction-root': {
              minWidth: 0,
              py: 0.75,
            },
          }}
        >
          <BottomNavigationAction label="Feed" icon={<HomeRoundedIcon />} />
          <BottomNavigationAction
            label="Create"
            icon={<AddCircleOutlineRoundedIcon />}
          />
          <BottomNavigationAction
            label="Profile"
            icon={<PersonRoundedIcon />}
          />
        </BottomNavigation>
      </Container>
    </Paper>
  )
}

export default BottomNav
