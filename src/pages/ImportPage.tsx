import { useRef, useState } from 'react'
import { Box, Card, CardContent, Chip, Grid, TextField, Typography } from '@mui/material'
import { CloudUploadRounded, InsertDriveFileRounded } from '@mui/icons-material'
import { api, errorMessage } from '../api'
import { BusyButton, Notice, PageTitle } from '../components/Common'

type Kind = 'users' | 'readings' | 'prices'
const config: Record<Kind, { title: string; text: string }> = {
  users: { title: 'Клиентски данни', text: 'CSV файл с клиентите и техните референтни номера.' },
  readings: { title: 'Показания', text: 'CSV файл с отчетени стойности за потребление.' },
  prices: { title: 'Ценова листа', text: 'CSV файл с тарифи за избраната ценова листа.' },
}

function ImportCard({ kind }: { kind: Kind }) {
  const input = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File>()
  const [priceListId, setPriceListId] = useState('1')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>({ text: '' })
  async function upload() {
    if (!file) return setNotice({ text: 'Първо изберете CSV файл.', error: true })
    if (kind === 'prices' && (!Number.isInteger(Number(priceListId)) || Number(priceListId) <= 0)) return setNotice({ text: 'Price List ID трябва да е положително цяло число.', error: true })
    const body = new FormData(); body.append('file', file); if (kind === 'prices') body.append('priceListId', priceListId)
    setBusy(true)
    try {
      await api.post(`/admin/import/${kind}`, body)
      setNotice({ text: `${config[kind].title}: импортът приключи успешно.` }); setFile(undefined); if (input.current) input.current.value = ''
    } catch (e) { setNotice({ text: errorMessage(e), error: true }) } finally { setBusy(false) }
  }
  return <Grid size={{ xs: 12, lg: 4 }}><Card sx={{ height: '100%' }}><CardContent sx={{ p: 3 }}><Typography variant="h6">{config[kind].title}</Typography><Typography color="text.secondary" sx={{ minHeight: 48, mt: 1 }}>{config[kind].text}</Typography>
    <Box onClick={() => input.current?.click()} sx={{ cursor: 'pointer', border: '1.5px dashed', borderColor: file ? 'primary.main' : '#b8c7d1', bgcolor: file ? 'primary.light' : '#f8fafc', borderRadius: 3, p: 3, textAlign: 'center', my: 2.5 }}>
      {file ? <><InsertDriveFileRounded color="primary" /><Typography fontWeight={700} noWrap>{file.name}</Typography><Chip size="small" label={`${Math.ceil(file.size / 1024)} KB`} sx={{ mt: 1 }} /></> : <><CloudUploadRounded color="primary" /><Typography fontWeight={700}>Изберете CSV файл</Typography><Typography variant="caption" color="text.secondary">или го пуснете тук</Typography></>}
      <input ref={input} hidden type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={e => setFile(e.target.files?.[0])} />
    </Box>
    {kind === 'prices' && <TextField fullWidth label="Price List ID" type="number" value={priceListId} onChange={e => setPriceListId(e.target.value)} inputProps={{ min: 1 }} sx={{ mb: 2 }} />}
    <BusyButton busy={busy} fullWidth variant="contained" onClick={upload}>Импортирай</BusyButton>
    <Notice message={notice.text} severity={notice.error ? 'error' : 'success'} onClose={() => setNotice({ text: '' })} />
  </CardContent></Card></Grid>
}
export function ImportPage() { return <><PageTitle title="Импорт на данни" subtitle="Файлът се валидира от сървъра преди запис. При грешка ще видите точната причина." /><Grid container spacing={2}>{(['users', 'readings', 'prices'] as Kind[]).map(k => <ImportCard kind={k} key={k} />)}</Grid></> }
