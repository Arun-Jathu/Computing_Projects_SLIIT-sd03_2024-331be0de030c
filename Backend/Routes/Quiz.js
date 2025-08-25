// routes/quiz.js
import express from 'express';
import Question from '../Models/Question.js';
import {Quiz} from '../Models/Quiz.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const SECRET_KEY = process.env.KEY || 'your_secret_key';

// Middleware to check authentication from questions route 
const checkAuth = (req, res, next) => {
  const token = req.cookies.token;
  //console.log(req);
  //console.log("Token received:", token); 
  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    //console.log("Token decoded:", decoded); 
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Token verification failed:', error); 
    return res.status(401).json({ message: "Unauthorized" });
  }
};


router.post('/generate',checkAuth, async (req, res) => {
  try {
    // Get 5 random questions
    //console.log(req);
    console.log(req.params);
    //console.log("Generating Quiz");
    //const questions1  = await Question.find();
    //console.log("Questions found:", questions1);
    //console.log("555",req.cookies);
    const c =2;

    const questions = await Question.aggregate([{ $sample: { size: c } }]);
    //console.log("Generated quiz",questions);
    
    if (questions.length === 0) {
      //console.log("No questions found");
      return res.status(444).json({ message: 'No questions found : database link problem' });
    }
    // Create a new quiz
    const quiz = new Quiz({
      questions: questions.map(q => q._id),
      timer:(60*c)
    });

    const setsavequiz = await quiz.save();
    //console.log(quiz._id);
    if (!setsavequiz){
      return res.status(435).json({message:"Error while saving quiz "})
    }

    res.status(200).json({ quizId: quiz._id, questions });
  } catch (error) {
    res.status(445).json({ message: error.message+"/n Quiz Route error" });
  }
});

router.post('/generate/:count',checkAuth, async (req, res) => {
  try {
    // Get 5 random questions
    //console.log(req);
    console.log(req.params);
    //console.log("Generating Quiz");
    //const questions1  = await Question.find();
    //console.log("Questions found:", questions1);
    //console.log("555",req.cookies);
    const c = req.count;

    const questions = await Question.aggregate([{ $sample: { size: c } }]);
    //console.log("Generated quiz",questions);
    
    if (questions.length === 0) {
      //console.log("No questions found");
      return res.status(444).json({ message: 'No questions found : database link problem' });
    }
    // Create a new quiz
    const quiz = new Quiz({
      questions: questions.map(q => q._id),
      timer:(60*c)
    });

    const setsavequiz = await quiz.save();
    //console.log(quiz._id);
    if (!setsavequiz){
      return res.status(435).json({message:"Error while saving quiz "})
    }

    res.json({ quizId: quiz._id, questions });
  } catch (error) {
    res.status(445).json({ message: error.message+" Quiz Route error" });
  }
});

router.post('/generate/lesson/:id', async (req, res) => {
  try {
    const count = 4;
    const lessonid =req.params.id;
    //console.log(lessonid)
    
    const questions =await Question.where("subtopic").equals(lessonid).limit(count).select("-correctAnswer");
    if (questions.length === 0) {
      //console.log("No questions found")
      return res.status(444).json({ message: 'No questions found : database link problem' });
    }
    // Create a new quiz
    const quiz = new Quiz({
      questions: questions.map(q => q._id),
      timer:(count*60)
    });

    const setsavequiz = await quiz.save();
    //console.log(quiz._id);
    if (!setsavequiz){
      return res.status(435).json({message:"Error while saving quiz "})
    }
    res.status(200).json({ quizId: quiz._id, questions })
  } catch (error) {
    res.status(445).json({ message: error.message+" Quiz Route error" })
  }
});

router.post('/generate/course/:id', async (req, res) => {
  try {
    const {counter} =req.body;
    console.log(counter);
    const count =4;
    const courseid = req.params.id;

    const questions = await Question.where("subject").equals(courseid).limit(count).select("-correctAnswer");
    if (questions.length === 0) {
      //console.log("No questions found");
      return res.status(444).json({ message: 'No questions found : database link problem' });
    }
    // Create a new quiz
    const quiz = new Quiz({
      questions: questions.map(q => q._id)
    });

    await quiz.save();
    //console.log(quiz._id);

    res.status(200).json({ quizId: quiz._id, questions });
  } catch (error) {
    res.status(445).json({ message: error.message+" Quiz Route error" });
  }
});

export {router as QuizRouter};
