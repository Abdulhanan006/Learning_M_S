import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Courses.css';

const CourseList = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchCourses();
    }, []);

    const fetchCourses = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:5000/api/users/courses', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            if (response.ok) {
                setCourses(data);
            } else {
                setError(data.message || 'Failed to fetch courses');
            }
        } catch (err) {
            setError('Error connecting to server');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCourse = () => {
        navigate('/create-course');
    };

    const handleViewCourse = (courseId) => {
        navigate(`/course/${courseId}`);
    };

    const handleDeleteCourse = async (courseId) => {
        if (!window.confirm('Are you sure you want to delete this course?')) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/users/courses/${courseId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                setCourses(courses.filter(course => course._id !== courseId));
            } else {
                setError('Failed to delete course');
            }
        } catch (err) {
            setError('Error deleting course');
        }
    };

    if (loading) {
        return <div className="loading">Loading courses...</div>;
    }

    return (
        <div className="course-container">
            <div className="course-header">
                <h1>Courses</h1>
                <button className="btn-create" onClick={handleCreateCourse}>
                    + Create Course
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            {courses.length === 0 ? (
                <div className="no-courses">
                    <p>No courses available. Create one to get started!</p>
                </div>
            ) : (
                <div className="courses-grid">
                    {courses.map((course) => (
                        <div key={course._id} className="course-card">
                            <h3>{course.title}</h3>
                            <p className="course-category">{course.category}</p>
                            <p className="course-description">{course.description}</p>
                            <div className="course-info">
                                <span className="badge">Quizzes: {course.quizzes?.length || 0}</span>
                                <span className="badge">Assignments: {course.assignments?.length || 0}</span>
                            </div>
                            <div className="course-actions">
                                <button
                                    className="btn-view"
                                    onClick={() => handleViewCourse(course._id)}
                                >
                                    View
                                </button>
                                <button
                                    className="btn-edit"
                                    onClick={() => navigate(`/edit-course/${course._id}`)}
                                >
                                    Edit
                                </button>
                                <button
                                    className="btn-delete"
                                    onClick={() => handleDeleteCourse(course._id)}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default CourseList;
