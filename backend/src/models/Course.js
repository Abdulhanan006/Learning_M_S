const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    category: { type: String },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Teacher assigned to course
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Enrolled students
    pdfNotes: [{ type: String }], // Array of PDF URLs
    quizzes: [{ type: String }], // Array of quiz IDs or titles
    assignments: [{ type: String }], // Array of assignment IDs or titles
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Course', courseSchema);