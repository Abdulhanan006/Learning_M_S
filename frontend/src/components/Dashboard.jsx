import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Dashboard.css';

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [courses, setCourses] = useState([]);
    const [announcements, setAnnouncements] = useState([]);
    const [stats, setStats] = useState({
        enrolledCourses: 0,
        completedCourses: 0,
        pendingAssignments: 0,
    });
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const userId = localStorage.getItem('userId');

            // Fetch user data
            const userResponse = await fetch(`http://localhost:5000/api/users/${userId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (userResponse.ok) {
                const userData = await userResponse.json();
                setUser(userData);
            }

            // Fetch courses
            const coursesResponse = await fetch('http://localhost:5000/api/users/courses', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (coursesResponse.ok) {
                const coursesData = await coursesResponse.json();
                setCourses(coursesData.slice(0, 5));
                setStats((prev) => ({
                    ...prev,
                    enrolledCourses: coursesData.length,
                }));
            }

            // Mock announcements data
            setAnnouncements([
                {
                    id: 1,
                    title: 'Welcome to LMS',
                    message: 'Welcome to our Learning Management System. Start exploring courses today!',
                    date: new Date().toLocaleDateString(),
                },
                {
                    id: 2,
                    title: 'New Course Available',
                    message: 'Check out our newly released course on Advanced JavaScript.',
                    date: new Date(Date.now() - 86400000).toLocaleDateString(),
                },
            ]);

            setLoading(false);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        localStorage.removeItem('role');
        navigate('/login');
    };

    const handleNavigateToCourses = () => {
        navigate('/courses');
    };

    if (loading) {
        return <div className="loading">Loading dashboard...</div>;
    }

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="header-content">
                    <h1>Welcome, {user?.name || 'User'}!</h1>
                    <button className="btn-logout" onClick={handleLogout}>
                        Logout
                    </button>
                </div>
            </header>

            <div className="dashboard-content">
                {/* Stats Section */}
                <section className="stats-section">
                    <div className="stat-card">
                        <div className="stat-icon">📚</div>
                        <div className="stat-info">
                            <h3>{stats.enrolledCourses}</h3>
                            <p>Enrolled Courses</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">✅</div>
                        <div className="stat-info">
                            <h3>{stats.completedCourses}</h3>
                            <p>Completed Courses</p>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">📝</div>
                        <div className="stat-info">
                            <h3>{stats.pendingAssignments}</h3>
                            <p>Pending Assignments</p>
                        </div>
                    </div>
                </section>

                <div className="dashboard-grid">
                    {/* Recent Courses Section */}
                    <section className="recent-courses">
                        <div className="section-header">
                            <h2>Recent Courses</h2>
                            <button className="btn-view-all" onClick={handleNavigateToCourses}>
                                View All →
                            </button>
                        </div>

                        {courses.length === 0 ? (
                            <div className="empty-state">
                                <p>No courses available yet. Start learning today!</p>
                                <button className="btn-explore" onClick={handleNavigateToCourses}>
                                    Explore Courses
                                </button>
                            </div>
                        ) : (
                            <div className="courses-list">
                                {courses.map((course) => (
                                    <div key={course._id} className="course-item">
                                        <h3>{course.title}</h3>
                                        <p className="course-category">{course.category}</p>
                                        <p className="course-desc">{course.description}</p>
                                        <div className="course-progress">
                                            <div className="progress-bar">
                                                <div
                                                    className="progress-fill"
                                                    style={{ width: '45%' }}
                                                ></div>
                                            </div>
                                            <span className="progress-text">45% Complete</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Announcements Section */}
                    <section className="announcements">
                        <h2>Announcements</h2>
                        <div className="announcements-list">
                            {announcements.map((announcement) => (
                                <div key={announcement.id} className="announcement-item">
                                    <h4>{announcement.title}</h4>
                                    <p>{announcement.message}</p>
                                    <span className="announcement-date">{announcement.date}</span>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Quick Actions */}
                <section className="quick-actions">
                    <h2>Quick Actions</h2>
                    <div className="actions-grid">
                        <button className="action-btn" onClick={handleNavigateToCourses}>
                            <span className="action-icon">📚</span>
                            <span className="action-text">Browse Courses</span>
                        </button>
                        <button className="action-btn" onClick={() => navigate('/assignments')}>
                            <span className="action-icon">📝</span>
                            <span className="action-text">My Assignments</span>
                        </button>
                        <button className="action-btn" onClick={() => navigate('/attendance')}>
                            <span className="action-icon">✓</span>
                            <span className="action-text">Attendance</span>
                        </button>
                        <button className="action-btn" onClick={() => navigate('/messages')}>
                            <span className="action-icon">💬</span>
                            <span className="action-text">Messages</span>
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Dashboard;
