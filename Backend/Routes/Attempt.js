// routes/attempt.js
import express from 'express';
import {Attempt} from '../Models/Attempt.js';
import Question from '../Models/Question.js';
import jwt from 'jsonwebtoken';


const router = express.Router();
const SECRET_KEY = process.env.SECRET_KEY || 'your_secret_key';
//to add count to the attempt by the user
const attemptcount = async(req,res,next) =>{
  try{
    const userid = req.user.UserId;
    const count = Attempt.countDocuments({$match:userid});
    if (count===0){
      return res.status(405).json({message:"User hasnt done any quizes"});
    }
    req.count = count;
  } catch (error){
    console.error('Error while getting attempt count');
    return res.status(403).json({message:"Doesnt exist"});
  } 
};

// Middleware to check authentication from questions route 
const checkAuth = (req, res, next) => {
  const token = req.cookies.token;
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
router.post('/attempt',checkAuth, async (req, res) => {
  const { quizId,courseid, responses } = req.body;
  try {
    // Calculate score
    //console.log(req.user);
    const userId = req.user.UserId;
    const result = [];
    //const quiz = Quiz.findById(quizId);
    // Calculate score
    let score = 0;
    for (const response of responses) {
      //console.log(responses);
      const question = await Question.findById(response.questionId);
      if (!question) {
        return res.status(400).json({ message: 'Question ID required' });
      
      }

      if (question.correctAnswer === response.answer) {
        score += 1;
        result.push({canswer:question.correctAnswer,correct:true});
        
      }
      else {
        result.push({canswer:question.correctAnswer,correct:true});
      }
      //console.log(score);
    }

    // Save attempt

    const attempt = new Attempt({
      userId,
      quizId,
      courseid,
      responses,
      result,
      score
    });
    await attempt.save();
    res.status(200).json({ score });
  } catch (error) {
    res.status(455).json({ message: 'An error occurred while processing the attempt. ' + error.message });
  }
});


router.get('/attempt', async (req, res) => {
  const  quizId  = req.query.quizId;
  //console.log(req);
  //console.log(quizId);
  if (!quizId) {
    return res.status(400).json({ message: 'Quiz ID is required' });
  }

  try {
    
    const attempt = await Attempt.where("quizId").equals( quizId )
      .populate({
        path: 'userId',
        select: 'username' // Include only the `name` field from the User model
      })
      .select('-_id '); // Exclude `_id` from Attempt and include specified fields
    //console.log(attempt);
    // Return the attempt
    res.status(200).json(attempt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Fetch scores by userId
router.get('/attempts/:userId', async (req, res) => {
  const userId = req.params.userId;
  try {
    const attempts = await Attempt.find({ userId: userId });
    res.json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching attempts', error });
  }
});

export {router as AttemptRouter};
