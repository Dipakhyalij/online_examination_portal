const express = require('express');
const router = express.Router();
const {
  createExam,
  getExams,
  getExamById,
  updateExam,
  deleteExam
} = require('../controllers/examController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getExams)
  .post(protect, admin, createExam);

router.route('/:id')
  .get(protect, getExamById)
  .put(protect, admin, updateExam)
  .delete(protect, admin, deleteExam);

module.exports = router;