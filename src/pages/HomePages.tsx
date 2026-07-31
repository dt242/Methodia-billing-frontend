import { useEffect, useState } from 'react'
import { Alert, Box, Card, CardActionArea, CardContent, Chip, Grid, Skeleton, Typography } from '@mui/material'
import { DescriptionRounded, GroupsRounded, PlayCircleRounded, PublishRounded, ReceiptLongRounded, SpeedRounded } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { PageTitle } from '../components/Common'
import { api, errorMessage } from '../api'

type DashboardStats = {
  totalClients: number
  lastBillingRunStatus: string | null
  lastBillingRunStart: string | null
  lastBillingRunEnd: string | null
  lastRunSuccess: number
  lastRunFailed: number
  lastUploadedFiles: string[]
  recentErrors: string[]
}

function Tile({ title, text, path, icon }: { title: string; text: string; path: string; icon: React.ReactNode }) {
  const navigate = useNavigate()
  return <Grid size={{ xs: 12, sm: 6, lg: 4 }}><Card sx={{ height: '100%' }}><CardActionArea onClick={() => navigate(path)} sx={{ height: '100%' }}><CardContent sx={{ p: 3 }}><Box sx={{ width: 48, height: 48, display: 'grid', placeItems: 'center', bgcolor: 'primary.light', color: 'primary.dark', borderRadius: 3, mb: 2 }}>{icon}</Box><Typography variant="h6">{title}</Typography><Typography color="text.secondary" sx={{ mt: 1 }}>{text}</Typography></CardContent></CardActionArea></Card></Grid>
}

function Stat({ label, value, loading }: { label: string; value: React.ReactNode; loading: boolean }) {
  return <Grid size={{ xs: 12, sm: 6, lg: 3 }}><Card><CardContent>
    <Typography variant="body2" color="text.secondary">{label}</Typography>
    {loading ? <Skeleton width="60%" height={42} /> : <Typography variant="h5" sx={{ mt: .5 }}>{value}</Typography>}
  </CardContent></Card></Grid>
}

export function AdminHome() {
  const [stats, setStats] = useState<DashboardStats>()
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    api.get<DashboardStats>('/admin/dashboard/stats')
      .then(({ data }) => { if (active) setStats(data) })
      .catch(e => { if (active) setError(errorMessage(e)) })
    return () => { active = false }
  }, [])
  return <>
    <PageTitle title="Оперативен преглед" subtitle="Управлявайте данните, самоотчетите и месечното фактуриране." action={<Chip label="ADMIN" color="primary" />} />
    {error && <Alert severity="warning" sx={{ mb: 2 }}>{error}</Alert>}
    <Grid container spacing={2} sx={{ mb: 3 }}>
      <Stat label="Активни клиенти" value={stats?.totalClients ?? 0} loading={!stats && !error} />
      <Stat label="Последен Billing Run" value={stats?.lastBillingRunStatus || 'Няма'} loading={!stats && !error} />
      <Stat label="Успешни фактури" value={stats?.lastRunSuccess ?? 0} loading={!stats && !error} />
      <Stat label="Неуспешни записи" value={stats?.lastRunFailed ?? 0} loading={!stats && !error} />
    </Grid>
    <Grid container spacing={2}>
      <Tile title="Импорт на данни" text="Клиенти, отчети и ценови листи от CSV или XLSX." path="/admin/import" icon={<PublishRounded />} />
      <Tile title="Чакащи самоотчети" text="Одобрете или отхвърлете клиентските показания." path="/admin/readings" icon={<SpeedRounded />} />
      <Tile title="Billing Run" text="Стартирайте, поставете на пауза или възобновете фактурирането." path="/admin/billing" icon={<PlayCircleRounded />} />
      <Tile title="Фактури" text="Преглед, предупреждения и PDF изтегляне." path="/admin/invoices" icon={<ReceiptLongRounded />} />
    </Grid>
  </>
}

export function ClientHome() {
  return <>
    <PageTitle title="Моят портал" subtitle="Подайте показание и прегледайте своите фактури." action={<Chip label="CLIENT" color="primary" />} />
    <Grid container spacing={2}>
      <Tile title="Подай самоотчет" text="Въведете актуално показание за избрания продукт." path="/client/reading" icon={<SpeedRounded />} />
      <Tile title="Потребление" text="Прегледайте историята на отчетените показания." path="/client/usage" icon={<GroupsRounded />} />
      <Tile title="Моите фактури" text="Прегледайте историята и изтеглете PDF." path="/client/invoices" icon={<DescriptionRounded />} />
    </Grid>
  </>
}
