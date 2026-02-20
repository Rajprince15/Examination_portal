import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { ExamProvider } from '@/context/ExamContext';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { MockDataIndicator } from '@/components/common/MockDataIndicator';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

// Pages
import { Home } from '@/pages/Home';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';

// Admin Pages
import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { ManageQuestions } from '@/pages/admin/ManageQuestions';
import { ManageExams } from '@/pages/admin/ManageExams';
import { ViewResults } from '@/pages/admin/ViewResults';
import { Analytics } from '@/pages/admin/Analytics';

// Student Pages
import { StudentDashboard } from '@/pages/student/StudentDashboard';
import { AvailableExams } from '@/pages/student/AvailableExams';
import { AttemptExam } from '@/pages/student/AttemptExam';
import { MyResults } from '@/pages/student/MyResults';
import { MyPerformance } from '@/pages/student/MyPerformance';

import '@/App.css';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ExamProvider>
          <BrowserRouter>
            <div className="App">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Admin Routes */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/questions"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <ManageQuestions />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/exams"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <ManageExams />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/results"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <ViewResults />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/analytics"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <Analytics />
                    </ProtectedRoute>
                  }
                />

                {/* Student Routes */}
                <Route
                  path="/student/dashboard"
                  element={
                    <ProtectedRoute requiredRole="student">
                      <StudentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/exams"
                  element={
                    <ProtectedRoute requiredRole="student">
                      <AvailableExams />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/exam/:examId"
                  element={
                    <ProtectedRoute requiredRole="student">
                      <AttemptExam />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/results"
                  element={
                    <ProtectedRoute requiredRole="student">
                      <MyResults />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/student/performance"
                  element={
                    <ProtectedRoute requiredRole="student">
                      <MyPerformance />
                    </ProtectedRoute>
                  }
                />

                {/* Catch all - redirect to home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>

              <MockDataIndicator />
              <Toaster />
              <Sonner />
            </div>
          </BrowserRouter>
        </ExamProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
