import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  subject: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Course',
    required: true // Ensure that a subject is always provided
  }, 
  subtopic: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Lesson',
    required: true // Ensure that a subtopic is always provided
  }, 
  difficulty: { 
    type: String, 
    enum: ['Easy', 'Medium', 'Hard'], 
    required: true // Ensure that a difficulty level is always provided
  }, 
  questionText: { 
    type: String, 
    required: true 
  }, 
  answers: [{ 
    type: String, 
    required: true // Ensure that answers are provided
  }], 
  correctAnswer: { 
    type: String, 
    required: true 
  }, 
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Index for faster search and filtering based on subject, subtopic, and difficulty
questionSchema.index({ subject: 1, subtopic: 1, difficulty: 1 });

const Question = mongoose.model('Question', questionSchema);

export default Question;
