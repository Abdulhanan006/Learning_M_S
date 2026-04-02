import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/StudentDashboard.css';
import AttendanceCalendar from './AttendanceCalendar';

const StudentDashboard = () => {
    const [activeTab, setActiveTab] = useState('courses');
    const [courses, setCourses] = useState([]);
    const [marks, setMarks] = useState(null);
    const [attendance, setAttendance] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [courseMarks, setCourseMarks] = useState([]);
    const [courseAttendance, setCourseAttendance] = useState([]);
    const [attendanceView, setAttendanceView] = useState('calendar');
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const baseURL = 'http://localhost:5000/api/users';
    const [profile, setProfile] = useState(null);

    const fetchProfile = async () => {
        const userId = localStorage.getItem('userId');
        if (!userId) return;
        try {
            const res = await fetch(`${baseURL}/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setProfile(await res.json());
        } catch (err) {
            // ignore
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    useEffect(() => {
        if (activeTab === 'courses') {
            fetchCourses();
        } else if (activeTab === 'marks') {
            fetchMarks();
        } else if (activeTab === 'attendance') {
            fetchAttendance();
        }
    }, [activeTab]);

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/student/courses`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setCourses(await res.json());
        } catch (err) {
            setError('Error fetching courses');
        } finally {
            setLoading(false);
        }
    };

    const fetchMarks = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/student/marks`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setMarks(await res.json());
        } catch (err) {
            setError('Error fetching marks');
        } finally {
            setLoading(false);
        }
    };

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/student/attendance`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setAttendance(await res.json());
        } catch (err) {
            setError('Error fetching attendance');
        } finally {
            setLoading(false);
        }
    };

    const fetchCourseMarks = async (courseId) => {
        try {
            const res = await fetch(`${baseURL}/student/marks/${courseId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setCourseMarks(await res.json());
        } catch (err) {
            setError('Error fetching course marks');
        }
    };

    const fetchCourseAttendance = async (courseId) => {
        try {
            const res = await fetch(`${baseURL}/student/attendance/${courseId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setCourseAttendance(await res.json());
        } catch (err) {
            setError('Error fetching course attendance');
        }
    };

    const handleCourseSelect = (courseId) => {
        setSelectedCourse(courseId);
        if (activeTab === 'marks') {
            fetchCourseMarks(courseId);
        } else if (activeTab === 'attendance') {
            fetchCourseAttendance(courseId);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const getAttendancePercentage = () => {
        if (!attendance || attendance.totalRecords === 0) return 0;
        return ((attendance.present / attendance.totalRecords) * 100).toFixed(2);
    };

    return (
        <div className="student-dashboard">
            <div className="student-header">
                    <div className="student-profile-inline">
                        <div className="student-name">
                            <h2>{profile ? profile.name : 'Student'}</h2>
                            <p className="role-label">Student</p>
                        </div>
                    </div>
                    <div className="lms-title">LMS</div>
                    <button onClick={handleLogout} className="logout-btn">Logout</button>
                </div>

            {error && <div className="error-message">{error}</div>}

            <div className="student-tabs">
                <button 
                    className={activeTab === 'courses' ? 'active' : ''} 
                    onClick={() => setActiveTab('courses')}
                >
                    My Courses
                </button>
                <button 
                    className={activeTab === 'marks' ? 'active' : ''} 
                    onClick={() => setActiveTab('marks')}
                >
                    My Marks
                </button>
                <button 
                    className={activeTab === 'attendance' ? 'active' : ''} 
                    onClick={() => setActiveTab('attendance')}
                >
                    Attendance
                </button>
            </div>

            {/* Courses Tab */}
            {activeTab === 'courses' && (
                <div className="tab-content">
                    <h2>My Enrolled Courses</h2>
                    {loading ? (
                        <p>Loading...</p>
                    ) : courses.length === 0 ? (
                        <p>You are not enrolled in any courses yet.</p>
                    ) : (
                        <div className="courses-grid">
                            {courses.map(course => (
                                <div key={course._id} className="course-card">
                                    <h3>{course.title}</h3>
                                    <p>{course.description}</p>
                                    <p className="category">Category: {course.category}</p>
                                    <div className="teacher-info">
                                        <h4 >Instructor</h4>
                                        <p>{course.teacher?.name || 'Not assigned'}</p>
                                        <p className="email">{course.teacher?.email}</p>
                                    </div>
                                    <div className="course-info">
                                        <p>Total Students: {course.students?.length || 0}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Marks Tab */}
            {activeTab === 'marks' && (
                <div className="tab-content">
                    <div className="marks-overview">
                        <h2>My Academic Performance</h2>
                        
                        {marks && (
                            <div className="marks-summary">
                                <div className="summary-card">
                                    <h3>Total Exams/Assignments</h3>
                                    <p className="big-number">{marks.totalMarks}</p>
                                </div>
                                <div className="summary-card">
                                    <h3>Average Percentage</h3>
                                    <p className="big-number">{marks.averagePercentage}%</p>
                                </div>
                            </div>
                        )}

                        <div className="course-filter">
                            <label>View marks for specific course:</label>
                            <select value={selectedCourse} onChange={(e) => handleCourseSelect(e.target.value)}>
                                <option value="">All Courses</option>
                                {courses.map(course => (
                                    <option key={course._id} value={course._id}>{course.title}</option>
                                ))}
                            </select>
                        </div>

                        <div className="marks-list">
                            {selectedCourse && courseMarks.length === 0 ? (
                                <p>No marks recorded for this course yet.</p>
                            ) : !selectedCourse && marks && marks.marks.length === 0 ? (
                                <p>No marks recorded yet.</p>
                            ) : (
                                <table className="marks-table">
                                    <thead>
                                        <tr>
                                            <th>Course</th>
                                            <th>Subject</th>
                                            <th>Exam Type</th>
                                            <th>Marks</th>
                                            <th>Percentage</th>
                                            <th>Grade</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(selectedCourse ? courseMarks : (marks?.marks || [])).map(mark => (
                                            <tr key={mark._id}>
                                                <td>{mark.course?.title || '-'}</td>
                                                <td>{mark.subject || '-'}</td>
                                                <td>{mark.examType}</td>
                                                <td>{mark.marks}/{mark.totalMarks}</td>
                                                <td>{mark.percentage.toFixed(2)}%</td>
                                                <td className={`grade-${mark.grade}`}>{mark.grade}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Attendance Tab */}
            {activeTab === 'attendance' && (
                <div className="tab-content">
                    <h2>My Attendance</h2>
                    
                    {attendance && (
                        <div className="attendance-summary">
                            <div className="summary-card">
                                <h3>Total Days</h3>
                                <p className="big-number">{attendance.totalRecords}</p>
                            </div>
                            <div className="summary-card present">
                                <h3>Present</h3>
                                <p className="big-number">{attendance.present}</p>
                            </div>
                            <div className="summary-card absent">
                                <h3>Absent</h3>
                                <p className="big-number">{attendance.absent}</p>
                            </div>
                            <div className="summary-card leave">
                                <h3>Leave</h3>
                                <p className="big-number">{attendance.leave}</p>
                            </div>
                            <div className="summary-card">
                                <h3>Attendance %</h3>
                                <p className="big-number">{getAttendancePercentage()}%</p>
                            </div>
                        </div>
                    )}

                    <div className="attendance-view-toggle">
                        <button 
                            className="view-btn calendar-view-btn"
                            onClick={() => setAttendanceView('calendar')}
                            style={{ borderBottom: attendanceView === 'calendar' ? '3px solid #667eea' : 'none' }}
                        >
                            📅 Calendar View
                        </button>
                        <button 
                            className="view-btn table-view-btn"
                            onClick={() => setAttendanceView('table')}
                            style={{ borderBottom: attendanceView === 'table' ? '3px solid #667eea' : 'none' }}
                        >
                            📋 Table View
                        </button>
                    </div>

                    {attendanceView === 'calendar' ? (
                        <AttendanceCalendar 
                            attendanceData={selectedCourse ? courseAttendance : (attendance?.attendance || [])}
                            courseFilter={selectedCourse}
                        />
                    ) : (
                        <>
                            <div className="course-filter">
                                <label>View attendance for specific course:</label>
                                <select value={selectedCourse} onChange={(e) => handleCourseSelect(e.target.value)}>
                                    <option value="">All Courses</option>
                                    {courses.map(course => (
                                        <option key={course._id} value={course._id}>{course.title}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="attendance-list">
                                {selectedCourse && courseAttendance.length === 0 ? (
                                    <p>No attendance records for this course yet.</p>
                                ) : !selectedCourse && attendance && attendance.totalRecords === 0 ? (
                                    <p>No attendance records yet.</p>
                                ) : (
                                    <table className="attendance-table">
                                        <thead>
                                            <tr>
                                                <th>Course</th>
                                                <th>Date</th>
                                                <th>Status</th>
                                                <th>Notes</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {(selectedCourse ? courseAttendance : (attendance?.attendance || [])).map(record => (
                                                <tr key={record._id}>
                                                    <td>{record.course?.title || '-'}</td>
                                                    <td>{new Date(record.date).toLocaleDateString()}</td>
                                                    <td className={record.status}>{record.status}</td>
                                                    <td>{record.notes || '-'}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default StudentDashboard;
