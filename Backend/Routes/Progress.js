import express from 'express';
import { Progress } from '../Models/Progress.js';
import { Course } from '../Models/Course.js';

const router = express.Router();

// Track student progress
router.post('/track', async (req, res) => {
  const { studentId, courseId, lessonId, score, completed } = req.body;

  try {
    const progress = new Progress({
      student: studentId,
      course: courseId,
      lesson: lessonId,
      score,
      completed,
    });

    await progress.save();
    return res.json({ status: true, message: "Progress tracked successfully", progress });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred while tracking progress" });
  }
});

// View student progress
router.get('/student/:studentId', async (req, res) => {
  const { studentId } = req.params;

  try {
    const progress = await Progress.find({ student: studentId }).populate('course lesson');
    return res.json({ status: true, progress });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred while fetching progress" });
  }
});

// View course progress for a teacher
router.get('/teacher/:teacherId/:courseId', async (req, res) => {
  const { teacherId, courseId } = req.params;

  try {
    const course = await Course.findOne({ _id: courseId, teacher: teacherId });
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const progress = await Progress.find({ course: courseId }).populate('student lesson');
    return res.json({ status: true, progress });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred while fetching course progress" });
  }
});

export { router as ProgressRouter };
