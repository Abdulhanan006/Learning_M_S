import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('users');
    const [activeSubTab, setActiveSubTab] = useState('manage');
    const [students, setStudents] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [classWiseList, setClassWiseList] = useState([]);
    const [attendanceReport, setAttendanceReport] = useState(null);
    const [marksReport, setMarksReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedStudentIds, setSelectedStudentIds] = useState([]);
    const [selectedTeacherId, setSelectedTeacherId] = useState('');
    const [selectedStudentForReport, setSelectedStudentForReport] = useState('');
    const [showAttendanceReport, setShowAttendanceReport] = useState(false);
    const [showMarksReport, setShowMarksReport] = useState(false);
    const [showStudentAttendanceReport, setShowStudentAttendanceReport] = useState(false);
    const [showStudentMarksReport, setShowStudentMarksReport] = useState(false);
    const [showAddStudentsModal, setShowAddStudentsModal] = useState(false);
    const [showAssignTeacherModal, setShowAssignTeacherModal] = useState(false);
    const [showAddCourseModal, setShowAddCourseModal] = useState(false);
    const [showViewCourseStudentsModal, setShowViewCourseStudentsModal] = useState(false);
    const [showAlertTeacherModal, setShowAlertTeacherModal] = useState(false);
    const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
    const [selectedCourseForUpdate, setSelectedCourseForUpdate] = useState(null);
    const [selectedCourseForStudents, setSelectedCourseForStudents] = useState(null);
    const [courseStudents, setCourseStudents] = useState([]);
    const [newCourseForm, setNewCourseForm] = useState({ title: '', description: '', category: '' });
    const [alertMessage, setAlertMessage] = useState('');
    const [newUserForm, setNewUserForm] = useState({ name: '', email: '', password: '', role: 'student' });
    const [resetPasswordForm, setResetPasswordForm] = useState({ userId: '', newPassword: '' });
    const [selectedUserForPasswordReset, setSelectedUserForPasswordReset] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [attendanceRecords, setAttendanceRecords] = useState([]);
    const [showEditAttendanceModal, setShowEditAttendanceModal] = useState(false);
    const [selectedAttendanceRecord, setSelectedAttendanceRecord] = useState(null);
    const [editAttendanceForm, setEditAttendanceForm] = useState({ status: '', notes: '' });
    const [attendanceFilterCourse, setAttendanceFilterCourse] = useState('');
    const [selectedTeacherForMultipleCourses, setSelectedTeacherForMultipleCourses] = useState('');
    const [selectedCoursesForTeacher, setSelectedCoursesForTeacher] = useState([]);
    const navigate = useNavigate();
    const [token, setToken] = useState(localStorage.getItem('token'));
    const baseURL = 'http://localhost:5000/api/users';

    // Validate token on component mount
    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedEmail = localStorage.getItem('email');
        const storedPassword = localStorage.getItem('password');

        if (!storedToken && storedEmail && storedPassword) {
            // Auto-login if credentials are stored but token is missing
            handleAutoLogin(storedEmail, storedPassword);
        } else if (!storedToken) {
            // Redirect to login if no token
            navigate('/login');
        }
    }, []);

    const handleAutoLogin = async (email, password) => {
        try {
            const res = await fetch(`${baseURL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            if (res.ok) {
                const data = await res.json();
                localStorage.setItem('token', data.token);
                localStorage.setItem('userId', data.userId);
                localStorage.setItem('role', data.role);
                setToken(data.token);
                setSuccess('Token refreshed successfully');
            } else {
                localStorage.removeItem('token');
                localStorage.removeItem('userId');
                localStorage.removeItem('role');
                navigate('/login');
            }
        } catch (err) {
            console.error('Auto-login failed:', err);
            navigate('/login');
        }
    };

    useEffect(() => {
        if (activeTab === 'users' && activeSubTab === 'manage') {
            fetchUsers();
        } else if (activeTab === 'users' && activeSubTab === 'passwords') {
            fetchUsersWithPasswords();
        } else if (activeTab === 'users' && activeSubTab === 'classwise') {
            fetchClassWiseList();
        } else if (activeTab === 'courses') {
            fetchCourses();
        } else if (activeTab === 'attendance') {
            fetchAttendanceRecords();
        }
    }, [activeTab, activeSubTab]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const [studentsRes, teachersRes] = await Promise.all([
                fetch(`${baseURL}/admin/users/all?role=student`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${baseURL}/admin/users/all?role=teacher`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (studentsRes.ok) setStudents(await studentsRes.json());
            if (teachersRes.ok) setTeachers(await teachersRes.json());
            setError('');
        } catch (err) {
            setError('Error fetching users');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsersWithPasswords = async () => {
        setLoading(true);
        try {
            const [studentsRes, teachersRes] = await Promise.all([
                fetch(`${baseURL}/admin/users/all/students-with-password`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch(`${baseURL}/admin/users/all/teachers-with-password`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            if (studentsRes.ok) setStudents(await studentsRes.json());
            if (teachersRes.ok) setTeachers(await teachersRes.json());
            setError('');
        } catch (err) {
            setError('Error fetching users');
        } finally {
            setLoading(false);
        }
    };

    const fetchClassWiseList = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/class-wise-list`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setClassWiseList(await res.json());
            }
            setError('');
        } catch (err) {
            setError('Error fetching class-wise list');
        } finally {
            setLoading(false);
        }
    };

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/courses`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setCourses(data);
            }
        } catch (err) {
            setError('Error fetching courses');
        } finally {
            setLoading(false);
        }
    };

    const fetchAttendanceRecords = async () => {
        setLoading(true);
        try {
            let url = `${baseURL}/admin/attendance`;
            if (attendanceFilterCourse) {
                url += `?courseId=${attendanceFilterCourse}`;
            }
            const res = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setAttendanceRecords(Array.isArray(data) ? data : []);
                setError('');
            } else {
                setError('Failed to fetch attendance records');
            }
        } catch (err) {
            setError('Error fetching attendance records: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLockUnlockAttendance = async (recordId, currentLocked) => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/attendance/${recordId}/lock`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ locked: !currentLocked })
            });

            if (res.ok) {
                setSuccess(`Attendance record ${!currentLocked ? 'locked' : 'unlocked'} successfully`);
                fetchAttendanceRecords();
            } else {
                setError('Failed to update attendance lock status');
            }
        } catch (err) {
            setError('Error updating attendance: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleEditAttendance = async (e) => {
        e.preventDefault();
        if (!selectedAttendanceRecord) return;

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/attendance/${selectedAttendanceRecord._id}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    status: editAttendanceForm.status || selectedAttendanceRecord.status,
                    notes: editAttendanceForm.notes || selectedAttendanceRecord.notes || ''
                })
            });

            if (res.ok) {
                setSuccess('Attendance record updated successfully');
                setShowEditAttendanceModal(false);
                setEditAttendanceForm({ status: '', notes: '' });
                setSelectedAttendanceRecord(null);
                fetchAttendanceRecords();
            } else {
                setError('Failed to update attendance record');
            }
        } catch (err) {
            setError('Error updating attendance: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const openEditModal = (record) => {
        setSelectedAttendanceRecord(record);
        setEditAttendanceForm({ status: record.status, notes: record.notes || '' });
        setShowEditAttendanceModal(true);
    };

    const handleAddUser = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('name', newUserForm.name);
            formData.append('email', newUserForm.email);
            formData.append('password', newUserForm.password);
            formData.append('role', newUserForm.role);

            const res = await fetch(`${baseURL}/admin/users`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });

            if (res.ok) {
                setNewUserForm({ name: '', email: '', password: '', role: 'student' });
                setSuccess('User added successfully!');
                fetchUsers();
            } else {
                const data = await res.json();
                setError(data.message);
            }
        } catch (err) {
            setError('Error adding user');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Are you sure?')) return;

        try {
            const res = await fetch(`${baseURL}/admin/users/${userId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                fetchUsers();
                setSuccess('User deleted successfully!');
            } else {
                setError('Error deleting user');
            }
        } catch (err) {
            setError('Error deleting user');
        }
    };

    const handleAddStudentsToCourse = async () => {
        if (!selectedCourseForUpdate || selectedStudentIds.length === 0) {
            setError('Please select course and students');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/courses/${selectedCourseForUpdate}/add-students`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ studentIds: selectedStudentIds })
            });

            if (res.ok) {
                setSuccess('Students added to course successfully!');
                setShowAddStudentsModal(false);
                setSelectedStudentIds([]);
                fetchCourses();
                fetchClassWiseList();
            } else {
                const data = await res.json();
                setError(data.message);
            }
        } catch (err) {
            setError('Error adding students to course');
        } finally {
            setLoading(false);
        }
    };

    const handleAssignTeacher = async () => {
        if (!selectedTeacherForMultipleCourses || selectedCoursesForTeacher.length === 0) {
            setError('Please select teacher and at least one course');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/assign-teacher-multiple-courses`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    teacherId: selectedTeacherForMultipleCourses,
                    courseIds: selectedCoursesForTeacher
                })
            });

            if (res.ok) {
                setSuccess('Teacher assigned to all selected courses successfully!');
                setShowAssignTeacherModal(false);
                setSelectedTeacherForMultipleCourses('');
                setSelectedCoursesForTeacher([]);
                fetchCourses();
                fetchClassWiseList();
            } else {
                const data = await res.json();
                setError(data.message || 'Error assigning teacher');
            }
        } catch (err) {
            setError('Error assigning teacher');
        } finally {
            setLoading(false);
        }
    };

    const handleCourseToggle = (courseId) => {
        setSelectedCoursesForTeacher(prev => 
            prev.includes(courseId) 
                ? prev.filter(id => id !== courseId)
                : [...prev, courseId]
        );
    };

    const generateAttendanceReport = async () => {
        if (!selectedCourse) {
            setError('Please select a course');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/reports/attendance/${selectedCourse}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setAttendanceReport(await res.json());
            } else {
                setError('Error fetching report');
            }
        } catch (err) {
            setError('Error fetching report');
        } finally {
            setLoading(false);
        }
    };

    const generateMarksReport = async () => {
        if (!selectedCourse) {
            setError('Please select a course');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/reports/marks/${selectedCourse}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setMarksReport(await res.json());
                setShowMarksReport(true);
            } else {
                setError('Error fetching report');
            }
        } catch (err) {
            setError('Error fetching report');
        } finally {
            setLoading(false);
        }
    };

    const generateStudentAttendanceReport = async () => {
        if (!selectedCourse || !selectedStudentForReport) {
            setError('Please select a course and student');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/reports/attendance/${selectedCourse}/student/${selectedStudentForReport}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setAttendanceReport(await res.json());
                setShowStudentAttendanceReport(true);
            } else {
                setError('Error fetching student attendance report');
            }
        } catch (err) {
            setError('Error fetching student attendance report');
        } finally {
            setLoading(false);
        }
    };

    const generateStudentMarksReport = async () => {
        if (!selectedCourse || !selectedStudentForReport) {
            setError('Please select a course and student');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/reports/marks/${selectedCourse}/student/${selectedStudentForReport}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setMarksReport(await res.json());
                setShowStudentMarksReport(true);
            } else {
                setError('Error fetching student marks report');
            }
        } catch (err) {
            setError('Error fetching student marks report');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const toggleStudentSelection = (studentId) => {
        if (selectedStudentIds.includes(studentId)) {
            setSelectedStudentIds(selectedStudentIds.filter(id => id !== studentId));
        } else {
            setSelectedStudentIds([...selectedStudentIds, studentId]);
        }
    };

    const handleAddCourse = async (e) => {
        e.preventDefault();
        if (!newCourseForm.title || !newCourseForm.description || !newCourseForm.category) {
            setError('Please fill all fields');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/courses`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newCourseForm)
            });

            if (res.ok) {
                setSuccess('Course added successfully!');
                setNewCourseForm({ title: '', description: '', category: '' });
                setShowAddCourseModal(false);
                fetchCourses();
            } else {
                const data = await res.json();
                setError(data.message || 'Error adding course');
            }
        } catch (err) {
            setError('Error adding course');
        } finally {
            setLoading(false);
        }
    };

    const handleViewCourseStudents = async (courseId) => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/courses/${courseId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                const courseData = await res.json();
                setCourseStudents(courseData.students || []);
                setSelectedCourseForStudents(courseId);
                setShowViewCourseStudentsModal(true);
            } else {
                setError('Error fetching course students');
            }
        } catch (err) {
            setError('Error fetching course students');
        } finally {
            setLoading(false);
        }
    };

    const handleAlertTeacher = async () => {
        if (!selectedCourseForUpdate || !alertMessage.trim()) {
            setError('Please select course and enter message');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/alert-teacher`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    courseId: selectedCourseForUpdate,
                    message: alertMessage
                })
            });

            if (res.ok) {
                setSuccess('Alert sent to teacher successfully!');
                setAlertMessage('');
                setShowAlertTeacherModal(false);
                setSelectedCourseForUpdate(null);
            } else {
                const data = await res.json();
                setError(data.message || 'Error sending alert');
            }
        } catch (err) {
            setError('Error sending alert to teacher');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async () => {
        if (!selectedUserForPasswordReset || !resetPasswordForm.newPassword.trim()) {
            setError('Please select a user and enter new password');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/users/${selectedUserForPasswordReset}/reset-password`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    newPassword: resetPasswordForm.newPassword
                })
            });

            if (res.ok) {
                setSuccess('Password reset successfully!');
                setResetPasswordForm({ userId: '', newPassword: '' });
                setSelectedUserForPasswordReset(null);
                setShowResetPasswordModal(false);
                fetchUsersWithPasswords();
            } else {
                const data = await res.json();
                setError(data.message || 'Error resetting password');
            }
        } catch (err) {
            setError('Error resetting password');
        } finally {
            setLoading(false);
        }
    };

    const handleRemoveStudentFromCourse = async (courseId, studentId) => {
        if (!window.confirm('Are you sure you want to remove this student from the course?')) return;

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/admin/courses/${courseId}/remove-student/${studentId}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setSuccess('Student removed from course successfully!');
                handleViewCourseStudents(courseId);
                fetchCourses();
                fetchClassWiseList();
            } else {
                const data = await res.json();
                setError(data.message || 'Error removing student');
            }
        } catch (err) {
            setError('Error removing student from course');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCourse = async (courseId) => {
        if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) return;

        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/courses/${courseId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (res.ok) {
                setSuccess('Course deleted successfully!');
                fetchCourses();
                fetchClassWiseList();
            } else {
                const data = await res.json();
                setError(data.message || 'Error deleting course');
            }
        } catch (err) {
            setError('Error deleting course');
        } finally {
            setLoading(false);
        }
    };

    const getAvailableStudents = () => {
        // Return students that don't have any courses yet
        return students.filter(student => !student.courses || student.courses.length === 0);
    };

    const getAvailableTeachers = () => {
        // Return teachers that are not assigned to any course yet
        return teachers.filter(teacher => !teacher.courses || teacher.courses.length === 0);
    };

    return (
        <div className="admin-dashboard">
            <div className="admin-header">
                <div className="header-left">
                    <h2>Admin Dashboard</h2>
                </div>
                <div className="header-center">
                    <h1>Learning Management system</h1>
                </div>
                <div className="header-right">
                    <button onClick={handleLogout} className="logout-btn">Logout</button>
                </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <div className="admin-tabs">
                <button 
                    className={activeTab === 'users' ? 'active' : ''} 
                    onClick={() => {
                        setActiveTab('users');
                        setActiveSubTab('manage');
                    }}
                >
                    Manage Users
                </button>
                <button 
                    className={activeTab === 'courses' ? 'active' : ''} 
                    onClick={() => setActiveTab('courses')}
                >
                    Manage Courses
                </button>
                <button 
                    className={activeTab === 'attendance' ? 'active' : ''} 
                    onClick={() => setActiveTab('attendance')}
                >
                    Manage Attendance
                </button>
                <button 
                    className={activeTab === 'reports' ? 'active' : ''} 
                    onClick={() => setActiveTab('reports')}
                >
                    Reports
                </button>
            </div>

            {/* Manage Users Tab */}
            {activeTab === 'users' && (
                <div className="tab-content">
                    <div className="user-subtabs">
                        <button 
                            className={activeSubTab === 'manage' ? 'active' : ''}
                            onClick={() => setActiveSubTab('manage')}
                        >
                            Manage Users
                        </button>
                        <button 
                            className={activeSubTab === 'passwords' ? 'active' : ''}
                            onClick={() => setActiveSubTab('passwords')}
                        >
                            View Passwords
                        </button>
                        <button 
                            className={activeSubTab === 'classwise' ? 'active' : ''}
                            onClick={() => setActiveSubTab('classwise')}
                        >
                            Class-wise List
                        </button>
                    </div>

                    {activeSubTab === 'manage' && (
                        <>
                            <div className="add-user-section">
                                <h2>Add New User</h2>
                                <form onSubmit={handleAddUser}>
                                    <input
                                        type="text"
                                        placeholder="Name"
                                        value={newUserForm.name}
                                        onChange={(e) => setNewUserForm({ ...newUserForm, name: e.target.value })}
                                        required
                                    />
                                    <input
                                        type="email"
                                        placeholder="Email"
                                        value={newUserForm.email}
                                        onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                                        required
                                    />
                                    <input
                                        type="password"
                                        placeholder="Password"
                                        value={newUserForm.password}
                                        onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                                        required
                                    />
                                    <select
                                        value={newUserForm.role}
                                        onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                                    >
                                        <option value="student">Student</option>
                                        <option value="teacher">Teacher</option>
                                    </select>
                                    <button type="submit" disabled={loading}>Add User</button>
                                </form>
                            </div>

                            <div className="users-section">
                                <h2>Students ({students.length})</h2>
                                <div className="users-grid">
                                    {students.map(student => (
                                        <div key={student._id} className="user-card">
                                            {student.photo && <img src={student.photo} alt={student.name} />}
                                            <h3>{student.name}</h3>
                                            <p>{student.email}</p>
                                            <button 
                                                onClick={() => handleDeleteUser(student._id)}
                                                className="delete-btn"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="users-section">
                                <h2>Teachers ({teachers.length})</h2>
                                <div className="users-grid">
                                    {teachers.map(teacher => (
                                        <div key={teacher._id} className="user-card">
                                            {teacher.photo && <img src={teacher.photo} alt={teacher.name} />}
                                            <h3>{teacher.name}</h3>
                                            <p>{teacher.email}</p>
                                            <button 
                                                onClick={() => handleDeleteUser(teacher._id)}
                                                className="delete-btn"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}

                    {activeSubTab === 'passwords' && (
                        <>
                            <div className="users-section">
                                <h2>Students with Passwords ({students.length})</h2>
                                <table className="users-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Password</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.map(student => (
                                            <tr key={student._id}>
                                                <td>{student.name}</td>
                                                <td>{student.email}</td>
                                                <td className="password-cell">
                                                    <code>{student.password}</code>
                                                </td>
                                                <td>
                                                    <button 
                                                        onClick={() => {
                                                            setSelectedUserForPasswordReset(student._id);
                                                            setShowResetPasswordModal(true);
                                                        }}
                                                        className="reset-password-btn"
                                                        title="Reset password"
                                                    >
                                                        🔐 Reset
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteUser(student._id)}
                                                        className="delete-btn"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="users-section">
                                <h2>Teachers with Passwords ({teachers.length})</h2>
                                <table className="users-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Password</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {teachers.map(teacher => (
                                            <tr key={teacher._id}>
                                                <td>{teacher.name}</td>
                                                <td>{teacher.email}</td>
                                                <td className="password-cell">
                                                    <code>{teacher.password}</code>
                                                </td>
                                                <td>
                                                    <button 
                                                        onClick={() => {
                                                            setSelectedUserForPasswordReset(teacher._id);
                                                            setShowResetPasswordModal(true);
                                                        }}
                                                        className="reset-password-btn"
                                                        title="Reset password"
                                                    >
                                                        🔐 Reset
                                                    </button>
                                                    <button 
                                                        onClick={() => handleDeleteUser(teacher._id)}
                                                        className="delete-btn"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {activeSubTab === 'classwise' && (
                        <div className="classwise-section">
                            <h2>Class-wise Students and Teachers</h2>
                            {classWiseList.length === 0 ? (
                                <p>No courses available</p>
                            ) : (
                                classWiseList.map(classItem => (
                                    <div key={classItem.courseId} className="class-card">
                                        <h3>{classItem.courseName}</h3>
                                        <p><strong>Description:</strong> {classItem.courseDescription}</p>
                                        <p><strong>Category:</strong> {classItem.courseCategory}</p>
                                        
                                        <div className="class-details">
                                            <div className="teacher-section">
                                                <h4>Teacher</h4>
                                                {classItem.teacher ? (
                                                    <div className="teacher-info">
                                                        <p><strong>Name:</strong> {classItem.teacher.name}</p>
                                                        <p><strong>Email:</strong> {classItem.teacher.email}</p>
                                                        <p><strong>Password:</strong> <code>{classItem.teacher.password}</code></p>
                                                    </div>
                                                ) : (
                                                    <p className="no-data">No teacher assigned</p>
                                                )}
                                            </div>

                                            <div className="students-section">
                                                <h4>Students ({classItem.totalStudents})</h4>
                                                {classItem.students.length > 0 ? (
                                                    <table className="students-table">
                                                        <thead>
                                                            <tr>
                                                                <th>Name</th>
                                                                <th>Email</th>
                                                                <th>Password</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {classItem.students.map(student => (
                                                                <tr key={student._id}>
                                                                    <td>{student.name}</td>
                                                                    <td>{student.email}</td>
                                                                    <td className="password-cell"><code>{student.password}</code></td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                ) : (
                                                    <p className="no-data">No students enrolled</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* Manage Courses Tab */}
            {activeTab === 'courses' && (
                <div className="tab-content">
                    <div className="courses-header">
                        <h2>Manage Courses</h2>
                        <button 
                            onClick={() => setShowAddCourseModal(true)}
                            className="add-course-btn"
                        >
                            + Add New Course
                        </button>
                    </div>
                    {courses.length === 0 ? (
                        <p>No courses available. Click "Add New Course" to create one.</p>
                    ) : (
                        <div className="courses-grid">
                            {courses.map(course => (
                                <div key={course._id} className="course-card-manage">
                                    <h3>{course.title}</h3>
                                    <p><strong>Description:</strong> {course.description}</p>
                                    <p><strong>Category:</strong> {course.category}</p>
                                    <p><strong>Teacher:</strong> {course.teacher?.name || 'Not assigned'}</p>
                                    <p><strong>Students:</strong> {course.students?.length || 0}</p>
                                    <div className="course-actions">
                                        <button 
                                            onClick={() => handleViewCourseStudents(course._id)}
                                            className="action-btn view-students-btn"
                                            title="View students in this course"
                                        >
                                            👥 View Students
                                        </button>
                                        <button 
                                            onClick={() => {
                                                setSelectedCourseForUpdate(course._id);
                                                setShowAddStudentsModal(true);
                                            }}
                                            className="action-btn add-students-btn"
                                        >
                                            ➕ Add Students
                                        </button>
                                        <button 
                                            onClick={() => {
                                                setShowAssignTeacherModal(true);
                                            }}
                                            className="action-btn assign-teacher-btn"
                                        >
                                            👨‍🏫 Assign/Change Teacher
                                        </button>
                                        {course.teacher && (
                                            <button 
                                                onClick={() => {
                                                    setSelectedCourseForUpdate(course._id);
                                                    setShowAlertTeacherModal(true);
                                                }}
                                                className="action-btn alert-teacher-btn"
                                                title="Send alert to teacher"
                                            >
                                                🔔 Alert Teacher
                                            </button>
                                        )}
                                        <button 
                                            onClick={() => handleDeleteCourse(course._id)}
                                            className="action-btn delete-course-btn"
                                            title="Delete course"
                                        >
                                            🗑️ Delete Course
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Add Course Modal */}
            {showAddCourseModal && (
                <div className="modal">
                    <div className="modal-content">
                        <span className="close" onClick={() => setShowAddCourseModal(false)}>&times;</span>
                        <h2>Add New Course</h2>
                        <form onSubmit={handleAddCourse} className="course-form">
                            <div className="form-group">
                                <label>Course Title</label>
                                <input
                                    type="text"
                                    placeholder="Enter course title"
                                    value={newCourseForm.title}
                                    onChange={(e) => setNewCourseForm({...newCourseForm, title: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    placeholder="Enter course description"
                                    value={newCourseForm.description}
                                    onChange={(e) => setNewCourseForm({...newCourseForm, description: e.target.value})}
                                    required
                                    rows="3"
                                />
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <input
                                    type="text"
                                    placeholder="Enter course category (e.g., Mathematics, Science)"
                                    value={newCourseForm.category}
                                    onChange={(e) => setNewCourseForm({...newCourseForm, category: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="submit" disabled={loading} className="add-btn">
                                    Create Course
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => setShowAddCourseModal(false)}
                                    className="cancel-btn"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Course Students Modal */}
            {showViewCourseStudentsModal && (
                <div className="modal">
                    <div className="modal-content modal-large">
                        <span className="close" onClick={() => setShowViewCourseStudentsModal(false)}>&times;</span>
                        <h2>Students in Course</h2>
                        {courseStudents.length === 0 ? (
                            <p className="no-data">No students enrolled in this course</p>
                        ) : (
                            <table className="students-modal-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Enrollment Date</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {courseStudents.map(student => (
                                        <tr key={student._id}>
                                            <td>{student.name}</td>
                                            <td>{student.email}</td>
                                            <td>{new Date().toLocaleDateString()}</td>
                                            <td>
                                                <button 
                                                    onClick={() => handleRemoveStudentFromCourse(selectedCourseForStudents, student._id)}
                                                    className="delete-btn"
                                                    disabled={loading}
                                                >
                                                    Remove
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        <div className="modal-actions">
                            <button 
                                onClick={() => setShowViewCourseStudentsModal(false)}
                                className="cancel-btn"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Alert Teacher Modal */}
            {showAlertTeacherModal && (
                <div className="modal">
                    <div className="modal-content">
                        <span className="close" onClick={() => setShowAlertTeacherModal(false)}>&times;</span>
                        <h2>Send Alert to Teacher</h2>
                        <div className="form-group">
                            <label>Alert Message</label>
                            <textarea
                                placeholder="Enter your message to the teacher..."
                                value={alertMessage}
                                onChange={(e) => setAlertMessage(e.target.value)}
                                rows="5"
                                className="alert-textarea"
                            />
                        </div>
                        <div className="modal-actions">
                            <button 
                                onClick={handleAlertTeacher}
                                disabled={loading}
                                className="add-btn"
                            >
                                Send Alert
                            </button>
                            <button 
                                onClick={() => {
                                    setShowAlertTeacherModal(false);
                                    setAlertMessage('');
                                }}
                                className="cancel-btn"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showAddStudentsModal && (
                <div className="modal">
                    <div className="modal-content">
                        <span className="close" onClick={() => setShowAddStudentsModal(false)}>&times;</span>
                        <h2>Add Students to Course</h2>
                        <p className="modal-hint">Only students not enrolled in any course are shown below</p>
                        <div className="students-list">
                            {getAvailableStudents().length === 0 ? (
                                <p className="no-data">All students are already enrolled in a course</p>
                            ) : (
                                getAvailableStudents().map(student => (
                                    <div key={student._id} className="checkbox-item">
                                        <input 
                                            type="checkbox" 
                                            id={`student-${student._id}`}
                                            checked={selectedStudentIds.includes(student._id)}
                                            onChange={() => toggleStudentSelection(student._id)}
                                        />
                                        <label htmlFor={`student-${student._id}`}>
                                            {student.name} ({student.email})
                                        </label>
                                    </div>
                                ))
                            )}
                        </div>
                        <div className="modal-actions">
                            <button 
                                onClick={handleAddStudentsToCourse}
                                disabled={loading || getAvailableStudents().length === 0}
                                className="add-btn"
                            >
                                Add Selected Students
                            </button>
                            <button 
                                onClick={() => setShowAddStudentsModal(false)}
                                className="cancel-btn"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Assign Teacher Modal */}
            {showAssignTeacherModal && (
                <div className="modal">
                    <div className="modal-content">
                        <span className="close" onClick={() => {
                            setShowAssignTeacherModal(false);
                            setSelectedTeacherForMultipleCourses('');
                            setSelectedCoursesForTeacher([]);
                        }}>&times;</span>
                        <h2>Assign Teacher to Multiple Courses</h2>
                        <p className="modal-hint">Select a teacher and the courses to assign them to</p>
                        
                        <label>Select Teacher:</label>
                        <select 
                            value={selectedTeacherForMultipleCourses}
                            onChange={(e) => setSelectedTeacherForMultipleCourses(e.target.value)}
                            className="teacher-select"
                        >
                            <option value="">Choose Teacher</option>
                            {teachers.map(teacher => (
                                <option key={teacher._id} value={teacher._id}>
                                    {teacher.name} ({teacher.email})
                                </option>
                            ))}
                        </select>

                        <label style={{ marginTop: '20px', display: 'block' }}>Select Courses:</label>
                        <div className="courses-checkbox-list">
                            {courses.length === 0 ? (
                                <p className="no-data">No courses available</p>
                            ) : (
                                courses.map(course => (
                                    <div key={course._id} className="checkbox-item">
                                        <input 
                                            type="checkbox"
                                            id={`course-${course._id}`}
                                            checked={selectedCoursesForTeacher.includes(course._id)}
                                            onChange={() => handleCourseToggle(course._id)}
                                        />
                                        <label htmlFor={`course-${course._id}`}>
                                            {course.title}
                                        </label>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="modal-actions">
                            <button 
                                onClick={handleAssignTeacher}
                                disabled={loading || !selectedTeacherForMultipleCourses || selectedCoursesForTeacher.length === 0}
                                className="add-btn"
                            >
                                Assign Teacher to Selected Courses
                            </button>
                            <button 
                                onClick={() => {
                                    setShowAssignTeacherModal(false);
                                    setSelectedTeacherForMultipleCourses('');
                                    setSelectedCoursesForTeacher([]);
                                }}
                                className="cancel-btn"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reports Tab */}
            {activeTab === 'reports' && (
                <div className="tab-content">
                    <div className="reports-section">
                        <h2>Generate Reports</h2>
                        
                        <div className="reports-container">
                            {/* Class-wide Reports */}
                            <div className="report-section">
                                <h3>Class-wide Reports</h3>
                                <div className="report-controls">
                                    <select 
                                        value={selectedCourse}
                                        onChange={(e) => {
                                            setSelectedCourse(e.target.value);
                                            setAttendanceReport(null);
                                            setMarksReport(null);
                                        }}
                                    >
                                        <option value="">Select Course</option>
                                        {courses.map(course => (
                                            <option key={course._id} value={course._id}>
                                                {course.title}
                                            </option>
                                        ))}
                                    </select>
                                    <button onClick={generateAttendanceReport} disabled={loading || !selectedCourse}>
                                        📊 Class Attendance Report
                                    </button>
                                    <button onClick={generateMarksReport} disabled={loading || !selectedCourse}>
                                        📈 Class Marks Report
                                    </button>
                                </div>
                            </div>

                            {/* Individual Student Reports */}
                            <div className="report-section">
                                <h3>Individual Student Reports</h3>
                                <div className="report-controls">
                                    <select 
                                        value={selectedCourse}
                                        onChange={(e) => {
                                            setSelectedCourse(e.target.value);
                                            setSelectedStudentForReport('');
                                        }}
                                    >
                                        <option value="">Select Course</option>
                                        {courses.map(course => (
                                            <option key={course._id} value={course._id}>
                                                {course.title}
                                            </option>
                                        ))}
                                    </select>
                                    <select 
                                        value={selectedStudentForReport}
                                        onChange={(e) => setSelectedStudentForReport(e.target.value)}
                                        disabled={!selectedCourse}
                                    >
                                        <option value="">Select Student</option>
                                        {selectedCourse && courses
                                            .find(c => c._id === selectedCourse)
                                            ?.students?.map(student => (
                                                <option key={student._id} value={student._id}>
                                                    {student.name} ({student.email})
                                                </option>
                                            ))}
                                    </select>
                                    <button 
                                        onClick={generateStudentAttendanceReport} 
                                        disabled={loading || !selectedCourse || !selectedStudentForReport}
                                    >
                                        👤 Student Attendance
                                    </button>
                                    <button 
                                        onClick={generateStudentMarksReport} 
                                        disabled={loading || !selectedCourse || !selectedStudentForReport}
                                    >
                                        👤 Student Marks
                                    </button>
                                </div>
                            </div>
                        </div>

                        {attendanceReport && !showStudentAttendanceReport && (
                            <div className="report-display">
                                <h3>Attendance Report - {attendanceReport.course}</h3>
                                <div className="report-summary">
                                    <p>Total Records: {attendanceReport.totalRecords}</p>
                                    <p className="present">Present: {attendanceReport.present}</p>
                                    <p className="absent">Absent: {attendanceReport.absent}</p>
                                    <p className="leave">Leave: {attendanceReport.leave}</p>
                                </div>
                                <table className="report-table">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Date</th>
                                            <th>Status</th>
                                            <th>Notes</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {attendanceReport.records.map(record => (
                                            <tr key={record._id}>
                                                <td>{record.student.name}</td>
                                                <td>{new Date(record.date).toLocaleDateString()}</td>
                                                <td className={record.status}>{record.status}</td>
                                                <td>{record.notes || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {marksReport && !showStudentMarksReport && (
                            <div className="report-display">
                                <h3>Marks Report - {marksReport.course}</h3>
                                <p>Total Records: {marksReport.totalRecords}</p>
                                <table className="report-table">
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Subject</th>
                                            <th>Exam Type</th>
                                            <th>Marks</th>
                                            <th>Percentage</th>
                                            <th>Grade</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {marksReport.records.map(record => (
                                            <tr key={record._id}>
                                                <td>{record.student.name}</td>
                                                <td>{record.subject || '-'}</td>
                                                <td>{record.examType}</td>
                                                <td>{record.marks}/{record.totalMarks}</td>
                                                <td>{record.percentage.toFixed(2)}%</td>
                                                <td className={`grade-${record.grade}`}>{record.grade}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Individual Student Attendance Report */}
                        {showStudentAttendanceReport && attendanceReport && attendanceReport.student && (
                            <div className="report-display student-report">
                                <h3>Attendance Report - {attendanceReport.student}</h3>
                                <div className="student-info">
                                    <p><strong>Course:</strong> {attendanceReport.course}</p>
                                    <p><strong>Email:</strong> {attendanceReport.studentEmail}</p>
                                </div>
                                <div className="report-summary">
                                    <p>Total Records: {attendanceReport.totalRecords}</p>
                                    <p className="present">Present: {attendanceReport.present}</p>
                                    <p className="absent">Absent: {attendanceReport.absent}</p>
                                    <p className="leave">Leave: {attendanceReport.leave}</p>
                                    <p className="attendance-percentage">Attendance: {attendanceReport.attendancePercentage}%</p>
                                </div>
                                <table className="report-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Status</th>
                                            <th>Notes</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {attendanceReport.records.map(record => (
                                            <tr key={record._id}>
                                                <td>{new Date(record.date).toLocaleDateString()}</td>
                                                <td className={record.status}>{record.status}</td>
                                                <td>{record.notes || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <button 
                                    onClick={() => setShowStudentAttendanceReport(false)}
                                    className="close-report-btn"
                                >
                                    Close Report
                                </button>
                            </div>
                        )}

                        {/* Individual Student Marks Report */}
                        {showStudentMarksReport && marksReport && marksReport.student && (
                            <div className="report-display student-report">
                                <h3>Marks Report - {marksReport.student}</h3>
                                <div className="student-info">
                                    <p><strong>Course:</strong> {marksReport.course}</p>
                                    <p><strong>Email:</strong> {marksReport.studentEmail}</p>
                                </div>
                                <div className="report-summary">
                                    <p>Total Records: {marksReport.totalRecords}</p>
                                    <p className="marks-info">Total Marks: {marksReport.totalObtained}/{marksReport.totalMarks}</p>
                                    <p className="overall-percentage">Overall Percentage: {marksReport.overallPercentage}%</p>
                                    <p className="average-percentage">Average Percentage: {marksReport.averagePercentage}%</p>
                                </div>
                                <table className="report-table">
                                    <thead>
                                        <tr>
                                            <th>Subject</th>
                                            <th>Exam Type</th>
                                            <th>Marks</th>
                                            <th>Percentage</th>
                                            <th>Grade</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {marksReport.records.map(record => (
                                            <tr key={record._id}>
                                                <td>{record.subject || '-'}</td>
                                                <td>{record.examType}</td>
                                                <td>{record.marks}/{record.totalMarks}</td>
                                                <td>{record.percentage.toFixed(2)}%</td>
                                                <td className={`grade-${record.grade}`}>{record.grade}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <button 
                                    onClick={() => setShowStudentMarksReport(false)}
                                    className="close-report-btn"
                                >
                                    Close Report
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'attendance' && (
                <div className="tab-content">
                    <div className="attendance-management-section">
                        <h2>Manage Teacher Attendance Records</h2>
                        
                        {error && <div className="error-message">{error}</div>}
                        {success && <div className="success-message">{success}</div>}
                        
                        <div className="attendance-filters">
                            <select 
                                value={attendanceFilterCourse}
                                onChange={(e) => {
                                    setAttendanceFilterCourse(e.target.value);
                                }}
                            >
                                <option value="">All Courses</option>
                                {courses.map(course => (
                                    <option key={course._id} value={course._id}>
                                        {course.title}
                                    </option>
                                ))}
                            </select>
                            <button onClick={() => fetchAttendanceRecords()} disabled={loading}>
                                {loading ? 'Loading...' : '🔄 Refresh'}
                            </button>
                        </div>

                        {loading && <div className="loading-indicator">Loading attendance records...</div>}

                        <div className="attendance-records-container">
                            {attendanceRecords.length === 0 ? (
                                <p className="no-records">No attendance records found</p>
                            ) : (
                                <table className="attendance-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Course</th>
                                            <th>Student</th>
                                            <th>Status</th>
                                            <th>Teacher</th>
                                            <th>Locked</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {attendanceRecords.map(record => (
                                            <tr key={record._id}>
                                                <td>{new Date(record.date).toLocaleDateString()}</td>
                                                <td>{record.course?.title || 'N/A'}</td>
                                                <td>{record.student?.name || 'N/A'}</td>
                                                <td className={`status-${record.status}`}>{record.status}</td>
                                                <td>{record.recordedBy?.name || 'N/A'}</td>
                                                <td>
                                                    <span className={record.isLocked ? 'locked-badge' : 'unlocked-badge'}>
                                                        {record.isLocked ? '🔒 Locked' : '🔓 Unlocked'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <button 
                                                        className="action-btn lock-btn"
                                                        onClick={() => handleLockUnlockAttendance(record._id, record.isLocked)}
                                                        disabled={loading}
                                                    >
                                                        {record.isLocked ? '🔓 Unlock' : '🔒 Lock'}
                                                    </button>
                                                    <button 
                                                        className="action-btn edit-btn"
                                                        onClick={() => openEditModal(record)}
                                                        disabled={loading}
                                                    >
                                                        ✏️ Edit
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Reset Password Modal */}
            {showResetPasswordModal && (
                <div className="modal">
                    <div className="modal-content">
                        <span className="close" onClick={() => setShowResetPasswordModal(false)}>&times;</span>
                        <h2>Reset User Password</h2>
                        <div className="form-group">
                            <label>New Password</label>
                            <input
                                type="password"
                                placeholder="Enter new password"
                                value={resetPasswordForm.newPassword}
                                onChange={(e) => setResetPasswordForm({...resetPasswordForm, newPassword: e.target.value})}
                                className="password-input"
                            />
                        </div>
                        <div className="modal-actions">
                            <button 
                                onClick={handleResetPassword}
                                disabled={loading}
                                className="add-btn"
                            >
                                Reset Password
                            </button>
                            <button 
                                onClick={() => {
                                    setShowResetPasswordModal(false);
                                    setResetPasswordForm({ userId: '', newPassword: '' });
                                    setSelectedUserForPasswordReset(null);
                                }}
                                className="cancel-btn"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Attendance Modal */}
            {showEditAttendanceModal && selectedAttendanceRecord && (
                <div className="modal">
                    <div className="modal-content">
                        <span className="close" onClick={() => {
                            setShowEditAttendanceModal(false);
                            setSelectedAttendanceRecord(null);
                            setEditAttendanceForm({ status: '', notes: '' });
                        }}>&times;</span>
                        <h2>Edit Attendance Record</h2>
                        <form onSubmit={handleEditAttendance}>
                            <div className="form-group">
                                <label>Date</label>
                                <input 
                                    type="text" 
                                    value={new Date(selectedAttendanceRecord.date).toLocaleDateString()}
                                    disabled
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label>Student</label>
                                <input 
                                    type="text" 
                                    value={selectedAttendanceRecord.student?.name || 'N/A'}
                                    disabled
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label>Course</label>
                                <input 
                                    type="text" 
                                    value={selectedAttendanceRecord.course?.title || 'N/A'}
                                    disabled
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label>Status</label>
                                <select 
                                    value={editAttendanceForm.status}
                                    onChange={(e) => setEditAttendanceForm({...editAttendanceForm, status: e.target.value})}
                                    className="form-input"
                                    required
                                >
                                    <option value="">Select Status</option>
                                    <option value="present">Present</option>
                                    <option value="absent">Absent</option>
                                    <option value="leave">Leave</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Notes</label>
                                <textarea 
                                    value={editAttendanceForm.notes}
                                    onChange={(e) => setEditAttendanceForm({...editAttendanceForm, notes: e.target.value})}
                                    placeholder="Add notes (optional)"
                                    className="form-input"
                                    rows="3"
                                />
                            </div>
                            <div className="modal-actions">
                                <button 
                                    type="submit"
                                    disabled={loading}
                                    className="add-btn"
                                >
                                    {loading ? 'Updating...' : 'Update Record'}
                                </button>
                                <button 
                                    type="button"
                                    onClick={() => {
                                        setShowEditAttendanceModal(false);
                                        setSelectedAttendanceRecord(null);
                                        setEditAttendanceForm({ status: '', notes: '' });
                                    }}
                                    className="cancel-btn"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
