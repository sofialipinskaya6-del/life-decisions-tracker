import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RequireAuth from './auth/RequireAuth.jsx'
import LoginPage from './pages/LoginPage.jsx'
import TodayPage from './pages/TodayPage.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import NewDecisionPage from './pages/NewDecisionPage.jsx'
import DecisionPage from './pages/DecisionPage.jsx'
import EditDecisionPage from './pages/EditDecisionPage.jsx'
import ReviewPage from './pages/ReviewPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="login" element={<LoginPage />} />
        {/* Всё остальное, включая «Не найдено», — только после входа. */}
        <Route element={<RequireAuth />}>
          <Route index element={<TodayPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="new" element={<NewDecisionPage />} />
          <Route path="decision/:id" element={<DecisionPage />} />
          <Route path="decision/:id/edit" element={<EditDecisionPage />} />
          <Route path="decision/:id/review" element={<ReviewPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
