import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from './pages/AuthPages'
import {
  AdminDashboard,
  CaregiverDashboard,
  LandingPage,
  PatientDashboard,
} from './pages/PublicPages'
import PatientHealthProfilePage from './pages/PatientHealthProfilePage'
import CaregiverProfilePage from './pages/CaregiverProfilePage'
import './AppRestored.css'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage role="patient" />} />
          <Route path="/register/caregiver" element={<RegisterPage role="caregiver" />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route
            path="/patient"
            element={<ProtectedRoute roles={['patient']}><PatientDashboard /></ProtectedRoute>}
          />
          <Route
            path="/patient/health-profile"
            element={<ProtectedRoute roles={['patient']}><PatientHealthProfilePage /></ProtectedRoute>}
          />
          <Route
            path="/caregiver"
            element={<ProtectedRoute roles={['caregiver']}><CaregiverDashboard /></ProtectedRoute>}
          />
          <Route
            path="/caregiver/profile"
            element={<ProtectedRoute roles={['caregiver']}><CaregiverProfilePage /></ProtectedRoute>}
          />
          <Route
            path="/admin"
            element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App