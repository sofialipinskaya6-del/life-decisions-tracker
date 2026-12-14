import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext.jsx'
import App from './App.jsx'
// Шрифт Nunito (DESIGN.md: typography) — локальные файлы из npm, без внешних сервисов.
import '@fontsource-variable/nunito'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      {/* basename — подпапка сайта на GitHub Pages (vite.config.js: base). */}
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)
