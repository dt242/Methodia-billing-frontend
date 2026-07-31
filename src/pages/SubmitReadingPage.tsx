import { useState } from 'react'
import { Card, CardContent, MenuItem, Stack, TextField, Typography } from '@mui/material'
import { api, errorMessage } from '../api'
import { BusyButton, Notice, PageTitle } from '../components/Common'

export function SubmitReadingPage() {
  const [product, setProduct] = useState('GAS'), [dateTime, setDateTime] = useState(new Date().toISOString().slice(0, 16)), [lastReading, setLastReading] = useState(''), [busy, setBusy] = useState(false), [notice, setNotice] = useState<{ text: string; error?: boolean }>({ text: '' })
  async function submit(e: React.FormEvent) {
    e.preventDefault(); const value = Number(lastReading)
    if (!dateTime || !Number.isFinite(value) || value < 0) return setNotice({ text: 'Въведете валидна дата и неотрицателно показание.', error: true })
    setBusy(true)
    try { await api.post('/client/readings', { product, dateTime: new Date(dateTime).toISOString(), lastReading: value }); setLastReading(''); setNotice({ text: 'Самоотчетът е подаден и очаква одобрение.' }) }
    catch (e) { setNotice({ text: errorMessage(e), error: true }) } finally { setBusy(false) }
  }
  return <><PageTitle title="Нов самоотчет" subtitle="Подайте актуалното показание. Администратор ще го прегледа преди фактуриране." /><Card sx={{ maxWidth: 620 }}><CardContent component="form" onSubmit={submit} sx={{ p: 3 }}><Stack spacing={2.5}><TextField select label="Продукт" value={product} onChange={e => setProduct(e.target.value)}><MenuItem value="GAS">Газ</MenuItem><MenuItem value="ELEC">Електроенергия</MenuItem></TextField><TextField type="datetime-local" label="Дата и час" value={dateTime} onChange={e => setDateTime(e.target.value)} InputLabelProps={{ shrink: true }} /><TextField type="number" label="Текущо показание" value={lastReading} onChange={e => setLastReading(e.target.value)} inputProps={{ min: 0, step: '0.001' }} helperText="Стойността трябва да е по-голяма или равна на 0." /><Typography variant="body2" color="text.secondary">След изпращане показанието не може да бъде редактирано от този екран.</Typography><BusyButton busy={busy} type="submit" variant="contained">Подай самоотчет</BusyButton></Stack></CardContent></Card><Notice message={notice.text} severity={notice.error ? 'error' : 'success'} onClose={() => setNotice({ text: '' })} /></>
}
