// Routes/personalized-questions.js
import express from 'express';
import { PersonalizedQuestion } from '../Models/personalized-Questions.js'; 

const router = express.Router();

// Route to save a question and answer
router.post('/personalQ', async (req, res) => {
  const { question, answer } = req.body;

  
  // if (!question || !answer) {
  //   return res.status(400).json({ message: 'Question and answer are required' });
  // }

  try {
    const newQuestion = new PersonalizedQuestion({ question, answer });
    const savedQuestion = await newQuestion.save();
    res.status(201).json(savedQuestion);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to save question and answer' });
  }
});


// Route to get all questions
router.get('/personalQ', async (req, res) => {
  try {
    const questions = await PersonalizedQuestion.find(); // Use your model to fetch questions
    res.status(200).json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch questions' });
  }
});

// Route to update an answer for a question
router.patch('/personalQ/:id', async (req, res) => {
  const { id } = req.params;
  const { question, answer } = req.body;

  try {
    // Update the question and/or answer fields in the database
    const updatedQuestion = await PersonalizedQuestion.findByIdAndUpdate(
      id,
      { question, answer },  // Update both question and answer
      { new: true }  // Return the updated document
    );

    if (!updatedQuestion) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.status(200).json(updatedQuestion);
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({ message: 'Failed to update question' });
  }
});

// DELETE route for deleting a question
router.delete('/personalQ/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const deletedQuestion = await PersonalizedQuestion.findByIdAndDelete(id);

    if (!deletedQuestion) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.status(200).json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({ message: 'Failed to delete question' });
  }
});



export {router as personalizedQuestionRouter};
