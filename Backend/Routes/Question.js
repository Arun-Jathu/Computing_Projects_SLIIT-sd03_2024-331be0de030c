import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Question from '../Models/Question.js';
import { User } from '../Models/user.js';
import { Course } from '../Models/Course.js';
import { Lesson } from '../Models/Lesson.js';
import multer from 'multer';
import xlsx from 'xlsx';
import dotenv from 'dotenv';
import OpenAI from 'openai';


dotenv.config(); // Getting variables from .env file

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,  // Getting API key from .env file
  organization: "org-ywuBBq0WwoeMEz9MMid553U2",  
});


const router = express.Router();
const SECRET_KEY = process.env.SECRET_KEY || 'your_secret_key';

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });


// Middleware to check authentication
const checkAuth = (req, res, next) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Unauthorized" });
  }
};

// Placeholder AI Question Generation function
const generateAIQuestion = async (prompt) => {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 200,
    });
    return response.choices[0].message.content.trim();
  } catch (error) {
    if (error.code === 'insufficient_quota' || error.status === 429) {
      console.error('OpenAI API quota exceeded. Please check your plan and try again later.');
    } else {
      console.error('Error generating question from OpenAI:', error);
    }
    throw new Error('Failed to generate question');
  }
};

// Your route setup
router.get('/api/openai/trivia', async (req, res) => {
  try {
    const trivia = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'Give me a trivia fact.' }],
      max_tokens: 50,
    });
    res.json({ fact: trivia.choices[0].message.content.trim() });
  } catch (error) {
    console.error("Error fetching trivia:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});



// Function to parse the uploaded CSV or Excel file
const parseFile = (file) => {
  return new Promise((resolve, reject) => {
    try {
      const workbook = xlsx.readFile(file.path);
      const sheetName = workbook.SheetNames[0]; // Get the first sheet
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = xlsx.utils.sheet_to_json(worksheet);
      resolve(jsonData);
    } catch (error) {
      reject(new Error("Error parsing file: " + error.message));
    }
  });
};

//formating and parsing data from excel file
const parseAIOutput = (output) => {
  const lines = output.split('\n').map(line => line.trim()).filter(line => line);

  const questionText = lines[0];

  // Extract the answer choices 
  const answers = lines.slice(1, 5); 

  // Clean answer choices to remove any extra duplicate letter formatting
  const formattedAnswers = answers.map((answer, index) => {
    // Generate letter prefix (A, B, C, D)
    const letter = String.fromCharCode(65 + index); 

    // Replace any occurrences of "A) ", "B) ", etc. at the start of the string
    const cleanedAnswer = answer.replace(/^[A-D]\)\s*/, ''); 
    
    // Return the formatted answer with the letter prefix
    return `${letter}) ${cleanedAnswer.trim()}`;  
  });

  // Extract the correct answer from the last line
  const correctAnswerLine = lines[lines.length - 1];
  const correctAnswer = correctAnswerLine.replace('Correct Answer: ', '').trim(); 

  return { questionText, formattedAnswers, correctAnswer };
};

// Route to handle AI question generation
router.post('/generate-question', async (req, res) => {
  try {
    const { subject, subtopic, difficulty, topic } = req.body;

    console.log("Received Subject ID:", subject);
    console.log("Received Subtopic ID (Lesson):", subtopic);

    // Fetch the course and lesson from the database
    const course = await Course.findById(subject);
    const lesson = await Lesson.findById(subtopic);

    if (!course || !lesson) {
      return res.status(400).json({ message: 'Invalid course (subject) or lesson (subtopic) provided.' });
    }

    console.log("Course Title:", course.title);
    console.log("Lesson Title:", lesson.title);

    // Prompt text for OpenAi
    const prompt = `Generate a multiple-choice question with 4 options and the correct answer for the lesson titled "${lesson.title}" from the subject "${course.title}" at a ${difficulty.toLowerCase()} level. Avoid creating any unnecessary fields since this response will be classified by an algorithm.`;
    console.log("Generated Prompt:", prompt);

    const generatedOutput = await generateAIQuestion(prompt);

    if (!generatedOutput) {
      return res.status(500).json({ message: 'Failed to generate question using AI.' });
    }

    // Parse the AI-generated output
    const { questionText, formattedAnswers, correctAnswer } = parseAIOutput(generatedOutput);

    // Respond with the generated question and answers for user review
    res.json({
      success: true,
      question: {
        questionText: questionText,
        answers: formattedAnswers,
        correctAnswer: correctAnswer,
        subject: subject,
        subtopic: subtopic,
        difficulty: difficulty
      }
    });
  } catch (error) {
    console.error("Error generating question:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Route to handle saving the question after user confirmation
router.post('/save-question', async (req, res) => {
  try {
    const { subject, subtopic, difficulty, questionText, answers, correctAnswer } = req.body;

    // Validate the request
    if (!subject || !subtopic || !difficulty || !questionText || !answers || !correctAnswer) {
      return res.status(400).json({ message: 'Missing required fields for saving the question.' });
    }

    // Create a new question object with the provided data
    const newQuestion = new Question({
      subject: subject,
      subtopic: subtopic,
      difficulty: difficulty,
      questionText: questionText,
      answers: answers,
      correctAnswer: correctAnswer,
    });

    // Save the newly created question 
    await newQuestion.save();

    // Send back the created question 
    res.json({ success: true, question: newQuestion });
  } catch (error) {
    console.error("Error saving question:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});


// Endpoint to create a new question
router.post('/', checkAuth, async (req, res) => {
  try {
    const teacher = await User.findById(req.user.UserId);
    if (!teacher || teacher.role !== 'Teacher') {
      return res.status(403).json({ message: "Forbidden: Requires Teacher role" });
    }

    const { subject, subtopic, difficulty, questionText, answers, correctAnswer } = req.body;

    const course = await Course.findById(subject);
    const lesson = await Lesson.findById(subtopic);

    if (!course || !lesson) {
      return res.status(400).json({ message: "Invalid course or lesson" });
    }

    if (!difficulty) {
      return res.status(400).json({ message: "Difficulty level is required" });
    }

    const newQuestion = new Question({
      subject,
      subtopic,
      difficulty,
      questionText,
      answers,
      correctAnswer,
    });

    await newQuestion.save();
    res.json({ success: true, question: newQuestion });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint to get questions with search and filter options
router.get('/', checkAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.UserId).populate('courses').populate('lessons');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { keyword, course, lesson, difficulty, sort } = req.query;

    // Build the filter to only include questions for the courses the user teaches
    const filter = {
      subject: { $in: user.courses.map(c => c._id) }  // Only include subjects related to the user's courses
    };

    // If the user has lessons, add them to the filter as well
    if (user.lessons.length > 0) {
      filter.subtopic = { $in: user.lessons.map(l => l._id) };
    }

    // Additional filtering based on query parameters
    if (keyword) {
      filter.questionText = new RegExp(keyword, 'i'); // Full-text or keyword search
    }
    if (course) {
      filter.subject = course; // Filter by selected course
    }
    if (lesson) {
      filter.subtopic = lesson; // Filter by selected lesson
    }
    if (difficulty) {
      filter.difficulty = difficulty; // Filter by difficulty
    }

    // Sorting options
    const sortOption = {};
    if (sort === 'recent') {
      sortOption.createdAt = -1; // Sort by most recent
    } else if (sort === 'difficulty') {
      sortOption.difficulty = 1; // Sort by difficulty level
    }

    const difficultyLabels = {
      Easy: 'label-green',
      Medium: 'label-yellow',
      Hard: 'label-red'
    };

    // Fetch questions based on the filter
    const questions = await Question.find(filter)
      .sort(sortOption)
      .populate('subject', 'title')
      .populate('subtopic', 'title');

    const questionsWithVisuals = questions.map(q => ({
      ...q.toObject(),
      difficultyLabel: difficultyLabels[q.difficulty] || 'label-default'
    }));

    res.json(questionsWithVisuals);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching questions' });
  }
});

// Endpoint to fetch a specific question by its ID
router.get('/:questionId', checkAuth, async (req, res) => {
  const { questionId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(questionId)) {
    return res.status(400).json({ message: 'Invalid question ID' });
  }

  try {
    const question = await Question.findById(questionId)
      .populate('subject', 'title')
      .populate('subtopic', 'title');

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching the question' });
  }
});

// Endpoint to update a question
router.put('/:questionId', checkAuth, async (req, res) => {
  try {
    const teacher = await User.findById(req.user.UserId);
    if (!teacher || teacher.role !== 'Teacher') {
      return res.status(403).json({ message: "Forbidden: Requires Teacher role" });
    }

    const { questionId } = req.params;
    const { subject, subtopic, difficulty, questionText, answers, correctAnswer } = req.body;

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    if (!difficulty) {
      return res.status(400).json({ message: "Difficulty level is required" });
    }

    question.subject = subject || question.subject;
    question.subtopic = subtopic || question.subtopic;
    question.difficulty = difficulty || question.difficulty;
    question.questionText = questionText || question.questionText;
    question.answers = answers || question.answers;
    question.correctAnswer = correctAnswer !== undefined ? correctAnswer : question.correctAnswer;
    await question.save();

    res.json({ status: true, message: "Question updated successfully", question });
  } catch (error) {
    res.status(500).json({ message: 'Error updating the question' });
  }
});

// Endpoint to delete a question
router.delete('/:questionId', checkAuth, async (req, res) => {
  try {
    const teacher = await User.findById(req.user.UserId);
    if (!teacher || teacher.role !== 'Teacher') {
      return res.status(403).json({ message: "Forbidden: Requires Teacher role" });
    }

    const { questionId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(questionId)) {
      return res.status(400).json({ message: 'Invalid question ID' });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    await Question.deleteOne({ _id: questionId });
    res.json({ status: true, message: "Question deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting the question' });
  }
});

// Endpoint to delete multiple questions
router.post('/bulk-delete', checkAuth, async (req, res) => {
  try {
    const teacher = await User.findById(req.user.UserId);
    if (!teacher || teacher.role !== 'Teacher') {
      return res.status(403).json({ message: "Forbidden: Requires Teacher role" });
    }

    const { questionIds } = req.body;

    if (!Array.isArray(questionIds) || questionIds.length === 0) {
      return res.status(400).json({ message: "No question IDs provided" });
    }

    if (!questionIds.every(id => mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({ message: 'Invalid question IDs provided' });
    }

    await Question.deleteMany({ _id: { $in: questionIds } });

    res.json({ status: true, message: "Questions deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting selected questions' });
  }
});

// Endpoint to get available courses and lessons for dropdowns
router.get('/dropdowns', checkAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.UserId).populate('courses').populate('lessons');
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const courses = user.courses; // Get enrolled courses
    const lessons = user.lessons; // Get enrolled lessons

    res.json({ courses, lessons }); // Return enrolled courses and lessons
  } catch (error) {
    console.error("Error fetching dropdown options:", error); 
    res.status(500).json({ message: 'Error fetching dropdown options' });
  }
});

// Endpoint to get subjects for the dropdown
router.get('/subjects', checkAuth, async (req, res) => {
  try {
    const subjects = await Course.find({}); // Fetch all subjects
    res.json(subjects); // Return all subjects
  } catch (error) {
    console.error("Error fetching subjects:", error); // Log error for debugging
    res.status(500).json({ message: 'Error fetching subjects' });
  }
});
router.get('/user/enrolled', checkAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.UserId).populate('courses').populate('lessons');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({ courses: user.courses, lessons: user.lessons });
  } catch (error) {
    res.status(500).json({ message: "Error fetching enrolled courses and lessons" });
  }
});


// Endpoint for bulk import of questions
router.post('/bulk-import', checkAuth, upload.single('file'), async (req, res) => {
  try {
    const teacher = await User.findById(req.user.UserId);
    if (!teacher || teacher.role !== 'Teacher') {
      return res.status(403).json({ message: "Forbidden: Requires Teacher role" });
    }

    // Check if a file is uploaded
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded. Please upload a valid .xlsx or .xls file." });
    }

    // Validate file type (only .xlsx and .xls are allowed)
    const fileExtension = req.file.originalname.split('.').pop();
    if (!['xlsx', 'xls'].includes(fileExtension)) {
      return res.status(400).json({ message: "Invalid file format. Only .xlsx and .xls files are supported." });
    }

    // Parse the uploaded file
    let questionsData;
    try {
      questionsData = await parseFile(req.file);
    } catch (parseError) {
      return res.status(400).json({ message: `Failed to parse the file. Error: ${parseError.message}` });
    }

    if (!questionsData || questionsData.length === 0) {
      return res.status(400).json({ message: "The uploaded file contains no data or invalid format." });
    }

    // Validate and process each question
    const questions = await Promise.all(questionsData.map(async (data) => {
      // Validate required fields
      if (!data.subject || !data.subtopic || !data.difficulty || !data.questionText || !data.answers || !data.correctAnswer) {
        throw new Error(`Missing required fields for question: ${JSON.stringify(data)}`);
      }

      // Split answers using semicolon as delimiter
      const answersArray = data.answers.split(';').map(answer => answer.trim());

      const course = await Course.findOne({ title: data.subject });
      const lesson = await Lesson.findOne({ title: data.subtopic });

      if (!course || !lesson) {
        throw new Error(`Invalid course or lesson in data: ${data.subject} / ${data.subtopic}`);
      }

      return {
        subject: course._id,
        subtopic: lesson._id,
        difficulty: data.difficulty,
        questionText: data.questionText,
        answers: answersArray, 
        correctAnswer: data.correctAnswer,
      };
    }));

    // Insert the validated questions into the database
    await Question.insertMany(questions);

    res.json({ success: true, message: "Questions imported successfully", count: questions.length });
  } catch (error) {
    console.error("Error during bulk import:", error); // Log the error for debugging
    res.status(500).json({ message: `Error during bulk import: ${error.message}` });
  }

});

export { router as QuestionRouter };