const express = require('express');
const router = express.Router();
const { submitExam, getResults, getResultById, getUserResults } = require('../controllers/resultController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/exam/:examId', protect, submitExam);
router.get('/', protect, admin, getResults);
router.get('/my-results', protect, getUserResults);
router.get('/:id', protect, getResultById);

module.exports = router;