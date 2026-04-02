const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  subject: { type: String },
  marks: { type: Number, required: true },
  totalMarks: { type: Number, default: 100 },
  percentage: { type: Number },
  grade: { type: String }, // A, B, C, D, F
  examType: { type: String, enum: ['midterm', 'final', 'quiz', 'assignment'], required: true },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Teacher who recorded
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Calculate percentage and grade before saving
marksSchema.pre('save', function(next) {
  this.percentage = (this.marks / this.totalMarks) * 100;
  
  if (this.percentage >= 90) this.grade = 'A';
  else if (this.percentage >= 80) this.grade = 'B';
  else if (this.percentage >= 70) this.grade = 'C';
  else if (this.percentage >= 60) this.grade = 'D';
  else this.grade = 'F';
  
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Marks', marksSchema);
