const express = require('express');
const router = express.Router();
const { getQuestions, addQuestion, updateQuestion, deleteQuestion } = require('../controllers/questionController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/exam/:examId', protect, getQuestions);
router.post('/exam/:examId', protect, admin, addQuestion);
router.put('/:id', protect, admin, updateQuestion);
router.delete('/:id', protect, admin, deleteQuestion);

module.exports = router;