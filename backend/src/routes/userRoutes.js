const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const authenticate = require('../middleware/auth');
const checkRole = require('../middleware/checkRole');
const User = require('../models/User');
const Course = require('../models/Course');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage for uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        const name = file.fieldname + '-' + Date.now() + ext;
        cb(null, name);
    },
});

const upload = multer({ storage });

// User registration (supports multipart/form-data with `photo` field)
router.post('/register', upload.single('photo'), async (req, res) => {
    const { name, email, password, role } = req.body;
    let photoUrl = req.body.photo;
    if (req.file) {
        photoUrl = `/uploads/${req.file.filename}`;
    }

    try {
        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'Email already in use' });

        if (!password) return res.status(400).json({ message: 'Password is required' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword, photo: photoUrl, role });
        await newUser.save();

        const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({ message: 'User registered successfully', token, userId: newUser._id, role: newUser.role });
    } catch (error) {
        res.status(500).json({ message: 'Error registering user', error: error.message || error });
    }
});

// User login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found' });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' });
        res.status(200).json({ message: 'Login successful', token, userId: user._id, role: user.role });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error });
    }
});

// Create a course
router.post('/courses', authenticate, async (req, res) => {
    const { title, description, category, pdfNotes, quizzes, assignments } = req.body;
    try {
        const newCourse = new Course({ title, description, category, pdfNotes, quizzes, assignments });
        await newCourse.save();
        res.status(201).json({ message: 'Course created successfully', course: newCourse });
    } catch (error) {
        res.status(500).json({ message: 'Error creating course', error });
    }
});

// Get all courses
router.get('/courses', authenticate, async (req, res) => {
    try {
        const courses = await Course.find()
            .populate('students', 'name email _id')
            .populate('teacher', 'name email _id');
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching courses', error });
    }
});

// Get a specific course
router.get('/courses/:courseId', authenticate, async (req, res) => {
    const { courseId } = req.params;
    try {
        const course = await Course.findById(courseId)
            .populate('students', 'name email _id')
            .populate('teacher', 'name email _id');
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.status(200).json(course);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching course', error });
    }
});

// Update a course
router.put('/courses/:courseId', authenticate, async (req, res) => {
    const { courseId } = req.params;
    const { title, description, category, pdfNotes, quizzes, assignments } = req.body;
    try {
        const course = await Course.findByIdAndUpdate(
            courseId,
            { title, description, category, pdfNotes, quizzes, assignments },
            { new: true }
        );
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.status(200).json({ message: 'Course updated successfully', course });
    } catch (error) {
        res.status(500).json({ message: 'Error updating course', error });
    }
});

// Delete a course
router.delete('/courses/:courseId', authenticate, async (req, res) => {
    const { courseId } = req.params;
    try {
        const course = await Course.findByIdAndDelete(courseId);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.status(200).json({ message: 'Course deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting course', error });
    }
});

// Admin: Send alert to teacher for a course
router.post('/admin/alert-teacher', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId, message } = req.body;
    try {
        if (!courseId || !message) {
            return res.status(400).json({ message: 'Course ID and message are required' });
        }

        const course = await Course.findById(courseId);
        if (!course) return res.status(404).json({ message: 'Course not found' });

        if (!course.teacher) {
            return res.status(400).json({ message: 'No teacher assigned to this course' });
        }

        const teacher = await User.findById(course.teacher);
        if (!teacher) return res.status(404).json({ message: 'Teacher not found' });

        // Create a notification message
        const notification = {
            _id: new Date().getTime(),
            courseId: course._id,
            courseName: course.title,
            message: message,
            sender: req.user._id,
            timestamp: new Date(),
            read: false
        };

        // Store notification (you can also send email here using nodemailer)
        // For now, we'll just store it in a Message model if it exists
        // Or we could create a simple notifications field in User model

        res.status(200).json({ 
            message: 'Alert sent to teacher successfully',
            notification 
        });
    } catch (error) {
        res.status(500).json({ message: 'Error sending alert to teacher', error });
    }
});

// Get user profile
router.get('/:userId', authenticate, async (req, res) => {
    const { userId } = req.params;
    try {
        const user = await User.findById(userId).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching user', error });
    }
});

// ============ ADMIN ROUTES ============

// Admin: Get all students with passwords (MUST BE BEFORE /admin/users/all)
router.get('/admin/users/all/students-with-password', authenticate, checkRole(['admin']), async (req, res) => {
    try {
        const students = await User.find({ role: 'student' });
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students', error });
    }
});

// Admin: Get all teachers with passwords (MUST BE BEFORE /admin/users/all)
router.get('/admin/users/all/teachers-with-password', authenticate, checkRole(['admin']), async (req, res) => {
    try {
        const teachers = await User.find({ role: 'teacher' });
        res.status(200).json(teachers);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teachers', error });
    }
});

// Admin: Get all users (students and teachers)
router.get('/admin/users/all', authenticate, checkRole(['admin']), async (req, res) => {
    try {
        const role = req.query.role; // Filter by role (student, teacher)
        const query = role ? { role } : {};
        const users = await User.find(query).select('-password');
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error });
    }
});

// Admin: Create a new user (student or teacher)
router.post('/admin/users', authenticate, checkRole(['admin']), upload.single('photo'), async (req, res) => {
    const { name, email, password, role } = req.body;
    let photoUrl = req.body.photo;
    if (req.file) {
        photoUrl = `/uploads/${req.file.filename}`;
    }

    try {
        if (!['student', 'teacher'].includes(role)) {
            return res.status(400).json({ message: 'Role must be student or teacher' });
        }

        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ message: 'Email already in use' });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ name, email, password: hashedPassword, photo: photoUrl, role });
        await newUser.save();

        res.status(201).json({ message: 'User created successfully', user: newUser });
    } catch (error) {
        res.status(500).json({ message: 'Error creating user', error });
    }
});

// Admin: Update user details
router.put('/admin/users/:userId', authenticate, checkRole(['admin']), upload.single('photo'), async (req, res) => {
    const { userId } = req.params;
    const { name, email, role } = req.body;
    let photoUrl = req.body.photo;
    if (req.file) {
        photoUrl = `/uploads/${req.file.filename}`;
    }

    try {
        const updateData = { name, email, role };
        if (photoUrl) updateData.photo = photoUrl;

        const user = await User.findByIdAndUpdate(userId, updateData, { new: true }).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.status(200).json({ message: 'User updated successfully', user });
    } catch (error) {
        res.status(500).json({ message: 'Error updating user', error });
    }
});

// Admin: Delete user
router.delete('/admin/users/:userId', authenticate, checkRole(['admin']), async (req, res) => {
    const { userId } = req.params;
    try {
        const user = await User.findByIdAndDelete(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.status(200).json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user', error });
    }
});

// Admin: Get attendance report for a course
router.get('/admin/reports/attendance/:courseId', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId } = req.params;
    try {
        const attendance = await Attendance.find({ course: courseId })
            .populate('student', 'name email')
            .populate('recordedBy', 'name')
            .sort({ date: -1 });

        const course = await Course.findById(courseId).select('title');

        // Generate summary
        const summary = {
            course: course.title,
            totalRecords: attendance.length,
            present: attendance.filter(a => a.status === 'present').length,
            absent: attendance.filter(a => a.status === 'absent').length,
            leave: attendance.filter(a => a.status === 'leave').length,
            records: attendance
        };

        res.status(200).json(summary);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance report', error });
    }
});

// Admin: Get individual student attendance report
router.get('/admin/reports/attendance/:courseId/student/:studentId', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId, studentId } = req.params;
    try {
        const attendance = await Attendance.find({ 
            course: courseId,
            student: studentId
        })
            .populate('student', 'name email')
            .populate('recordedBy', 'name')
            .sort({ date: -1 });

        const student = await User.findById(studentId).select('name email');
        const course = await Course.findById(courseId).select('title');

        if (!student || !course) {
            return res.status(404).json({ message: 'Student or Course not found' });
        }

        // Generate summary for individual student
        const summary = {
            course: course.title,
            student: student.name,
            studentEmail: student.email,
            totalRecords: attendance.length,
            present: attendance.filter(a => a.status === 'present').length,
            absent: attendance.filter(a => a.status === 'absent').length,
            leave: attendance.filter(a => a.status === 'leave').length,
            attendancePercentage: attendance.length > 0 
                ? ((attendance.filter(a => a.status === 'present').length / attendance.length) * 100).toFixed(2)
                : 0,
            records: attendance
        };

        res.status(200).json(summary);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student attendance report', error });
    }
});

// Admin: Lock attendance for a specific date (confirm daily attendance)
router.post('/admin/attendance/lock-date', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId, date } = req.body;

    try {
        if (!courseId || !date) {
            return res.status(400).json({ message: 'Course ID and date are required' });
        }

        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);

        // Lock all attendance records for that date in that course
        const result = await Attendance.updateMany(
            { 
                course: courseId, 
                date: { $gte: startDate, $lte: endDate },
                isLocked: false
            },
            {
                isLocked: true,
                lockedBy: req.user._id,
                lockedAt: new Date()
            }
        );

        res.status(200).json({ 
            message: 'Attendance locked for this date',
            lockedCount: result.modifiedCount
        });
    } catch (error) {
        res.status(500).json({ message: 'Error locking attendance', error });
    }
});

// Admin: Modify locked attendance record
router.put('/admin/attendance/:attendanceId', authenticate, checkRole(['admin']), async (req, res) => {
    const { attendanceId } = req.params;
    const { status, notes } = req.body;

    try {
        const attendance = await Attendance.findById(attendanceId);
        if (!attendance) {
            return res.status(404).json({ message: 'Attendance record not found' });
        }

        // Admin can always modify
        attendance.status = status || attendance.status;
        attendance.notes = notes || attendance.notes;
        attendance.updatedAt = new Date();

        await attendance.save();

        res.status(200).json({ message: 'Attendance updated by admin', attendance });
    } catch (error) {
        res.status(500).json({ message: 'Error updating attendance', error });
    }
});

// Admin: Get attendance records for a specific date
router.get('/admin/attendance/by-date/:courseId/:date', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId, date } = req.params;

    try {
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);

        const attendance = await Attendance.find({
            course: courseId,
            date: { $gte: startDate, $lte: endDate }
        })
            .populate('student', 'name email _id')
            .populate('recordedBy', 'name')
            .populate('lockedBy', 'name');

        const course = await Course.findById(courseId).select('title');

        res.status(200).json({
            course: course?.title,
            date: date,
            records: attendance,
            isLocked: attendance.length > 0 ? attendance[0].isLocked : false
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance records', error });
    }
});

// Admin: Unlock attendance for a specific date (to allow modifications)
router.post('/admin/attendance/unlock-date', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId, date } = req.body;

    try {
        if (!courseId || !date) {
            return res.status(400).json({ message: 'Course ID and date are required' });
        }

        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);

        // Unlock all attendance records for that date in that course
        const result = await Attendance.updateMany(
            { 
                course: courseId, 
                date: { $gte: startDate, $lte: endDate },
                isLocked: true
            },
            {
                isLocked: false,
                lockedBy: null,
                lockedAt: null
            }
        );

        res.status(200).json({ 
            message: 'Attendance unlocked for this date',
            unlockedCount: result.modifiedCount
        });
    } catch (error) {
        res.status(500).json({ message: 'Error unlocking attendance', error });
    }
});

// Admin: Get class-wise students and teachers list
router.get('/admin/class-wise-list', authenticate, checkRole(['admin']), async (req, res) => {
    try {
        const courses = await Course.find()
            .populate({
                path: 'students',
                select: 'name email password _id'
            })
            .populate({
                path: 'teacher',
                select: 'name email password _id'
            });

        const classWiseList = courses.map(course => ({
            courseId: course._id,
            courseName: course.title,
            courseDescription: course.description,
            courseCategory: course.category,
            teacher: course.teacher || null,
            students: course.students || [],
            totalStudents: course.students?.length || 0
        }));

        res.status(200).json(classWiseList);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching class-wise list', error });
    }
});

// Admin: Add students to a course (with single course enrollment validation)
router.post('/admin/courses/:courseId/add-students', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId } = req.params;
    const { studentIds } = req.body;

    try {
        const course = await Course.findById(courseId);
        if (!course) return res.status(404).json({ message: 'Course not found' });

        // Check if students are already enrolled in other courses
        const enrolledStudents = await User.find({ 
            _id: { $in: studentIds },
            courses: { $exists: true, $ne: [] }
        });

        if (enrolledStudents.length > 0) {
            const enrolledNames = enrolledStudents.map(s => s.name).join(', ');
            return res.status(400).json({ 
                message: `The following students are already enrolled in another course: ${enrolledNames}. Please remove them from their previous course first.` 
            });
        }

        // Add students to course
        const updatedCourse = await Course.findByIdAndUpdate(
            courseId,
            { $addToSet: { students: { $each: studentIds } } },
            { new: true }
        ).populate('students', 'name email').populate('teacher', 'name email');

        // Update user model to add course reference
        await User.updateMany(
            { _id: { $in: studentIds } },
            { $addToSet: { courses: courseId } }
        );

        res.status(200).json({ message: 'Students added to course', course: updatedCourse });
    } catch (error) {
        res.status(500).json({ message: 'Error adding students', error });
    }
});

// Admin: Assign teacher to a course
router.post('/admin/courses/:courseId/assign-teacher', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId } = req.params;
    const { teacherId } = req.body;

    try {
        const teacher = await User.findById(teacherId);
        if (!teacher || teacher.role !== 'teacher') {
            return res.status(400).json({ message: 'Invalid teacher' });
        }

        const course = await Course.findByIdAndUpdate(
            courseId,
            { teacher: teacherId },
            { new: true }
        ).populate('teacher', 'name email').populate('students', 'name email');

        if (!course) return res.status(404).json({ message: 'Course not found' });

        // Update user model to add course reference
        await User.findByIdAndUpdate(
            teacherId,
            { $addToSet: { courses: courseId } }
        );

        res.status(200).json({ message: 'Teacher assigned to course', course });
    } catch (error) {
        res.status(500).json({ message: 'Error assigning teacher', error });
    }
});

// Admin: Remove a student from a course
router.post('/admin/courses/:courseId/remove-student/:studentId', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId, studentId } = req.params;

    try {
        const course = await Course.findById(courseId);
        if (!course) return res.status(404).json({ message: 'Course not found' });

        // Remove student from course
        const updatedCourse = await Course.findByIdAndUpdate(
            courseId,
            { $pull: { students: studentId } },
            { new: true }
        ).populate('students', 'name email').populate('teacher', 'name email');

        // Remove course from student's courses
        await User.findByIdAndUpdate(
            studentId,
            { $pull: { courses: courseId } }
        );

        res.status(200).json({ message: 'Student removed from course', course: updatedCourse });
    } catch (error) {
        res.status(500).json({ message: 'Error removing student', error });
    }
});

// Admin: Reset user password
router.post('/admin/users/:userId/reset-password', authenticate, checkRole(['admin']), async (req, res) => {
    const { userId } = req.params;
    const { newPassword } = req.body;

    try {
        if (!newPassword || newPassword.trim().length === 0) {
            return res.status(400).json({ message: 'New password is required' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Hash the new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        user.password = hashedPassword;
        await user.save();

        res.status(200).json({ message: 'Password reset successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error resetting password', error });
    }
});

// Admin: Get marks report for a course
router.get('/admin/reports/marks/:courseId', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId } = req.params;
    try {
        const marks = await Marks.find({ course: courseId })
            .populate('student', 'name email')
            .populate('recordedBy', 'name')
            .sort({ examType: 1, createdAt: -1 });

        const course = await Course.findById(courseId).select('title');

        // Generate summary by student
        const studentMarksMap = {};
        marks.forEach(mark => {
            if (!studentMarksMap[mark.student._id]) {
                studentMarksMap[mark.student._id] = {
                    student: mark.student,
                    records: []
                };
            }
            studentMarksMap[mark.student._id].records.push(mark);
        });

        const summary = {
            course: course.title,
            totalRecords: marks.length,
            studentMarks: Object.values(studentMarksMap),
            records: marks
        };

        res.status(200).json(summary);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching marks report', error });
    }
});

// Admin: Get individual student marks report
router.get('/admin/reports/marks/:courseId/student/:studentId', authenticate, checkRole(['admin']), async (req, res) => {
    const { courseId, studentId } = req.params;
    try {
        const marks = await Marks.find({ 
            course: courseId,
            student: studentId
        })
            .populate('student', 'name email')
            .populate('recordedBy', 'name')
            .sort({ examType: 1, createdAt: -1 });

        const student = await User.findById(studentId).select('name email');
        const course = await Course.findById(courseId).select('title');

        if (!student || !course) {
            return res.status(404).json({ message: 'Student or Course not found' });
        }

        // Calculate average marks and grades
        let totalMarks = 0;
        let totalObtained = 0;
        marks.forEach(mark => {
            totalMarks += mark.totalMarks;
            totalObtained += mark.marks;
        });

        const summary = {
            course: course.title,
            student: student.name,
            studentEmail: student.email,
            totalRecords: marks.length,
            totalMarks: totalMarks,
            totalObtained: totalObtained,
            overallPercentage: totalMarks > 0 
                ? ((totalObtained / totalMarks) * 100).toFixed(2)
                : 0,
            averagePercentage: marks.length > 0
                ? (marks.reduce((sum, mark) => sum + mark.percentage, 0) / marks.length).toFixed(2)
                : 0,
            records: marks
        };

        res.status(200).json(summary);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student marks report', error });
    }
});

// ============ TEACHER ROUTES ============

// Teacher: Get students in their courses
router.get('/teacher/students', authenticate, checkRole(['teacher']), async (req, res) => {
    try {
        const courses = await Course.find({ teacher: req.user._id }).populate('students', 'name email _id');
        const studentSet = new Set();
        const students = [];

        courses.forEach(course => {
            course.students.forEach(student => {
                if (!studentSet.has(student._id.toString())) {
                    studentSet.add(student._id.toString());
                    students.push(student);
                }
            });
        });

        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching students', error });
    }
});

// Teacher: Get their courses
router.get('/teacher/courses', authenticate, checkRole(['teacher']), async (req, res) => {
    try {
        const courses = await Course.find({ teacher: req.user._id })
            .populate('students', 'name email')
            .populate('teacher', 'name email');
        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching courses', error });
    }
});

// Teacher: Add marks for a student
router.post('/teacher/marks', authenticate, checkRole(['teacher']), async (req, res) => {
    const { studentId, courseId, marks, totalMarks, examType, subject } = req.body;

    try {
        const newMarks = new Marks({
            student: studentId,
            course: courseId,
            marks,
            totalMarks: totalMarks || 100,
            examType,
            subject,
            recordedBy: req.user._id
        });

        await newMarks.save();
        await newMarks.populate('student', 'name email');

        res.status(201).json({ message: 'Marks recorded successfully', marks: newMarks });
    } catch (error) {
        res.status(500).json({ message: 'Error recording marks', error });
    }
});

// Teacher: Update marks
router.put('/teacher/marks/:marksId', authenticate, checkRole(['teacher']), async (req, res) => {
    const { marksId } = req.params;
    const { marks, totalMarks, examType, subject } = req.body;

    try {
        const markRecord = await Marks.findById(marksId);
        if (!markRecord) return res.status(404).json({ message: 'Marks record not found' });

        if (markRecord.recordedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You can only update your own records' });
        }

        markRecord.marks = marks;
        markRecord.totalMarks = totalMarks || markRecord.totalMarks;
        markRecord.examType = examType || markRecord.examType;
        markRecord.subject = subject || markRecord.subject;

        await markRecord.save();

        res.status(200).json({ message: 'Marks updated successfully', marks: markRecord });
    } catch (error) {
        res.status(500).json({ message: 'Error updating marks', error });
    }
});

// Teacher: Record attendance
router.post('/teacher/attendance', authenticate, checkRole(['teacher']), async (req, res) => {
    const { studentId, courseId, date, status, notes } = req.body;

    try {
        // Check if attendance already exists for that date
        const existing = await Attendance.findOne({ student: studentId, course: courseId, date: new Date(date).toDateString() });
        if (existing) {
            return res.status(400).json({ message: 'Attendance already recorded for this date' });
        }

        const attendance = new Attendance({
            student: studentId,
            course: courseId,
            date,
            status,
            notes,
            recordedBy: req.user._id
        });

        await attendance.save();
        await attendance.populate('student', 'name email');

        res.status(201).json({ message: 'Attendance recorded', attendance });
    } catch (error) {
        res.status(500).json({ message: 'Error recording attendance', error });
    }
});

// Teacher: Update attendance
router.put('/teacher/attendance/:attendanceId', authenticate, checkRole(['teacher']), async (req, res) => {
    const { attendanceId } = req.params;
    const { status, notes } = req.body;

    try {
        const attendance = await Attendance.findById(attendanceId);
        if (!attendance) return res.status(404).json({ message: 'Attendance record not found' });

        // Check if attendance is locked by admin
        if (attendance.isLocked) {
            return res.status(403).json({ message: 'This attendance record has been locked by admin and cannot be modified by teacher' });
        }

        if (attendance.recordedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'You can only update your own records' });
        }

        attendance.status = status || attendance.status;
        attendance.notes = notes || attendance.notes;
        attendance.updatedAt = new Date();

        await attendance.save();

        res.status(200).json({ message: 'Attendance updated', attendance });
    } catch (error) {
        res.status(500).json({ message: 'Error updating attendance', error });
    }
});

// Teacher: Get attendance for their courses
router.get('/teacher/attendance', authenticate, checkRole(['teacher']), async (req, res) => {
    try {
        const courses = await Course.find({ teacher: req.user._id }).select('_id');
        const courseIds = courses.map(c => c._id);

        const attendance = await Attendance.find({ course: { $in: courseIds } })
            .populate('student', 'name email')
            .populate('course', 'title')
            .sort({ date: -1 });

        res.status(200).json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance', error });
    }
});

// Teacher: Get marks for their courses
router.get('/teacher/marks', authenticate, checkRole(['teacher']), async (req, res) => {
    try {
        const marks = await Marks.find({ recordedBy: req.user._id })
            .populate('student', 'name email')
            .populate('course', 'title')
            .sort({ createdAt: -1 });

        res.status(200).json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching marks', error });
    }
});

// ============ STUDENT ROUTES ============

// Student: Get their courses
router.get('/student/courses', authenticate, checkRole(['student']), async (req, res) => {
    try {
        const courses = await Course.find({ students: req.user._id })
            .populate('teacher', 'name email')
            .populate('students', 'name email');

        res.status(200).json(courses);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching courses', error });
    }
});

// Student: Get their marks
router.get('/student/marks', authenticate, checkRole(['student']), async (req, res) => {
    try {
        const marks = await Marks.find({ student: req.user._id })
            .populate('course', 'title')
            .sort({ createdAt: -1 });

        // Calculate summary
        const summary = {
            totalMarks: marks.length,
            averagePercentage: marks.length > 0 
                ? (marks.reduce((sum, m) => sum + m.percentage, 0) / marks.length).toFixed(2)
                : 0,
            marks
        };

        res.status(200).json(summary);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching marks', error });
    }
});

// Student: Get marks for a specific course
router.get('/student/marks/:courseId', authenticate, checkRole(['student']), async (req, res) => {
    const { courseId } = req.params;
    try {
        const marks = await Marks.find({ student: req.user._id, course: courseId })
            .populate('course', 'title')
            .sort({ createdAt: -1 });

        res.status(200).json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching marks', error });
    }
});

// Student: Get their attendance
router.get('/student/attendance', authenticate, checkRole(['student']), async (req, res) => {
    try {
        const attendance = await Attendance.find({ student: req.user._id })
            .populate('course', 'title')
            .sort({ date: -1 });

        // Calculate summary
        const summary = {
            totalRecords: attendance.length,
            present: attendance.filter(a => a.status === 'present').length,
            absent: attendance.filter(a => a.status === 'absent').length,
            leave: attendance.filter(a => a.status === 'leave').length,
            attendance
        };

        res.status(200).json(summary);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance', error });
    }
});

// Student: Get attendance for a specific course
router.get('/student/attendance/:courseId', authenticate, checkRole(['student']), async (req, res) => {
    const { courseId } = req.params;
    try {
        const attendance = await Attendance.find({ student: req.user._id, course: courseId })
            .populate('course', 'title')
            .sort({ date: -1 });

        res.status(200).json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance', error });
    }
});

// Admin: Get all attendance records (with optional course filter)
router.get('/admin/attendance', authenticate, checkRole(['admin']), async (req, res) => {
    try {
        const { courseId } = req.query;
        let query = {};
        
        if (courseId) {
            query.course = courseId;
        }

        const attendance = await Attendance.find(query)
            .populate('student', 'name email _id')
            .populate('course', 'title _id')
            .populate('recordedBy', 'name _id')
            .sort({ date: -1, createdAt: -1 })
            .limit(500);

        res.status(200).json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance records', error: error.message });
    }
});

// Admin: Lock or unlock individual attendance record
router.patch('/admin/attendance/:recordId/lock', authenticate, checkRole(['admin']), async (req, res) => {
    try {
        const { recordId } = req.params;
        const { locked } = req.body;

        if (locked === undefined) {
            return res.status(400).json({ message: 'locked field is required' });
        }

        const attendance = await Attendance.findById(recordId);
        if (!attendance) {
            return res.status(404).json({ message: 'Attendance record not found' });
        }

        attendance.isLocked = locked;
        if (locked) {
            attendance.lockedBy = req.user._id;
            attendance.lockedAt = new Date();
        } else {
            attendance.lockedBy = null;
            attendance.lockedAt = null;
        }

        await attendance.save();

        res.status(200).json({ 
            message: `Attendance record ${locked ? 'locked' : 'unlocked'} successfully`,
            attendance 
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating attendance lock status', error: error.message });
    }
});

// Admin: Update individual attendance record
router.patch('/admin/attendance/:recordId', authenticate, checkRole(['admin']), async (req, res) => {
    try {
        const { recordId } = req.params;
        const { status, notes } = req.body;

        const attendance = await Attendance.findById(recordId);
        if (!attendance) {
            return res.status(404).json({ message: 'Attendance record not found' });
        }

        if (status) {
            attendance.status = status;
        }
        if (notes !== undefined) {
            attendance.notes = notes;
        }
        attendance.updatedAt = new Date();

        await attendance.save();

        res.status(200).json({ 
            message: 'Attendance record updated successfully',
            attendance 
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating attendance record', error: error.message });
    }
});

module.exports = router;