import { Navigate, Route, Routes } from 'react-router-dom'
import { AUTH_BYPASS, useAuth } from './auth'
import { LoginPage } from './pages/LoginPage'
import { Shell } from './components/Shell'
import { AdminHome, ClientHome } from './pages/HomePages'
import { ImportPage } from './pages/ImportPage'
import { PendingReadingsPage } from './pages/PendingReadingsPage'
import { SubmitReadingPage } from './pages/SubmitReadingPage'
import { BillingRunPage } from './pages/BillingRunPage'
import { InvoicesPage } from './pages/InvoicesPage'
import { UsagePage } from './pages/UsagePage'

function Guard({ role, children }: { role?: 'ADMIN' | 'CLIENT'; children: React.ReactNode }) {
  const { auth } = useAuth()
  if (!auth) return <Navigate to="/login" replace />
  if (role && auth.role !== role) return <Navigate to={auth.role === 'ADMIN' ? '/admin' : '/client'} replace />
  return children
}

export function App() {
  const { auth } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={AUTH_BYPASS || auth ? <Navigate to="/admin" replace /> : <LoginPage />} />
      <Route element={<Guard><Shell /></Guard>}>
        <Route path="/admin" element={<Guard role="ADMIN"><AdminHome /></Guard>} />
        <Route path="/admin/import" element={<Guard role="ADMIN"><ImportPage /></Guard>} />
        <Route path="/admin/readings" element={<Guard role="ADMIN"><PendingReadingsPage /></Guard>} />
        <Route path="/admin/billing" element={<Guard role="ADMIN"><BillingRunPage /></Guard>} />
        <Route path="/admin/invoices" element={<Guard role="ADMIN"><InvoicesPage /></Guard>} />
        <Route path="/client" element={<Guard role="CLIENT"><ClientHome /></Guard>} />
        <Route path="/client/reading" element={<Guard role="CLIENT"><SubmitReadingPage /></Guard>} />
        <Route path="/client/usage" element={<Guard role="CLIENT"><UsagePage /></Guard>} />
        <Route path="/client/invoices" element={<Guard role="CLIENT"><InvoicesPage /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to={auth ? (auth.role === 'ADMIN' ? '/admin' : '/client') : '/login'} replace />} />
    </Routes>
  )
}
