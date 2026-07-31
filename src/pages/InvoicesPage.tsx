import { useEffect, useMemo, useState } from 'react'
import { Button, Card, Chip, CircularProgress, InputAdornment, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip } from '@mui/material'
import { DownloadRounded, RefreshRounded, SearchRounded, WarningAmberRounded } from '@mui/icons-material'
import { api, errorMessage, valueOf } from '../api'
import { Empty, Notice, PageTitle } from '../components/Common'
import { useAuth } from '../auth'

type Row = Record<string, unknown>
export function InvoicesPage() {
  const { auth } = useAuth()
  const [rows, setRows] = useState<Row[]>([]), [query, setQuery] = useState(''), [busy, setBusy] = useState(true), [downloading, setDownloading] = useState<unknown>(), [notice, setNotice] = useState<{ text: string; error?: boolean }>({ text: '' })
  async function load() {
    setBusy(true)
    try {
      const { data } = await api.get<Row[] | { content?: Row[] }>(auth?.role === 'CLIENT' ? '/client/portal/invoices' : '/invoices', auth?.role === 'ADMIN' ? { params: { size: 100 } } : undefined)
      setRows(Array.isArray(data) ? data : (data.content ?? []))
    } catch (e) { setNotice({ text: errorMessage(e), error: true }) } finally { setBusy(false) }
  }
  useEffect(() => { void load() }, [])
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return rows
    return rows.filter(row => {
      const user = (row.user ?? {}) as Row
      return [
        row.number, row.dateTime, row.totalAmount, row.paid,
        user.name, user.reference,
      ].some(value => String(value ?? '').toLowerCase().includes(needle))
    })
  }, [rows, query])
  async function download(row: Row) {
    const id = valueOf(row, 'id', 'invoiceId'); setDownloading(id)
    try {
      const { data } = await api.get(`/invoices/${id}/pdf`, { responseType: 'blob' })
      const url = URL.createObjectURL(new Blob([data], { type: 'application/pdf' })), a = document.createElement('a')
      a.href = url
      a.download = `${String(valueOf(row, 'invoiceNumber', 'number', 'id'))}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (e) { setNotice({ text: errorMessage(e), error: true }) } finally { setDownloading(undefined) }
  }
  return <><PageTitle title="Фактури" subtitle="Генерирани фактури и записи, изискващи ръчна проверка." action={<Button startIcon={<RefreshRounded />} onClick={load}>Обнови</Button>} /><TextField placeholder="Търсене във фактурите…" value={query} onChange={e => setQuery(e.target.value)} sx={{ mb: 2, width: { xs: '100%', sm: 360 } }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchRounded /></InputAdornment> }} />
    {busy ? <CircularProgress /> : filtered.length === 0 ? <Empty title="Няма налични фактури" text={query ? 'Няма резултати за това търсене.' : 'След завършен Billing Run фактурите ще се появят тук.'} /> :
      <TableContainer component={Card}><Table><TableHead><TableRow><TableCell>Фактура №</TableCell><TableCell>Клиент</TableCell><TableCell>Дата</TableCell><TableCell align="right">Сума</TableCell><TableCell>Статус</TableCell><TableCell>Проверка</TableCell><TableCell align="right">PDF</TableCell></TableRow></TableHead><TableBody>{filtered.map((row, i) => { const id = valueOf(row, 'id'), warning = row.requiresManualCheck === true, user = (row.user ?? {}) as Row; return <TableRow key={String(id) + i} hover sx={warning ? { bgcolor: '#fff7f3' } : undefined}><TableCell>{String(valueOf(row, 'number', 'id'))}</TableCell><TableCell>{String(valueOf(user, 'name', 'reference'))}</TableCell><TableCell>{new Date(String(valueOf(row, 'dateTime'))).toLocaleDateString('bg-BG')}</TableCell><TableCell align="right">{Number(valueOf(row, 'totalAmount')).toLocaleString('bg-BG', { minimumFractionDigits: 2 })} лв.</TableCell><TableCell><Chip size="small" label={row.paid === true ? 'Платена' : 'Неплатена'} color={row.paid === true ? 'success' : 'warning'} variant="outlined" /></TableCell><TableCell>{warning ? <Tooltip title="Потреблението се е променило с повече от 50%"><Chip size="small" color="error" icon={<WarningAmberRounded />} label="Ръчна проверка" /></Tooltip> : <Chip size="small" color="success" variant="outlined" label="Няма риск" />}</TableCell><TableCell align="right"><Button size="small" disabled={downloading === id} startIcon={downloading === id ? <CircularProgress size={15} /> : <DownloadRounded />} onClick={() => download(row)}>Изтегли</Button></TableCell></TableRow> })}</TableBody></Table></TableContainer>}
    <Notice message={notice.text} severity={notice.error ? 'error' : 'success'} onClose={() => setNotice({ text: '' })} /></>
}
