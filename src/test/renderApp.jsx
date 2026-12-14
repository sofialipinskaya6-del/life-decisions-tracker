// Рендер всего приложения (вход, маршруты, слой данных) в памяти — для тестов сценариев.
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App.jsx'
import { AuthProvider } from '../auth/AuthContext.jsx'

export function renderApp(path = '/') {
  const user = userEvent.setup()
  const view = render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </AuthProvider>,
  )
  return { user, ...view }
}
