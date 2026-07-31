import { useEffect, useState } from 'react'
import { Button, ButtonGroup, Card, Chip, CircularProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material'
import { CheckRounded, CloseRounded, RefreshRounded } from '@mui/icons-material'
import { api, errorMessage, valueOf } from '../api'
import { Empty, Notice, PageTitle } from '../components/Common'

type Row = Record<string, unknown>
export function PendingReadingsPage() {
  const [rows, setRows] = useState<Row[]>([]), [busy, setBusy] = useState(true), [acting, setActing] = useState<unknown>(), [notice, setNotice] = useState<{ text: string; error?: boolean }>({ text: '' })
  async function load() { setBusy(true); try { const { data } = await api.get<Row[]>('/admin/readings/pending'); setRows(Array.isArray(data) ? data : []) } catch (e) { setNotice({ text: errorMessage(e), error: true }) } finally { setBusy(false) } }
  useEffect(() => { void load() }, [])
  async function decide(row: Row, action: 'approve' | 'reject') {
    const id = valueOf(row, 'id', 'readingId'); setActing(id)
    try { await api.put(`/admin/readings/${id}/${action}`); setRows(x => x.filter(r => valueOf(r, 'id', 'readingId') !== id)); setNotice({ text: action === 'approve' ? 'Самоотчетът е одобрен.' : 'Самоотчетът е отхвърлен.' }) }
    catch (e) { setNotice({ text: errorMessage(e), error: true }) } finally { setActing(undefined) }
  }
  return <><PageTitle title="Чакащи самоотчети" subtitle="Прегледайте подадените от клиентите показания." action={<Button startIcon={<RefreshRounded />} onClick={load}>Обнови</Button>} />
    {busy ? <CircularProgress /> : rows.length === 0 ? <Empty title="Няма чакащи самоотчети" text="Всички подадени показания са обработени." /> :
      <TableContainer component={Card}><Table><TableHead><TableRow><TableCell>ID</TableCell><TableCell>Клиент</TableCell><TableCell>Продукт</TableCell><TableCell>Дата</TableCell><TableCell align="right">Показание</TableCell><TableCell>Статус</TableCell><TableCell align="right">Действия</TableCell></TableRow></TableHead><TableBody>{rows.map((row, i) => { const id = valueOf(row, 'id', 'readingId'), user = (row.user ?? {}) as Row; return <TableRow key={String(id) + i} hover><TableCell>{String(id).slice(0, 8)}…</TableCell><TableCell>{String(valueOf(user, 'name', 'reference'))}</TableCell><TableCell>{String(valueOf(row, 'product'))}</TableCell><TableCell>{new Date(String(valueOf(row, 'dateTime'))).toLocaleString('bg-BG')}</TableCell><TableCell align="right">{String(valueOf(row, 'lastReading'))}</TableCell><TableCell><Chip size="small" color="warning" label={String(valueOf(row, 'status'))} /></TableCell><TableCell align="right"><ButtonGroup size="small" disabled={acting === id}><Button color="success" startIcon={<CheckRounded />} onClick={() => decide(row, 'approve')}>Одобри</Button><Button color="error" startIcon={<CloseRounded />} onClick={() => decide(row, 'reject')}>Отхвърли</Button></ButtonGroup></TableCell></TableRow> })}</TableBody></Table></TableContainer>}
    <Notice message={notice.text} severity={notice.error ? 'error' : 'success'} onClose={() => setNotice({ text: '' })} />
  </>
}
