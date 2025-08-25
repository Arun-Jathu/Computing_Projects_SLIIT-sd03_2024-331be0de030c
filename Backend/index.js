import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { UserRouter } from './Routes/User.js';
import { CourseRouter } from './Routes/Course.js';
import { LessonRouter } from './Routes/Lesson.js';
import { QuestionRouter } from './Routes/Question.js';
import { ProgressRouter } from './Routes/Progress.js';
import { QuizRouter } from './Routes/Quiz.js';
import { AttemptRouter } from './Routes/Attempt.js';
import { Quiz } from './Models/Quiz.js';
import { Attempt } from './Models/Attempt.js';
import { TrackProgressRouter } from './Routes/TrackProgress.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { personalizedQuestionRouter } from './Routes/personalized-Questions.js';
import { Course } from './Models/Course.js';
import { Lesson } from './Models/Lesson.js';

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());
app.use(cors({
    origin: ["http://localhost:5173"], // Allow requests from your frontend
    credentials: true
}));
app.use(cookieParser());

// Routes
app.use('/api/questions', QuestionRouter); // Ensure this path matches your frontend request
app.use('/auth', UserRouter);
app.use('/courses', CourseRouter);
app.use('/lessons', LessonRouter);
app.use('/questions', QuestionRouter);
app.use('/teacher/track/analytics', TrackProgressRouter);
app.use('/quiz', QuizRouter, AttemptRouter);
app.use('/api', personalizedQuestionRouter);
app.use('api/questions/stats"', QuestionRouter);

// Route to get all courses
app.get('/api/courses', async (req, res) => {
    try {
        const courses = await Course.find();
        res.json(courses);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'An error occurred while fetching courses' });
    }
});

// Route to get lessons based on the course
app.get('/api/lessons', async (req, res) => {
    const courseId = req.query.courseId;

    if (!courseId) {
        return res.status(400).json({ message: 'Course ID is required' });
    }

    try {
        const lessons = await Lesson.find({ course: courseId });
        res.json(lessons);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'An error occurred while fetching lessons' });
    }
});

// MongoDB Connection
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/authentication'; // Loaded from .env or fallback to local
mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("Connected to MongoDB Atlas"))
    .catch(err => console.error("Could not connect to MongoDB", err));

// Server Listening
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});


