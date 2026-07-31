import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('billing-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  response => response,
  error => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && localStorage.getItem('billing-token')) {
      localStorage.removeItem('billing-token')
      localStorage.removeItem('billing-role')
      window.dispatchEvent(new Event('billing-auth-expired'))
    }
    return Promise.reject(error)
  },
)

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data
    if (typeof data === 'string' && data.trim()) return data
    if (Array.isArray(data?.message)) return data.message.join('\n')
    if (data?.message) return String(data.message)
    if (error.response?.status === 401) return 'Сесията е изтекла или данните за вход са невалидни.'
    if (error.response?.status === 403) return 'Нямате права за това действие.'
    if (!error.response) return 'Няма връзка със сървъра. Проверете дали backend-ът работи.'
  }
  return 'Възникна неочаквана грешка.'
}

export function valueOf(row: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) if (row[key] !== undefined && row[key] !== null) return row[key]
  return '—'
}
