import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Import components
import Login from './components/auth/Login';
import Dashboard from './components/dashboard/Dashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import StudentDashboard from './components/student/StudentDashboard';
import ProtectedRoute from './components/auth/ProtectedRoute';

function App() {

  return (
    <>
      

      <Router>
        <div className="App">
          <Routes>
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            >
              <Route path="admin/*" element={<AdminDashboard />} />
              <Route path="teacher/*" element={<TeacherDashboard />} />
              <Route path="student/*" element={<StudentDashboard />} />
              <Route index element={<Navigate to="/login" />} />
            </Route>
          </Routes>
        </div>
      </Router>
    </>
  );
}

export default App;
