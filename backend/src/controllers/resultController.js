const Result = require('../models/Result');
const Question = require('../models/Question');
const Exam = require('../models/Exam');

const submitExam = async (req, res) => {
  try {
    const { answers } = req.body;
    const examId = req.params.examId;

    const questions = await Question.find({ examId });
    const exam = await Exam.findById(examId);

    let score = 0;
    questions.forEach(q => {
      const userAnswer = answers.find(a => a.questionId === q._id.toString());
      if (userAnswer && userAnswer.selectedAnswer === q.correctAnswer) {
        score += q.marks || 1;
      }
    });

    const totalMarks = exam.totalMarks || questions.length;
    const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;

    const result = await Result.create({
      examId,
      userId: req.user._id,
      answers,
      score,
      totalMarks,
      percentage: Math.round(percentage),
      passed: percentage >= 40
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getResults = async (req, res) => {
  try {
    const results = await Result.find()
      .populate('examId', 'title subject')
      .populate('userId', 'name email');
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getResultById = async (req, res) => {
  try {
    const result = await Result.findById(req.params.id)
      .populate('examId', 'title subject')
      .populate('userId', 'name email');
    if (!result) return res.status(404).json({ message: 'Result not found' });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserResults = async (req, res) => {
  try {
    const results = await Result.find({ userId: req.user._id })
      .populate('examId', 'title subject duration');
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { submitExam, getResults, getResultById, getUserResults };