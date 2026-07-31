import { useState } from 'react'
import { Alert, Card, CardContent, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { PauseRounded, PlayArrowRounded, ReplayRounded, RestartAltRounded } from '@mui/icons-material'
import { api, errorMessage } from '../api'
import { BusyButton, Notice, PageTitle } from '../components/Common'

export function BillingRunPage() {
  const now = new Date(), [month, setMonth] = useState(now.getMonth() + 1), [year, setYear] = useState(now.getFullYear()), [busy, setBusy] = useState<'start' | 'pause' | 'resume' | 'restart'>(), [notice, setNotice] = useState<{ text: string; error?: boolean }>({ text: '' })
  async function action(type: 'start' | 'pause' | 'resume' | 'restart') {
    setBusy(type)
    try {
      if (type === 'start' || type === 'restart') await api.post(`/admin/billing-run/${type}`, null, { params: { month, year } })
      else await api.post(`/admin/billing-run/${type}`)
      const messages = {
        start: `Фактурирането за ${String(month).padStart(2, '0')}.${year} е стартирано във фонов режим.`,
        pause: 'Заявката за пауза е приета. Процесът ще спре след текущия клиент.',
        resume: 'Фактурирането е възобновено.',
        restart: `Фактурирането за ${String(month).padStart(2, '0')}.${year} е рестартирано.`,
      }
      setNotice({ text: messages[type] })
    } catch (e) { setNotice({ text: errorMessage(e), error: true }) } finally { setBusy(undefined) }
  }
  return <><PageTitle title="Billing Run" subtitle="Стартиране и управление на месечното фактуриране." /><Card sx={{ maxWidth: 780 }}><CardContent sx={{ p: 3 }}><Stack spacing={2.5}><Alert severity="info">Изчисленията се изпълняват асинхронно. Можете да продължите работа след стартиране.</Alert><Typography variant="h6">Период на фактуриране</Typography><Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}><TextField select fullWidth label="Месец" value={month} onChange={e => setMonth(Number(e.target.value))}>{Array.from({ length: 12 }, (_, i) => <MenuItem value={i + 1} key={i}>{new Intl.DateTimeFormat('bg', { month: 'long' }).format(new Date(2026, i, 1))}</MenuItem>)}</TextField><TextField fullWidth type="number" label="Година" value={year} onChange={e => setYear(Number(e.target.value))} inputProps={{ min: 2000, max: 2100 }} /></Stack><Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap"><BusyButton busy={busy === 'start'} variant="contained" startIcon={<PlayArrowRounded />} onClick={() => action('start')}>Стартирай</BusyButton><BusyButton busy={busy === 'pause'} variant="outlined" color="warning" startIcon={<PauseRounded />} onClick={() => action('pause')}>Пауза</BusyButton><BusyButton busy={busy === 'resume'} variant="outlined" startIcon={<ReplayRounded />} onClick={() => action('resume')}>Възобнови</BusyButton><BusyButton busy={busy === 'restart'} variant="outlined" color="error" startIcon={<RestartAltRounded />} onClick={() => action('restart')}>Рестартирай</BusyButton></Stack></Stack></CardContent></Card><Notice message={notice.text} severity={notice.error ? 'error' : 'success'} onClose={() => setNotice({ text: '' })} /></>
}
