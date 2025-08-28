import React from 'react'
import './App.css'
import { AuthProvider } from './lib/auth'
import Home from './pages/Home'
import Register from './pages/Register'
import Attendance from './pages/Attendance'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import ClassDetail from './pages/ClassDetail'
import ClassAttendance from './pages/ClassAttendance'
import AcademicYearManagement from './pages/AcademicYearManagement'
import PromotionDashboard from './pages/PromotionDashboard'
import AttendanceReports from './pages/AttendanceReports'
import RequireAuth from './components/RequireAuth'
import Layout from './components/Layout'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<RequireAuth><AdminDashboard /></RequireAuth>} />
            <Route path="/admin/classes/:id" element={<RequireAuth><ClassDetail /></RequireAuth>} />
            <Route path="/admin/classes/:id/attendance" element={<RequireAuth><ClassAttendance /></RequireAuth>} />
            <Route path="/admin/academic-years" element={<RequireAuth><AcademicYearManagement /></RequireAuth>} />
            <Route path="/admin/promotion" element={<RequireAuth><PromotionDashboard /></RequireAuth>} />
            <Route path="/admin/reports" element={<RequireAuth><AttendanceReports /></RequireAuth>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
