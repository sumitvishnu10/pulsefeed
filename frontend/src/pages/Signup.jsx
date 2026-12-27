import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded'
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell.jsx'
import BrandLogo from '../components/BrandLogo.jsx'
import { useAuth } from '../context/useAuth.js'
import { BLUE_GRADIENT } from '../theme.js'

function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()

    if (trimmedUsername.length < 3) {
      setError('Username must be at least 3 characters.')
      return
    }
    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setSubmitting(true)
    try {
      await signup({
        username: trimmedUsername,
        email: trimmedEmail,
        password,
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Unable to create account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppShell>
      <Box sx={{ py: 1.5 }}>
        <Card>
          <CardContent sx={{ p: '12px', py: 2.5, '&:last-child': { pb: 2.5 } }}>
            <Stack
              spacing={2}
              component="form"
              onSubmit={handleSubmit}
              noValidate
            >
              <Box sx={{ textAlign: 'center' }}>
                <BrandLogo size={32} />
                <Typography variant="h6" sx={{ mt: 1.5, fontWeight: 800 }}>
                  Create your account
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5, fontSize: '14px' }}
                >
                  Join PulseFeed and start sharing updates
                </Typography>
              </Box>

              {error && <Alert severity="error">{error}</Alert>}

              <TextField
                label="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                helperText="3-30 characters (letters, numbers, _, ., -)"
                required
                fullWidth
              />

              <TextField
                label="Email address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                fullWidth
              />

              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                helperText="At least 6 characters"
                required
                fullWidth
                slotProps={{
                  input: {
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword((prev) => !prev)}
                          edge="end"
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                          sx={{ width: 44, height: 44 }}
                        >
                          {showPassword ? (
                            <VisibilityOffRoundedIcon sx={{ fontSize: 20 }} />
                          ) : (
                            <VisibilityRoundedIcon sx={{ fontSize: 20 }} />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Button
                type="submit"
                variant="contained"
                disabled={submitting}
                fullWidth
                sx={{
                  minHeight: 44,
                  background: BLUE_GRADIENT,
                  boxShadow: '0 6px 16px rgba(37, 99, 235, 0.25)',
                }}
              >
                {submitting ? 'Creating account...' : 'Sign up'}
              </Button>

              <Typography
                variant="body2"
                color="text.secondary"
                textAlign="center"
                sx={{ fontSize: '14px' }}
              >
                Already have an account?{' '}
                <Link
                  component={RouterLink}
                  to="/login"
                  underline="hover"
                  fontWeight={600}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    minHeight: 44,
                  }}
                >
                  Log in
                </Link>
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </AppShell>
  )
}

export default Signup
