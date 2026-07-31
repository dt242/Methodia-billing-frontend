import { useState } from 'react'
import { Box, Card, CardContent, Container, InputAdornment, TextField, Typography } from '@mui/material'
import { LockRounded, PersonRounded } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { errorMessage } from '../api'
import { BusyButton, Notice } from '../components/Common'

export function LoginPage() {
  const [reference, setReference] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!reference.trim() || !password) return setError('Попълнете референтен номер и парола.')
    setBusy(true)
    try { const role = await login(reference.trim(), password); navigate(role === 'ADMIN' ? '/admin' : '/client') }
    catch (e) { setError(errorMessage(e)) } finally { setBusy(false) }
  }
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2, background: 'radial-gradient(circle at 10% 10%, #d9f0f3 0, transparent 36%), linear-gradient(135deg,#f8fbfd,#eef4f7)' }}>
      <Container maxWidth="xs"><Box sx={{ textAlign: 'center', mb: 3 }}><Box sx={{ width: 58, height: 58, borderRadius: 3, bgcolor: 'primary.main', color: 'white', display: 'grid', placeItems: 'center', mx: 'auto', fontSize: 28, fontWeight: 900 }}>M</Box><Typography variant="h4" sx={{ mt: 2 }}>Добре дошли</Typography><Typography color="text.secondary">Влезте в портала за фактуриране</Typography></Box>
        <Card><CardContent component="form" onSubmit={submit} sx={{ p: 3.5 }}>
          <TextField fullWidth label="Референтен номер" value={reference} onChange={e => setReference(e.target.value)} autoFocus autoComplete="username" InputProps={{ startAdornment: <InputAdornment position="start"><PersonRounded /></InputAdornment> }} />
          <TextField fullWidth type="password" label="Парола" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" sx={{ mt: 2 }} InputProps={{ startAdornment: <InputAdornment position="start"><LockRounded /></InputAdornment> }} />
          <BusyButton busy={busy} type="submit" fullWidth variant="contained" size="large" sx={{ mt: 3 }}>Вход</BusyButton>
          <Typography variant="caption" color="text.secondary" display="block" textAlign="center" sx={{ mt: 2 }}>Тестов администратор: ADMIN-1 / admin123</Typography>
        </CardContent></Card>
      </Container><Notice message={error} severity="error" onClose={() => setError('')} />
    </Box>
  )
}
