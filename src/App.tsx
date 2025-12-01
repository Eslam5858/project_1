import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import Login from './pages/Login'
import OTPVerification from './pages/OTPVerification'
import StudentExam from './pages/StudentExam'
import ProfessorDashboard from './pages/ProfessorDashboard'
import Reports from './pages/Reports'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/otp" element={<OTPVerification />} />
        <Route
          path="/student/exam"
          element={
            <ProtectedRoute requiredRole="student">
              <StudentExam />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professor/dashboard"
          element={
            <ProtectedRoute requiredRole="professor">
              <ProfessorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professor/reports"
          element={
            <ProtectedRoute requiredRole="professor">
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

