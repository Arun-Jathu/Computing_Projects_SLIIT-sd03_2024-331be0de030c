// models/Quiz.js
import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema({
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  createdAt: { type: Date, default: Date.now },
  timer: { type: Number, default: 60 }, // Timer in seconds
});

const Quiz = mongoose.model('Quiz', quizSchema);

export {Quiz};