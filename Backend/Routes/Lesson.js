import express from 'express';
import jwt from 'jsonwebtoken';
import { Lesson } from '../Models/Lesson.js';
import { Course } from '../Models/Course.js';
import { User } from '../Models/user.js';

const router = express.Router();
const SECRET_KEY = process.env.KEY || 'your_secret_key';

// Add a new lesson
router.post('/add', async (req, res) => {
  const { title, course } = req.body;
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const teacher = await User.findById(decoded.UserId);

    if (!teacher || teacher.role !== 'Teacher') {
      return res.status(400).json({ message: "Invalid teacher ID" });
    }

    const newLesson = new Lesson({
      title,
      course,
    });

    await newLesson.save();

    const parentCourse = await Course.findById(course);
    parentCourse.lessons.push(newLesson._id);
    await parentCourse.save();

    return res.json({ status: true, message: "Lesson added successfully", lesson: newLesson });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred while adding the lesson" });
  }
});

// Get lessons by course
router.get('/:courseId', async (req, res) => {
  const { courseId } = req.params;
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const user = await User.findById(decoded.UserId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const lessons = await Lesson.find({ course: courseId });
    return res.json({ lessons });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred while fetching lessons" });
  }
});

// Update a lesson
router.put('/edit/:lessonId', async (req, res) => {
  const { lessonId } = req.params;
  const { title } = req.body;
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const teacher = await User.findById(decoded.UserId);

    if (!teacher || teacher.role !== 'Teacher') {
      return res.status(400).json({ message: "Invalid teacher ID" });
    }

    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    lesson.title = title || lesson.title;
    await lesson.save();

    return res.json({ status: true, message: "Lesson updated successfully", lesson });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred while updating the lesson" });
  }
});

// Delete a lesson
router.delete('/delete/:lessonId', async (req, res) => {
  const { lessonId } = req.params;
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    const teacher = await User.findById(decoded.UserId);

    if (!teacher || teacher.role !== 'Teacher') {
      return res.status(400).json({ message: "Invalid teacher ID" });
    }

    const lesson = await Lesson.findById(lessonId);

    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    await Lesson.deleteOne({ _id: lessonId });

    const course = await Course.findById(lesson.course);
    course.lessons.pull(lessonId);
    await course.save();

    return res.json({ status: true, message: "Lesson deleted successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "An error occurred while deleting the lesson" });
  }
});

export { router as LessonRouter };
