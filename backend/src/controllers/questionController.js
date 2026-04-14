const Question = require('../models/Question');
const Exam = require('../models/Exam');

const getQuestions = async (req, res) => {
  try {
    const questions = await Question.find({ examId: req.params.examId });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addQuestion = async (req, res) => {
  try {
    const question = await Question.create({
      ...req.body,
      examId: req.params.examId
    });
    // Update exam totals
    await Exam.findByIdAndUpdate(req.params.examId, {
      $inc: { totalQuestions: 1, totalMarks: req.body.marks || 1 }
    });
    res.status(201).json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (question) {
      await Exam.findByIdAndUpdate(question.examId, {
        $inc: { totalQuestions: -1, totalMarks: -(question.marks || 1) }
      });
    }
    res.json({ message: 'Question removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getQuestions, addQuestion, updateQuestion, deleteQuestion };