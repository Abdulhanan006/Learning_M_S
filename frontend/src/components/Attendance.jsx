import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Attendance.css';

const Attendance = () => {
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchAttendance();
    }, []);

    const fetchAttendance = async () => {
        try {
            const token = localStorage.getItem('token');
            const userId = localStorage.getItem('userId');

            const response = await fetch(`http://localhost:5000/api/users/${userId}/attendance`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.ok) {
                const data = await response.json();
                setAttendance(data);
            } else {
                setError('Failed to fetch attendance records');
            }
        } catch (err) {
            setError('Error connecting to server');
        } finally {
            setLoading(false);
        }
    };

    const calculateAttendancePercentage = () => {
        if (attendance.length === 0) return 0;
        const present = attendance.filter((a) => a.status === 'present').length;
        return Math.round((present / attendance.length) * 100);
    };

    if (loading) {
        return <div className="loading">Loading attendance...</div>;
    }

    return (
        <div className="attendance-container">
            <div className="attendance-header">
                <h1>Attendance Record</h1>
                <button className="btn-back" onClick={() => navigate('/dashboard')}>
                    ← Back to Dashboard
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="attendance-summary">
                <div className="summary-card">
                    <h3>Overall Attendance</h3>
                    <div className="percentage">{calculateAttendancePercentage()}%</div>
                </div>
                <div className="summary-card">
                    <h3>Total Classes</h3>
                    <div className="count">{attendance.length}</div>
                </div>
                <div className="summary-card">
                    <h3>Present</h3>
                    <div className="count present">
                        {attendance.filter((a) => a.status === 'present').length}
                    </div>
                </div>
                <div className="summary-card">
                    <h3>Absent</h3>
                    <div className="count absent">
                        {attendance.filter((a) => a.status === 'absent').length}
                    </div>
                </div>
            </div>

            {attendance.length === 0 ? (
                <div className="no-records">
                    <p>No attendance records available</p>
                </div>
            ) : (
                <div className="attendance-table-container">
                    <table className="attendance-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Course</th>
                                <th>Status</th>
                                <th>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {attendance.map((record, index) => (
                                <tr key={index}>
                                    <td>{new Date(record.date).toLocaleDateString()}</td>
                                    <td>{record.course}</td>
                                    <td>
                                        <span className={`status-badge ${record.status}`}>
                                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                        </span>
                                    </td>
                                    <td>{record.time || '--:--'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default Attendance;
