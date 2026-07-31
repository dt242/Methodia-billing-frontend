import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    primary: { main: '#126e82', dark: '#0b4f60', light: '#d9f0f3' },
    secondary: { main: '#f2a65a' },
    background: { default: '#f4f7fa', paper: '#ffffff' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", sans-serif',
    h4: { fontWeight: 800, letterSpacing: '-0.03em' },
    h5: { fontWeight: 750 },
    h6: { fontWeight: 700 },
    button: { fontWeight: 700, textTransform: 'none' },
  },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 10, minHeight: 42 } } },
    MuiCard: { styleOverrides: { root: { border: '1px solid #e5edf3', boxShadow: '0 8px 30px rgba(16,42,67,.06)' } } },
    MuiTextField: { defaultProps: { size: 'small' } },
  },
})
