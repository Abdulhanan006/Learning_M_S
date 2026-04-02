import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import '../styles/AttendanceCalendar.css';

const AttendanceCalendar = ({ attendanceData = [], courseFilter = '' }) => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [filteredAttendance, setFilteredAttendance] = useState([]);
    const [selectedDateRecord, setSelectedDateRecord] = useState(null);

    useEffect(() => {
        // Filter attendance by course if selected
        if (courseFilter) {
            const filtered = attendanceData.filter(record => record.course?._id === courseFilter);
            setFilteredAttendance(filtered);
        } else {
            setFilteredAttendance(attendanceData);
        }
    }, [attendanceData, courseFilter]);

    // Get attendance status for a specific date
    const getAttendanceForDate = (date) => {
        const dateString = new Date(date).toLocaleDateString('en-CA'); // YYYY-MM-DD format
        return filteredAttendance.find(record => 
            new Date(record.date).toLocaleDateString('en-CA') === dateString
        );
    };

    // Check if date has attendance record
    const hasAttendance = (date) => {
        return getAttendanceForDate(date) !== undefined;
    };

    // Get tile class based on attendance status
    const getTileClass = (date) => {
        const record = getAttendanceForDate(date);
        if (!record) return '';
        return `attendance-${record.status}`;
    };

    // Handle calendar tile click
    const handleDateClick = (date) => {
        setSelectedDate(date);
        const record = getAttendanceForDate(date);
        setSelectedDateRecord(record);
    };

    // Get statistics
    const stats = {
        total: filteredAttendance.length,
        present: filteredAttendance.filter(r => r.status === 'present').length,
        absent: filteredAttendance.filter(r => r.status === 'absent').length,
        leave: filteredAttendance.filter(r => r.status === 'leave').length
    };

    const percentage = stats.total > 0 ? ((stats.present / stats.total) * 100).toFixed(1) : 0;

    return (
        <div className="attendance-calendar-container">
            <div className="calendar-wrapper">
                <h3 className="calendar-title">Attendance Calendar</h3>
                
                <div className="calendar-stats">
                    <div className="stat-card total">
                        <span className="stat-label">Total Days</span>
                        <span className="stat-value">{stats.total}</span>
                    </div>
                    <div className="stat-card present">
                        <span className="stat-label">Present</span>
                        <span className="stat-value">{stats.present}</span>
                    </div>
                    <div className="stat-card absent">
                        <span className="stat-label">Absent</span>
                        <span className="stat-value">{stats.absent}</span>
                    </div>
                    <div className="stat-card leave">
                        <span className="stat-label">Leave</span>
                        <span className="stat-value">{stats.leave}</span>
                    </div>
                    <div className="stat-card percentage">
                        <span className="stat-label">Attendance %</span>
                        <span className="stat-value">{percentage}%</span>
                    </div>
                </div>

                <div className="calendar-main">
                    <Calendar
                        onChange={handleDateClick}
                        value={selectedDate}
                        tileClassName={({ date }) => getTileClass(date)}
                        tileContent={({ date }) => {
                            const record = getAttendanceForDate(date);
                            return record ? (
                                <div className="tile-status-badge">{record.status[0].toUpperCase()}</div>
                            ) : null;
                        }}
                    />
                </div>

                {selectedDateRecord && (
                    <div className="date-detail">
                        <h4>Details for {selectedDate.toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        })}</h4>
                        <div className="detail-content">
                            <div className="detail-item">
                                <span className="label">Course:</span>
                                <span className="value">{selectedDateRecord.course?.title || 'N/A'}</span>
                            </div>
                            <div className="detail-item">
                                <span className="label">Status:</span>
                                <span className={`value status-${selectedDateRecord.status}`}>
                                    {selectedDateRecord.status.toUpperCase()}
                                </span>
                            </div>
                            {selectedDateRecord.time && (
                                <div className="detail-item">
                                    <span className="label">Time:</span>
                                    <span className="value">{selectedDateRecord.time}</span>
                                </div>
                            )}
                            {selectedDateRecord.notes && (
                                <div className="detail-item">
                                    <span className="label">Notes:</span>
                                    <span className="value">{selectedDateRecord.notes}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {!selectedDateRecord && (
                    <div className="date-detail empty">
                        <p>No attendance record for this date</p>
                    </div>
                )}
            </div>

            <div className="calendar-legend">
                <h4>Legend</h4>
                <div className="legend-item present">
                    <span className="legend-color"></span>
                    <span>Present</span>
                </div>
                <div className="legend-item absent">
                    <span className="legend-color"></span>
                    <span>Absent</span>
                </div>
                <div className="legend-item leave">
                    <span className="legend-color"></span>
                    <span>Leave</span>
                </div>
            </div>
        </div>
    );
};

export default AttendanceCalendar;
