import express from 'express';
import { User } from '../Models/user.js';
import { Attempt } from '../Models/Attempt.js';
import { Quiz } from '../Models/Quiz.js';
import { Course } from '../Models/Course.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const SECRET_KEY = process.env.SECRET_KEY || 'your_secret_key';

// Middleware to check authentication and decode JWT
const checkAuth = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    return res.status(401).json({ message: 'Unauthorized' });
  }
};

router.get('/student', async (req, res) => {
  const { username } = req.query;

  try {
    // get firstName, lastName and email with a username if found
    const student = await User.findOne({ username, role: 'Student' }).select('firstName lastName email');

    if (!student) {
      return res.status(404).json({ message: "No Such Student Record Exists"});
    }

    // Send back the student details
    return res.json(student);
  } catch (error) {
    console.error("Error :", error);
    return res.status(500).json({ message: "Error retrieving this data" });
  }
});

// Fetch all students
router.get('/all-students', async (req, res) => {
  try {
    const students = await User.find({ role: 'Student' }).select('username firstName lastName email');
    return res.json(students);
  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ message: "Error retrieving all students" });
  }
});

// Default method to get all the quiz attempts based on the userId.
// Populates the quiz, question, and course data for each attempt.
router.get('/get-marks', checkAuth, async (req, res) => {
  const userId = req.user.UserId;

  try {
    // Fetch attempts made by the specific user
    const tempAttempts = await Attempt.find({ userId })
      .populate({
        path: 'quizId',
        model: Quiz,
        populate: {
          path: 'questions',
          model: 'Question',
          populate: {
            path: 'subject',
            model: 'Course',
            select: 'title'
          }
        }
      })
      .select('quizId score createdAt');

    // Map and validate each attempt to ensure all necessary data is present
    const linkAttemptCourse = tempAttempts
      .map(attempt => {
        // Validate presence of quiz, questions, and course title
        const { quizId, score, createdAt } = attempt;
        const questions = quizId?.questions || [];
        const courseTitle = questions[0]?.subject?.title || null;

        // Only include attempts with complete data
        if (!quizId || questions.length === 0 || !courseTitle) {
          return null; // Exclude this attempt if data is incomplete
        }

        return {
          quizId: quizId._id,
          score,
          totalMarks: questions.length, // Calculate based on question count in the quiz
          date: createdAt,
          courseTitle,
        };
      })
      .filter(Boolean); // Filter out invalid attempts

    return res.json(linkAttemptCourse);
  } catch (error) {
    console.error('Cannot get user marks:', error);
    return res.status(500).json({ message: 'Error retrieving marks.' });
  }
});


// Get the average class marks per course
router.get('/get-class-avg', checkAuth, async (req, res) => {
  try {
    // Find all attempts across courses for the class, without filtering by the teacher's enrolled courses
    const tempAttempts = await Attempt.find()
      .populate({
        path: 'quizId',
        model: Quiz,
        populate: {
          path: 'questions',
          model: 'Question',
          populate: {
            path: 'subject',
            model: 'Course',
            select: 'title',
          },
        },
      })
      .populate({
        path: 'userId',
        select: 'username',
      })
      .select('quizId userId score createdAt');

    // Format the data for each attempt
    const courseMarksData = tempAttempts
      .map(attempt => ({
        username: attempt.userId.username,
        quizId: attempt.quizId._id,
        score: attempt.score,
        totalMarks: attempt.quizId.questions.length,
        date: attempt.createdAt,
        courseTitle: attempt.quizId.questions[0]?.subject?.title || null, // Fallback to handle missing titles
      }))
      .filter(item => item.courseTitle); // Include only entries with a valid course title

    return res.json(courseMarksData);
  } catch (error) {
    console.error('Error fetching class averages:', error);
    return res.status(500).json({ message: 'Error retrieving class quiz scores.' });
  }
});


// Teacher route to get student progress by searching a username
router.get('/get-student-progress', async (req, res) => {
  const { username } = req.query;

  try {
    // Find the student by username
    const student = await User.findOne({ username, role: 'Student' });
    
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    const tempAttempts = await Attempt.find({ userId: student._id })
      .populate({
        path: 'quizId',
        model: Quiz,
        populate: {
          path: 'questions',
          model: 'Question',
          populate: {
            path: 'subject',
            model: 'Course',
            select: 'title'
          }
        }
      })
      .select('quizId score createdAt');

      const linkAttemptCourse = tempAttempts
      .map(attempt => {

        if (!attempt.quizId || !attempt.quizId.questions.length || !attempt.quizId.questions[0].subject) {
          return null; 
        }

        return {
          quizId: attempt.quizId._id,
          score: attempt.score,
          totalMarks: attempt.quizId.questions.length,
          date: attempt.createdAt,
          courseTitle: attempt.quizId.questions[0].subject.title,
        };
      })
      .filter(Boolean); 

    return res.json(linkAttemptCourse);
  } catch (error) {
    console.error('Cannot get student marks:', error);
    return res.status(500).json({ message: 'Error. Cannot get student details.' });
  }
});

// Teacher route to fetch all students' quiz marks for each course
router.get('/get-student-avg', checkAuth, async (req, res) => {
  try {
    const tempAttempts = await Attempt.find()
      .populate({
        path: 'quizId',
        model: Quiz,
        populate: {
          path: 'questions',
          model: 'Question',
          populate: {
            path: 'subject',
            model: 'Course',
            select: 'title'
          }
        }
      })
      .populate({
        path: 'userId',
        select: 'username',
      })
      .select('quizId userId score createdAt');

    const allCourseMarksData = tempAttempts
      .map(attempt => ({
        username: attempt.userId.username,
        quizId: attempt.quizId._id,
        score: attempt.score,
        totalMarks: attempt.quizId.questions.length,
        date: attempt.createdAt,
        courseTitle: attempt.quizId.questions[0]?.subject?.title || null, 
      }))
      .filter(item => item.courseTitle); //only get data based on courseTitle presence.

    return res.json(allCourseMarksData);
  } catch (error) {
    console.error('Cannot fetch student marks', error);
    return res.status(500).json({ message: 'Error, cannot get student marks.' });
  }
});



export { router as TrackProgressRouter };