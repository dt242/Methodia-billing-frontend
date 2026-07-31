import { useEffect, useState } from 'react'
import {
  Card, Chip, CircularProgress, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow,
} from '@mui/material'
import { api, errorMessage } from '../api'
import { Empty, Notice, PageTitle } from '../components/Common'

type UserSummary = { name?: string; reference?: string }
type Reading = {
  id: string
  user?: UserSummary
  product: 'GAS' | 'ELEC'
  dateTime: string
  lastReading: number
  selfReported: boolean
  status: string
}

export function UsagePage() {
  const [rows, setRows] = useState<Reading[]>([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get<Reading[]>('/client/portal/usage')
      .then(({ data }) => { if (active) setRows(Array.isArray(data) ? data : []) })
      .catch(e => { if (active) setError(errorMessage(e)) })
      .finally(() => { if (active) setBusy(false) })
    return () => { active = false }
  }, [])

  return <>
    <PageTitle title="История на потреблението" subtitle="Всички отчетени показания по дата и продукт." />
    {busy ? <CircularProgress /> : rows.length === 0
      ? <Empty title="Няма данни за потребление" text="След импорт или самоотчет показанията ще се появят тук." />
      : <TableContainer component={Card}>
          <Table>
            <TableHead><TableRow>
              <TableCell>Дата</TableCell><TableCell>Продукт</TableCell>
              <TableCell align="right">Показание</TableCell><TableCell>Източник</TableCell><TableCell>Статус</TableCell>
            </TableRow></TableHead>
            <TableBody>{rows.map(row => <TableRow key={row.id} hover>
              <TableCell>{new Date(row.dateTime).toLocaleString('bg-BG')}</TableCell>
              <TableCell>{row.product === 'GAS' ? 'Газ' : 'Електроенергия'}</TableCell>
              <TableCell align="right">{Number(row.lastReading).toLocaleString('bg-BG', { maximumFractionDigits: 3 })}</TableCell>
              <TableCell>{row.selfReported ? 'Самоотчет' : 'Импорт'}</TableCell>
              <TableCell><Chip size="small" label={row.status} color={row.status === 'VALIDATED' ? 'success' : row.status === 'REJECTED' ? 'error' : 'warning'} /></TableCell>
            </TableRow>)}</TableBody>
          </Table>
        </TableContainer>}
    <Notice message={error} severity="error" onClose={() => setError('')} />
  </>
}
