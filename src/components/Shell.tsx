import { useState } from 'react'
import { AppBar, Avatar, Box, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography, useMediaQuery } from '@mui/material'
import { DashboardRounded, DescriptionRounded, LogoutRounded, MenuRounded, PlayCircleRounded, PublishRounded, ReceiptLongRounded, SpeedRounded } from '@mui/icons-material'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'

const width = 260

export function Shell() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const mobile = useMediaQuery('(max-width:900px)')
  const [open, setOpen] = useState(false)
  const admin = auth?.role === 'ADMIN'
  const items = admin ? [
    ['/admin', 'Преглед', <DashboardRounded />],
    ['/admin/import', 'Импорт на данни', <PublishRounded />],
    ['/admin/readings', 'Чакащи самоотчети', <SpeedRounded />],
    ['/admin/billing', 'Фактуриране', <PlayCircleRounded />],
    ['/admin/invoices', 'Фактури', <ReceiptLongRounded />],
  ] : [
    ['/client', 'Моят портал', <DashboardRounded />],
    ['/client/reading', 'Нов самоотчет', <SpeedRounded />],
    ['/client/usage', 'Потребление', <SpeedRounded />],
    ['/client/invoices', 'Моите фактури', <DescriptionRounded />],
  ]
  const content = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#102a43', color: 'white' }}>
      <Toolbar sx={{ gap: 1.5, px: 2.5 }}>
        <Avatar sx={{ bgcolor: 'secondary.main', color: '#102a43', fontWeight: 900 }}>M</Avatar>
        <Box><Typography fontWeight={800}>Methodia</Typography><Typography variant="caption" sx={{ color: '#9fb3c8' }}>Billing workspace</Typography></Box>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(255,255,255,.1)' }} />
      <List sx={{ p: 1.5, flex: 1 }}>
        {items.map(([path, label, icon]) => (
          <ListItemButton key={path as string} selected={location.pathname === path} onClick={() => { navigate(path as string); setOpen(false) }}
            sx={{ mb: .5, borderRadius: 2, '&.Mui-selected': { bgcolor: 'rgba(255,255,255,.13)' }, '&:hover': { bgcolor: 'rgba(255,255,255,.09)' } }}>
            <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>{icon}</ListItemIcon><ListItemText primary={label as string} />
          </ListItemButton>
        ))}
      </List>
      <Divider sx={{ borderColor: 'rgba(255,255,255,.1)' }} />
      <List sx={{ p: 1.5 }}><ListItemButton onClick={() => { logout(); navigate('/login') }} sx={{ borderRadius: 2 }}><ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}><LogoutRounded /></ListItemIcon><ListItemText primary="Изход" /></ListItemButton></List>
    </Box>
  )
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex' }}>
      <AppBar position="fixed" elevation={0} sx={{ ml: mobile ? 0 : `${width}px`, width: mobile ? '100%' : `calc(100% - ${width}px)`, bgcolor: 'rgba(255,255,255,.9)', color: 'text.primary', backdropFilter: 'blur(12px)', borderBottom: '1px solid #e5edf3' }}>
        <Toolbar><IconButton onClick={() => setOpen(true)} sx={{ display: mobile ? 'inline-flex' : 'none', mr: 1 }}><MenuRounded /></IconButton><Box sx={{ flex: 1 }} /><Typography variant="body2" color="text.secondary">{admin ? 'Администратор' : 'Клиент'}</Typography></Toolbar>
      </AppBar>
      {mobile ? <Drawer open={open} onClose={() => setOpen(false)} sx={{ '& .MuiDrawer-paper': { width } }}>{content}</Drawer> : <Drawer variant="permanent" sx={{ width, '& .MuiDrawer-paper': { width, border: 0 } }}>{content}</Drawer>}
      <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 2, md: 4 }, pt: { xs: 11, md: 12 } }}><Outlet /></Box>
    </Box>
  )
}
