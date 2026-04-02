import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Assignments.css';

const Assignments = () => {
    const [assignments, setAssignments] = useState([]);
    const [filter, setFilter] = useState('all');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            const token = localStorage.getItem('token');
            const userId = localStorage.getItem('userId');

            // Mock assignments for now
            const mockAssignments = [
                {
                    id: 1,
                    title: 'JavaScript Fundamentals',
                    course: 'Web Development 101',
                    dueDate: new Date(Date.now() + 86400000 * 3),
                    status: 'pending',
                    description: 'Complete the JavaScript exercises from chapters 1-5',
                    submissionLink: null,
                },
                {
                    id: 2,
                    title: 'Database Design',
                    course: 'Database Systems',
                    dueDate: new Date(Date.now() + 86400000 * 7),
                    status: 'pending',
                    description: 'Design an ER diagram for an e-commerce system',
                    submissionLink: null,
                },
                {
                    id: 3,
                    title: 'React Components',
                    course: 'React Mastery',
                    dueDate: new Date(Date.now() - 86400000),
                    status: 'submitted',
                    description: 'Build 5 reusable React components',
                    submissionLink: 'submission_1234.pdf',
                    submissionDate: new Date(Date.now() - 86400000 * 2),
                },
                {
                    id: 4,
                    title: 'Python Data Analysis',
                    course: 'Data Science Basics',
                    dueDate: new Date(Date.now() - 86400000 * 3),
                    status: 'graded',
                    description: 'Analyze the provided dataset and create visualizations',
                    submissionLink: 'submission_5678.pdf',
                    submissionDate: new Date(Date.now() - 86400000 * 5),
                    grade: 'A',
                    feedback: 'Excellent analysis and clear visualizations!',
                },
            ];

            setAssignments(mockAssignments);
            setLoading(false);
        } catch (err) {
            setError('Error fetching assignments');
            setLoading(false);
        }
    };

    const getFilteredAssignments = () => {
        return assignments.filter((assignment) => {
            if (filter === 'all') return true;
            return assignment.status === filter;
        });
    };

    const getDaysUntilDue = (dueDate) => {
        const now = new Date();
        const due = new Date(dueDate);
        const diff = due - now;
        const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
        return days;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return '#f44336';
            case 'submitted':
                return '#ff9800';
            case 'graded':
                return '#4CAF50';
            default:
                return '#999';
        }
    };

    const filteredAssignments = getFilteredAssignments();

    if (loading) {
        return <div className="loading">Loading assignments...</div>;
    }

    return (
        <div className="assignments-container">
            <div className="assignments-header">
                <h1>My Assignments</h1>
                <button className="btn-back" onClick={() => navigate('/dashboard')}>
                    ← Back to Dashboard
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="assignments-filters">
                <button
                    className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All ({assignments.length})
                </button>
                <button
                    className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
                    onClick={() => setFilter('pending')}
                >
                    Pending ({assignments.filter((a) => a.status === 'pending').length})
                </button>
                <button
                    className={`filter-btn ${filter === 'submitted' ? 'active' : ''}`}
                    onClick={() => setFilter('submitted')}
                >
                    Submitted ({assignments.filter((a) => a.status === 'submitted').length})
                </button>
                <button
                    className={`filter-btn ${filter === 'graded' ? 'active' : ''}`}
                    onClick={() => setFilter('graded')}
                >
                    Graded ({assignments.filter((a) => a.status === 'graded').length})
                </button>
            </div>

            {filteredAssignments.length === 0 ? (
                <div className="no-assignments">
                    <p>No assignments in this category</p>
                </div>
            ) : (
                <div className="assignments-list">
                    {filteredAssignments.map((assignment) => (
                        <div key={assignment.id} className="assignment-card">
                            <div className="assignment-header">
                                <div>
                                    <h3>{assignment.title}</h3>
                                    <p className="course-name">{assignment.course}</p>
                                </div>
                                <span
                                    className="status-badge"
                                    style={{ backgroundColor: getStatusColor(assignment.status) }}
                                >
                                    {assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1)}
                                </span>
                            </div>

                            <div className="assignment-body">
                                <p className="description">{assignment.description}</p>

                                <div className="assignment-meta">
                                    {assignment.status === 'pending' && (
                                        <div className="meta-item">
                                            <span className="label">Due in:</span>
                                            <span className="value">
                                                {getDaysUntilDue(assignment.dueDate)} days
                                            </span>
                                        </div>
                                    )}

                                    {assignment.submissionDate && (
                                        <div className="meta-item">
                                            <span className="label">Submitted:</span>
                                            <span className="value">
                                                {new Date(assignment.submissionDate).toLocaleDateString()}
                                            </span>
                                        </div>
                                    )}

                                    {assignment.grade && (
                                        <div className="meta-item">
                                            <span className="label">Grade:</span>
                                            <span className="value grade">{assignment.grade}</span>
                                        </div>
                                    )}
                                </div>

                                {assignment.feedback && (
                                    <div className="feedback">
                                        <p className="feedback-label">Feedback:</p>
                                        <p className="feedback-text">{assignment.feedback}</p>
                                    </div>
                                )}
                            </div>

                            <div className="assignment-actions">
                                <button className="btn-view">View Details</button>
                                {assignment.status === 'pending' && (
                                    <button className="btn-submit">Submit Assignment</button>
                                )}
                                {assignment.submissionLink && (
                                    <button className="btn-download">Download Submission</button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Assignments;
