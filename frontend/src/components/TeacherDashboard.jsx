import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/TeacherDashboard.css';

const TeacherDashboard = () => {
    const [activeTab, setActiveTab] = useState('courses');
    const [courses, setCourses] = useState([]);
    const [students, setStudents] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [marks, setMarks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [selectedCourse, setSelectedCourse] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [dailyAttendance, setDailyAttendance] = useState({});
    const [marksForm, setMarksForm] = useState({ studentId: '', courseId: '', marks: '', totalMarks: '100', examType: '', subject: '' });
    const [attendanceForm, setAttendanceForm] = useState({ studentId: '', courseId: '', date: '', status: '', notes: '' });
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const baseURL = 'http://localhost:5000/api/users';
    const [profile, setProfile] = useState(null);

    // Fetch current user profile
    const fetchProfile = async () => {
        const userId = localStorage.getItem('userId');
        if (!userId) return;
        try {
            const res = await fetch(`${baseURL}/${userId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setProfile(data);
            }
        } catch (err) {
            // ignore profile load errors for now
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    useEffect(() => {
        if (!token) return; // Don't fetch if no token
        
        if (activeTab === 'courses') {
            fetchCourses();
            fetchStudents();
        } else if (activeTab === 'attendance') {
            console.log('Loading attendance tab...');
            fetchCourses();
            fetchStudents();
            fetchAttendance();
        } else if (activeTab === 'marks') {
            console.log('Loading marks tab...');
            fetchCourses();
            fetchStudents();
            fetchMarks();
        }
    }, [activeTab, token]);

    const fetchCourses = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/teacher/courses`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                // Ensure data is always an array
                if (Array.isArray(data)) {
                    setCourses(data);
                } else if (data && typeof data === 'object' && data.courses && Array.isArray(data.courses)) {
                    setCourses(data.courses);
                } else {
                    setCourses([]);
                }
                setError('');
            } else {
                setError(`Failed to fetch courses: ${res.status} ${res.statusText}`);
                setCourses([]);
            }
        } catch (err) {
            console.error('Error fetching courses:', err);
            setError('Error fetching courses: ' + err.message);
            setCourses([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const res = await fetch(`${baseURL}/teacher/students`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                // Ensure data is always an array
                if (Array.isArray(data)) {
                    setStudents(data);
                } else if (data && typeof data === 'object' && data.students && Array.isArray(data.students)) {
                    setStudents(data.students);
                } else {
                    setStudents([]);
                }
            } else {
                setStudents([]);
            }
        } catch (err) {
            console.error('Error fetching students:', err);
            setError('Error fetching students');
            setStudents([]);
        }
    };

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/teacher/attendance`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                // Ensure data is always an array
                if (Array.isArray(data)) {
                    setAttendance(data);
                } else if (data && typeof data === 'object' && data.records && Array.isArray(data.records)) {
                    setAttendance(data.records);
                } else {
                    setAttendance([]);
                }
                setError('');
            } else {
                setError(`Failed to fetch attendance: ${res.status} ${res.statusText}`);
                setAttendance([]);
            }
        } catch (err) {
            console.error('Error fetching attendance:', err);
            setError('Error fetching attendance: ' + err.message);
            setAttendance([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchMarks = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${baseURL}/teacher/marks`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                // Ensure data is always an array
                if (Array.isArray(data)) {
                    setMarks(data);
                } else if (data && typeof data === 'object' && data.records && Array.isArray(data.records)) {
                    setMarks(data.records);
                } else {
                    setMarks([]);
                }
                setError('');
            } else {
                setError(`Failed to fetch marks: ${res.status} ${res.statusText}`);
                setMarks([]);
            }
        } catch (err) {
            console.error('Error fetching marks:', err);
            setError('Error fetching marks: ' + err.message);
            setMarks([]);
        } finally {
            setLoading(false);
        }
    };

    const handleAddMarks = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch(`${baseURL}/teacher/marks`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    studentId: marksForm.studentId,
                    courseId: marksForm.courseId,
                    marks: parseInt(marksForm.marks),
                    totalMarks: parseInt(marksForm.totalMarks),
                    examType: marksForm.examType,
                    subject: marksForm.subject
                })
            });

            if (res.ok) {
                setMarksForm({ studentId: '', courseId: '', marks: '', totalMarks: '100', examType: '', subject: '' });
                fetchMarks();
            } else {
                const data = await res.json();
                setError(data.message);
            }
        } catch (err) {
            setError('Error adding marks');
        } finally {
            setLoading(false);
        }
    };

    const handleRecordAttendance = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const res = await fetch(`${baseURL}/teacher/attendance`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    studentId: attendanceForm.studentId,
                    courseId: attendanceForm.courseId,
                    date: attendanceForm.date,
                    status: attendanceForm.status,
                    notes: attendanceForm.notes
                })
            });

            if (res.ok) {
                setSuccess('Attendance recorded successfully!');
                setAttendanceForm({ studentId: '', courseId: '', date: '', status: '', notes: '' });
                fetchAttendance();
            } else {
                const data = await res.json();
                setError(data.message);
            }
        } catch (err) {
            setError('Error recording attendance');
        } finally {
            setLoading(false);
        }
    };

    // Load students for daily attendance and fetch existing records
    const loadDailyAttendance = async () => {
        if (!selectedCourse || !selectedDate) {
            setError('Please select course and date');
            return;
        }

        setLoading(true);
        setError('');
        try {
            // Get course students
            const course = courses.find(c => c._id === selectedCourse);
            if (!course) {
                setError('Course not found');
                throw new Error('Course not found');
            }

            // Ensure course has students array
            if (!Array.isArray(course.students)) {
                course.students = [];
            }

            // Fetch existing attendance records for this date
            const attendanceRes = await fetch(`${baseURL}/admin/attendance/by-date/${selectedCourse}/${selectedDate}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            let existingAttendance = {};
            if (attendanceRes.ok) {
                try {
                    const data = await attendanceRes.json();
                    if (data.records && Array.isArray(data.records)) {
                        data.records.forEach(record => {
                            if (record && record.student && record.student._id) {
                                existingAttendance[record.student._id] = {
                                    status: record.status || 'present',
                                    notes: record.notes || '',
                                    isLocked: record.isLocked || false,
                                    id: record._id
                                };
                            }
                        });
                    }
                } catch (parseErr) {
                    console.error('Error parsing attendance data:', parseErr);
                }
            }

            // Initialize daily attendance with all students
            const attendance = {};
            course.students?.forEach(student => {
                if (student && student._id) {
                    attendance[student._id] = existingAttendance[student._id] || { 
                        status: 'present',
                        notes: '',
                        isLocked: false,
                        id: null
                    };
                }
            });

            setDailyAttendance(attendance);
        } catch (err) {
            setError('Error loading attendance');
        } finally {
            setLoading(false);
        }
    };

    // Update single student attendance status
    const updateStudentStatus = (studentId, status) => {
        setDailyAttendance(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], status }
        }));
    };

    // Update single student notes
    const updateStudentNotes = (studentId, notes) => {
        setDailyAttendance(prev => ({
            ...prev,
            [studentId]: { ...prev[studentId], notes }
        }));
    };

    // Save all attendance for the day
    const saveDailyAttendance = async () => {
        if (!selectedCourse || !selectedDate) {
            setError('Please select course and date');
            return;
        }

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const course = courses.find(c => c._id === selectedCourse);
            if (!course) {
                setError('Course not found');
                setLoading(false);
                return;
            }
            let successCount = 0;
            let duplicateStudents = [];
            let failedStudents = [];

            for (const student of course.students || []) {
                if (!student || !student._id) continue; // Add null check
                const record = dailyAttendance[student._id];
                if (!record) continue;

                try {
                    if (record.id) {
                        // Update existing record
                        const updateRes = await fetch(`${baseURL}/teacher/attendance/${record.id}`, {
                            method: 'PUT',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                status: record.status || 'present',
                                notes: record.notes || ''
                            })
                        });
                        if (updateRes.ok) successCount++;
                        else failedStudents.push(student.name || 'Unknown Student');
                    } else {
                        // Create new record
                        const createRes = await fetch(`${baseURL}/teacher/attendance`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({
                                studentId: student._id,
                                courseId: selectedCourse,
                                date: selectedDate,
                                status: record.status || 'present',
                                notes: record.notes || ''
                            })
                        });
                        if (createRes.ok) {
                            successCount++;
                        } else {
                            try {
                                const data = await createRes.json();
                                // Check if it's a duplicate attendance error
                                if (createRes.status === 400 && data.message === 'Attendance already recorded for this date') {
                                    duplicateStudents.push(student.name || 'Unknown Student');
                                } else {
                                    failedStudents.push(student.name || 'Unknown Student');
                                }
                            } catch (parseErr) {
                                failedStudents.push(student.name || 'Unknown Student');
                            }
                        }
                    }
                } catch (err) {
                    console.error('Error saving attendance for student:', err);
                    failedStudents.push(student.name || 'Unknown Student');
                }
            }

            // Build success/error messages
            let message = `Attendance saved! ${successCount} records processed.`;
            if (duplicateStudents.length > 0) {
                const dupList = duplicateStudents.join(', ');
                setError(`⚠️ Attendance of ${duplicateStudents.length > 1 ? 'these students have' : 'this student has'} already been recorded and cannot be changed: ${dupList}`);
            } else if (failedStudents.length > 0) {
                const failList = failedStudents.join(', ');
                setError(`⚠️ Failed to save attendance for: ${failList}`);
                message = `Saved ${successCount} records, but ${failedStudents.length} failed.`;
            }
            
            if (successCount > 0) {
                setSuccess(message);
            }
            
            loadDailyAttendance();
        } catch (err) {
            setError('Error saving attendance');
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

    return (
        <div className="teacher-dashboard">
            <div className="teacher-header">
                <div className="teacher-profile">
                    {profile && profile.photo ? (
                        <img src={`${profile.photo.startsWith('http') ? '' : 'http://localhost:5000'}${profile.photo}`} alt="Profile" className="teacher-avatar" />
                    ) : (
                        <div className="teacher-avatar placeholder">{profile ? (profile.name || '').charAt(0).toUpperCase() : 'T'}</div>
                    )}
                    <div className="teacher-name">
                        <h2>{profile ? profile.name : 'Teacher'}</h2>
                        <p className="role-label">Teacher</p>
                    </div>
                </div>
                <div className="lms-title">LMS</div>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
            {loading && <div className="loading-indicator">Loading...</div>}

            <div className="teacher-tabs">
                <button 
                    type="button"
                    className={activeTab === 'courses' ? 'active' : ''} 
                    onClick={() => {
                        setActiveTab('courses');
                        setError('');
                        setSuccess('');
                    }}
                >
                    My Classes
                </button>
                <button 
                    type="button"
                    className={activeTab === 'attendance' ? 'active' : ''} 
                    onClick={() => {
                        setActiveTab('attendance');
                        setError('');
                        setSuccess('');
                    }}
                >
                    Attendance
                </button>
                <button 
                    type="button"
                    className={activeTab === 'marks' ? 'active' : ''} 
                    onClick={() => {
                        setActiveTab('marks');
                        setError('');
                        setSuccess('');
                    }}
                >
                    Marks
                </button>
            </div>

            {/* Courses Tab */}
            {activeTab === 'courses' && (
                <div className="tab-content">
                    <h2>My Classes </h2>
                    <div className="courses-grid">
                        {courses && courses.map(course => (
                            <div key={course._id} className="course-card">
                                <h3>{course.title}</h3>
                                <p>{course.description}</p>
                                <p className="category">Category: {course.category}</p>
                                <p className="students">Students Enrolled: {course.students?.length || 0}</p>
                                <div className="course-students">
                                    <h4>Enrolled Students:</h4>
                                    <ul>
                                        {course.students?.map(student => (
                                            <li key={student._id}>{student.name} ({student.email})</li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Attendance Tab */}
            {activeTab === 'attendance' && (
                <div className="tab-content">
                    {/* Daily Attendance Section */}
                    <div className="daily-attendance-section">
                        <h2>📋 Daily Attendance</h2>
                        <div className="attendance-controls">
                            <div className="control-group">
                                <label>Select Course:</label>
                                <select 
                                    value={selectedCourse}
                                    onChange={(e) => {
                                        setSelectedCourse(e.target.value);
                                        setDailyAttendance({});
                                    }}
                                >
                                    <option value="">Choose a course...</option>
                                    {courses && courses.map(course => (
                                        <option key={course._id} value={course._id}>{course.title}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="control-group">
                                <label>Select Date:</label>
                                <input 
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    max={new Date().toISOString().split('T')[0]}
                                />
                            </div>

                            <button 
                                className="load-btn"
                                onClick={loadDailyAttendance}
                                disabled={!selectedCourse || !selectedDate || loading}
                            >
                                📂 Load Students
                            </button>
                        </div>

                        {error && <div className="error-message">{error}</div>}
                        {success && <div className="success-message">{success}</div>}

                        {Object.keys(dailyAttendance).length > 0 && (
                            <div className="students-attendance-grid">
                                <h3>Mark Attendance for {new Date(selectedDate).toLocaleDateString()}</h3>
                                <div className="attendance-cards">
                                    {courses && selectedCourse && courses.find(c => c._id === selectedCourse)?.students?.map(student => {
                                        if (!student) return null;
                                        const record = dailyAttendance[student._id];
                                        const isRecorded = record?.id !== null && record?.id !== undefined;
                                        return (
                                            <div key={student._id} className={`attendance-card ${isRecorded ? 'recorded' : ''}`}>
                                                <div className="student-name">{student.name || 'Unknown'}</div>
                                                <div className="student-email">{student.email || 'No email'}</div>
                                                
                                                {isRecorded && (
                                                    <div className="recorded-badge">
                                                        ✓ Attendance Recorded - Cannot Change
                                                    </div>
                                                )}
                                                
                                                <div className="status-selector">
                                                    <div className="status-buttons">
                                                        <button
                                                            className={`status-btn ${record?.status === 'present' ? 'present active' : 'present'}`}
                                                            onClick={() => updateStudentStatus(student._id, 'present')}
                                                            disabled={isRecorded}
                                                            title={isRecorded ? "Attendance already recorded for this student" : "Mark as Present"}
                                                        >
                                                            ✓ Present
                                                        </button>
                                                        <button
                                                            className={`status-btn ${record?.status === 'absent' ? 'absent active' : 'absent'}`}
                                                            onClick={() => updateStudentStatus(student._id, 'absent')}
                                                            disabled={isRecorded}
                                                            title={isRecorded ? "Attendance already recorded for this student" : "Mark as Absent"}
                                                        >
                                                            ✗ Absent
                                                        </button>
                                                        <button
                                                            className={`status-btn ${record?.status === 'leave' ? 'leave active' : 'leave'}`}
                                                            onClick={() => updateStudentStatus(student._id, 'leave')}
                                                            disabled={isRecorded}
                                                            title={isRecorded ? "Attendance already recorded for this student" : "Mark as Leave"}
                                                        >
                                                            ◐ Leave
                                                        </button>
                                                    </div>
                                                </div>

                                                <textarea
                                                    className="notes-field"
                                                    placeholder="Add notes (optional)"
                                                    value={record?.notes || ''}
                                                    onChange={(e) => updateStudentNotes(student._id, e.target.value)}
                                                    disabled={isRecorded}
                                                    rows="2"
                                                />

                                                {record?.isLocked && (
                                                    <div className="locked-badge">
                                                        🔒 Locked by Admin
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="save-attendance-section">
                                    <button 
                                        className="save-btn"
                                        onClick={saveDailyAttendance}
                                        disabled={loading}
                                    >
                                        💾 Save Attendance for {new Date(selectedDate).toLocaleDateString()}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Legacy Attendance Section */}
                    <div className="record-attendance-section">
                        <h2>Record Individual Attendance</h2>
                        <form onSubmit={handleRecordAttendance}>
                            <select
                                value={attendanceForm.courseId}
                                onChange={(e) => setAttendanceForm({ ...attendanceForm, courseId: e.target.value })}
                                required
                            >
                                <option value="">Select Course</option>
                                {courses && courses.map(course => (
                                    <option key={course._id} value={course._id}>{course.title}</option>
                                ))}
                            </select>

                            <select
                                value={attendanceForm.studentId}
                                onChange={(e) => setAttendanceForm({ ...attendanceForm, studentId: e.target.value })}
                                required
                            >
                                <option value="">Select Student</option>
                                {students && students.map(student => (
                                    <option key={student._id} value={student._id}>{student.name}</option>
                                ))}
                            </select>

                            <input
                                type="date"
                                value={attendanceForm.date}
                                onChange={(e) => setAttendanceForm({ ...attendanceForm, date: e.target.value })}
                                required
                            />

                            <select
                                value={attendanceForm.status}
                                onChange={(e) => setAttendanceForm({ ...attendanceForm, status: e.target.value })}
                                required
                            >
                                <option value="">Select Status</option>
                                <option value="present">Present</option>
                                <option value="absent">Absent</option>
                                <option value="leave">Leave</option>
                            </select>

                            <textarea
                                placeholder="Notes (optional)"
                                value={attendanceForm.notes}
                                onChange={(e) => setAttendanceForm({ ...attendanceForm, notes: e.target.value })}
                            ></textarea>

                            <button type="submit" disabled={loading}>Record Attendance</button>
                        </form>
                    </div>

                    <div className="attendance-list-section">
                        <h2>Recent Attendance Records</h2>
                        {attendance.length === 0 ? (
                            <p>No attendance records yet</p>
                        ) : (
                            <table className="attendance-table">
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Course</th>
                                        <th>Date</th>
                                        <th>Attendance Status</th>
                                        <th>Notes</th>
                                        <th>Lock Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {attendance.slice(0, 20).map(record => (
                                        <tr key={record._id}>
                                            <td>{record.student?.name || 'Unknown'}</td>
                                            <td>{record.course?.title || 'Unknown'}</td>
                                            <td>{record.date ? new Date(record.date).toLocaleDateString() : '-'}</td>
                                            <td className={record.status || ''}>{record.status || 'N/A'}</td>
                                            <td>{record.notes || '-'}</td>
                                            <td className={record.isLocked ? 'locked' : 'unlocked'}>
                                                {record.isLocked ? '🔒 Locked' : '🔓 Unlocked'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}

            {/* Marks Tab */}
            {activeTab === 'marks' && (
                <div className="tab-content">
                    <div className="add-marks-section">
                        <h2>📊 Add/Update Marks</h2>
                        
                        <div className="marks-course-selection">
                            <label>Select Course:</label>
                            <select
                                value={marksForm.courseId}
                                onChange={(e) => {
                                    const courseId = e.target.value;
                                    setMarksForm({ 
                                        ...marksForm, 
                                        courseId,
                                        studentId: '' 
                                    });
                                }}
                                required
                            >
                                <option value="">Choose a course...</option>
                                {courses && courses.map(course => (
                                    <option key={course._id} value={course._id}>{course.title}</option>
                                ))}
                            </select>
                        </div>

                        {marksForm.courseId && (
                            <div className="marks-students-display">
                                <h3>Students in {courses && marksForm.courseId && courses.find(c => c._id === marksForm.courseId)?.title || 'Selected Course'}</h3>
                                <div className="students-grid">
                                    {courses && marksForm.courseId && courses.find(c => c._id === marksForm.courseId)?.students?.map(student => {
                                        if (!student) return null;
                                        return (
                                        <div key={student._id} className="student-marks-card">
                                            <h4>{student.name || 'Unknown'}</h4>
                                            <p className="student-email">{student.email || 'No email'}</p>
                                            
                                            <div className="marks-form-compact">
                                                <input
                                                    type="text"
                                                    placeholder="Subject"
                                                    defaultValue={marksForm.subject}
                                                    onChange={(e) => setMarksForm({ ...marksForm, subject: e.target.value })}
                                                    className="marks-input"
                                                />

                                                <select
                                                    defaultValue={marksForm.examType}
                                                    onChange={(e) => setMarksForm({ ...marksForm, examType: e.target.value })}
                                                    className="marks-input"
                                                >
                                                    <option value="">Select Exam Type</option>
                                                    <option value="midterm">Midterm</option>
                                                    <option value="final">Final</option>
                                                    <option value="quiz">Quiz</option>
                                                    <option value="assignment">Assignment</option>
                                                    <option value="test">Test</option>
                                                    <option value="classwork">Classwork</option>
                                                </select>

                                                <input
                                                    type="number"
                                                    placeholder="Marks Obtained"
                                                    defaultValue={marksForm.marks}
                                                    onChange={(e) => setMarksForm({ ...marksForm, marks: e.target.value })}
                                                    min="0"
                                                    className="marks-input"
                                                />

                                                <input
                                                    type="number"
                                                    placeholder="Total Marks"
                                                    defaultValue={marksForm.totalMarks}
                                                    onChange={(e) => setMarksForm({ ...marksForm, totalMarks: e.target.value })}
                                                    min="0"
                                                    className="marks-input"
                                                />

                                                <button 
                                                    type="button"
                                                    className="add-marks-btn"
                                                    onClick={async () => {
                                                        setLoading(true);
                                                        setError('');
                                                        setSuccess('');
                                                        
                                                        try {
                                                            const res = await fetch(`${baseURL}/teacher/marks`, {
                                                                method: 'POST',
                                                                headers: {
                                                                    'Content-Type': 'application/json',
                                                                    'Authorization': `Bearer ${token}`
                                                                },
                                                                body: JSON.stringify({
                                                                    studentId: student._id,
                                                                    courseId: marksForm.courseId,
                                                                    marks: parseInt(marksForm.marks),
                                                                    totalMarks: parseInt(marksForm.totalMarks),
                                                                    examType: marksForm.examType,
                                                                    subject: marksForm.subject
                                                                })
                                                            });

                                                            if (res.ok) {
                                                                setSuccess('Marks saved successfully!');
                                                                setMarksForm({ studentId: '', courseId: marksForm.courseId, marks: '', totalMarks: '100', examType: '', subject: '' });
                                                                fetchMarks();
                                                            } else {
                                                                const data = await res.json();
                                                                setError(data.message || 'Error saving marks');
                                                            }
                                                        } catch (err) {
                                                            setError('Error saving marks');
                                                        } finally {
                                                            setLoading(false);
                                                        }
                                                    }}
                                                    disabled={!marksForm.marks || !marksForm.totalMarks || !marksForm.examType || loading}
                                                >
                                                    💾 Save Marks
                                                </button>
                                            </div>
                                        </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleAddMarks} className="legacy-marks-form" style={{ display: 'none' }}>
                            <select
                                value={marksForm.courseId}
                                onChange={(e) => setMarksForm({ ...marksForm, courseId: e.target.value })}
                                required
                            >
                                <option value="">Select Course</option>
                                {courses && courses.map(course => (
                                    <option key={course._id} value={course._id}>{course.title}</option>
                                ))}
                            </select>

                            <select
                                value={marksForm.studentId}
                                onChange={(e) => setMarksForm({ ...marksForm, studentId: e.target.value })}
                                required
                            >
                                <option value="">Select Student</option>
                                {students && students.map(student => (
                                    <option key={student._id} value={student._id}>{student.name}</option>
                                ))}
                            </select>

                            <input
                                type="text"
                                placeholder="Subject (optional)"
                                value={marksForm.subject}
                                onChange={(e) => setMarksForm({ ...marksForm, subject: e.target.value })}
                            />

                            <select
                                value={marksForm.examType}
                                onChange={(e) => setMarksForm({ ...marksForm, examType: e.target.value })}
                                required
                            >
                                <option value="">Select Exam Type</option>
                                <option value="midterm">Midterm</option>
                                <option value="final">Final</option>
                                <option value="quiz">Quiz</option>
                                <option value="assignment">Assignment</option>
                            </select>

                            <input
                                type="number"
                                placeholder="Marks Obtained"
                                value={marksForm.marks}
                                onChange={(e) => setMarksForm({ ...marksForm, marks: e.target.value })}
                                min="0"
                                required
                            />

                            <input
                                type="number"
                                placeholder="Total Marks"
                                value={marksForm.totalMarks}
                                onChange={(e) => setMarksForm({ ...marksForm, totalMarks: e.target.value })}
                                min="0"
                                required
                            />

                            <button type="submit" disabled={loading}>Add Marks</button>
                        </form>
                    </div>

                    <div className="marks-list-section">
                        <h2>Recent Marks Entries</h2>
                        {marks.length === 0 ? (
                            <p>No marks recorded yet</p>
                        ) : (
                            <table className="marks-table">
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Course</th>
                                        <th>Subject</th>
                                        <th>Exam Type</th>
                                        <th>Marks</th>
                                        <th>Percentage</th>
                                        <th>Grade</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {marks.slice(0, 20).map(mark => (
                                        <tr key={mark._id}>
                                            <td>{mark.student?.name || 'Unknown'}</td>
                                            <td>{mark.course?.title || 'Unknown'}</td>
                                            <td>{mark.subject || '-'}</td>
                                            <td>{mark.examType || 'N/A'}</td>
                                            <td>{mark.marks || 0}/{mark.totalMarks || 0}</td>
                                            <td>{mark.percentage ? mark.percentage.toFixed(2) : 0}%</td>
                                            <td className={`grade-${mark.grade || 'N/A'}`}>{mark.grade || 'N/A'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TeacherDashboard;
