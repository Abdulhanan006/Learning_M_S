import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import CourseList from './components/CourseList';
import CourseForm from './components/CourseForm';
import Dashboard from './components/Dashboard';
import AdminDashboard from './components/AdminDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import Attendance from './components/Attendance';
import Messages from './components/Messages';
import Assignments from './components/Assignments';
import './styles/index.css';

function App() {
    // Hot reload test - timestamp: Jan 2 2026
    const isAuthenticated = !!localStorage.getItem('token');
    const userRole = localStorage.getItem('role');

    const ProtectedRoute = ({ children, allowedRoles = [] }) => {
        if (!isAuthenticated) return <Navigate to="/login" />;
        if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
            return <Navigate to="/unauthorized" />;
        }
        return children;
    };

    // Redirect to appropriate dashboard based on role
    const DashboardRedirect = () => {
        if (!isAuthenticated) return <Navigate to="/login" />;
        
        switch(userRole) {
            case 'admin':
                return <Navigate to="/admin-dashboard" />;
            case 'teacher':
                return <Navigate to="/teacher-dashboard" />;
            case 'student':
                return <Navigate to="/student-dashboard" />;
            default:
                return <Navigate to="/login" />;
        }
    };

    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/unauthorized" element={<div style={{ padding: '20px', textAlign: 'center' }}>Access Denied</div>} />

                {/* Admin Routes */}
                <Route
                    path="/admin-dashboard"
                    element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Teacher Routes */}
                <Route
                    path="/teacher-dashboard"
                    element={
                        <ProtectedRoute allowedRoles={['teacher']}>
                            <TeacherDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Student Routes */}
                <Route
                    path="/student-dashboard"
                    element={
                        <ProtectedRoute allowedRoles={['student']}>
                            <StudentDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Legacy Routes */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/courses"
                    element={
                        <ProtectedRoute>
                            <CourseList />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/create-course"
                    element={
                        <ProtectedRoute>
                            <CourseForm />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/edit-course/:courseId"
                    element={
                        <ProtectedRoute>
                            <CourseForm />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/attendance"
                    element={
                        <ProtectedRoute>
                            <Attendance />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/messages"
                    element={
                        <ProtectedRoute>
                            <Messages />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/assignments"
                    element={
                        <ProtectedRoute>
                            <Assignments />
                        </ProtectedRoute>
                    }
                />

                <Route path="/" element={<DashboardRedirect />} />
            </Routes>
        </Router>
    );
}

export default App;
