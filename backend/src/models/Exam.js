const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add exam title'],
    trim: true
  },
  subject: {
    type: String,
    required: [true, 'Please add subject']
  },
  description: {
    type: String,
    required: [true, 'Please add description']
  },
  duration: {
    type: Number,
    required: [true, 'Please add duration in minutes']
  },
  totalQuestions: {
    type: Number,
    default: 0
  },
  totalMarks: {
    type: Number,
    default: 0
  },
  scheduledDate: {
    type: Date
  },
  scheduledTime: {
    type: String
  },
  status: {
    type: String,
    enum: ['draft', 'active', 'completed', 'upcoming'],
    default: 'draft'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Exam', examSchema);