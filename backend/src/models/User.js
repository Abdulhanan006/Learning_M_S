const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    photo: { type: String }, // URL to the photo
    role: { type: String, enum: ['admin', 'student', 'teacher'], default: 'student' },
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }] // Courses this user is enrolled in
});

module.exports = mongoose.model('User', userSchema);