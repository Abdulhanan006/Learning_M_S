import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../styles/CourseForm.css';

const CourseForm = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        pdfNotes: [],
        quizzes: [],
        assignments: [],
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { courseId } = useParams();

    useEffect(() => {
        if (courseId) {
            fetchCourseDetails();
        }
    }, [courseId]);

    const fetchCourseDetails = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:5000/api/users/courses/${courseId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            if (response.ok) {
                setFormData(data);
            } else {
                setError('Failed to load course details');
            }
        } catch (err) {
            setError('Error connecting to server');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e, field) => {
        const files = Array.from(e.target.files);
        setFormData((prev) => ({
            ...prev,
            [field]: [...(prev[field] || []), ...files],
        }));
    };

    const handleRemoveFile = (field, index) => {
        setFormData((prev) => ({
            ...prev,
            [field]: prev[field].filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('category', formData.category);

            // Handle files
            formData.pdfNotes?.forEach((file) => {
                if (file instanceof File) {
                    data.append('pdfNotes', file);
                }
            });

            const method = courseId ? 'PUT' : 'POST';
            const url = courseId
                ? `http://localhost:5000/api/users/courses/${courseId}`
                : 'http://localhost:5000/api/users/courses';

            const response = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: data,
            });

            const responseData = await response.json();

            if (response.ok) {
                setSuccess(courseId ? 'Course updated successfully!' : 'Course created successfully!');
                setTimeout(() => navigate('/courses'), 2000);
            } else {
                setError(responseData.message || 'Failed to save course');
            }
        } catch (err) {
            setError('Error connecting to server');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="course-form-container">
            <div className="course-form-card">
                <h1>{courseId ? 'Edit Course' : 'Create Course'}</h1>
                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="title">Course Title</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            placeholder="Enter course title"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            placeholder="Enter course description"
                            rows="5"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="category">Category</label>
                        <input
                            type="text"
                            id="category"
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            required
                            placeholder="Enter course category"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="pdfNotes">PDF Notes</label>
                        <input
                            type="file"
                            id="pdfNotes"
                            multiple
                            accept=".pdf"
                            onChange={(e) => handleFileChange(e, 'pdfNotes')}
                        />
                        {formData.pdfNotes && formData.pdfNotes.length > 0 && (
                            <div className="file-list">
                                {formData.pdfNotes.map((file, index) => (
                                    <div key={index} className="file-item">
                                        <span>{file.name}</span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveFile('pdfNotes', index)}
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <button type="submit" disabled={loading} className="btn-submit">
                        {loading ? 'Saving...' : courseId ? 'Update Course' : 'Create Course'}
                    </button>
                </form>

                <button className="btn-back" onClick={() => navigate('/courses')}>
                    ← Back to Courses
                </button>
            </div>
        </div>
    );
};

export default CourseForm;
