import { Alert, Box, Button, Card, CardContent, CircularProgress, Snackbar, Typography } from '@mui/material'
import type { ReactNode } from 'react'

export function PageTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2, mb: 3, flexDirection: { xs: 'column', sm: 'row' } }}><Box><Typography variant="h4">{title}</Typography><Typography color="text.secondary" sx={{ mt: .5 }}>{subtitle}</Typography></Box>{action}</Box>
}

export function Empty({ title, text }: { title: string; text: string }) {
  return <Card><CardContent sx={{ textAlign: 'center', py: 7 }}><Typography variant="h6">{title}</Typography><Typography color="text.secondary" sx={{ mt: 1 }}>{text}</Typography></CardContent></Card>
}

export function BusyButton({ busy, children, ...props }: React.ComponentProps<typeof Button> & { busy?: boolean }) {
  return <Button {...props} disabled={busy || props.disabled}>{busy && <CircularProgress size={18} color="inherit" sx={{ mr: 1 }} />}{children}</Button>
}

export function Notice({ message, severity = 'success', onClose }: { message: string; severity?: 'success' | 'error' | 'info'; onClose: () => void }) {
  return <Snackbar open={Boolean(message)} autoHideDuration={5000} onClose={onClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity={severity} variant="filled" onClose={onClose}>{message}</Alert></Snackbar>
}
