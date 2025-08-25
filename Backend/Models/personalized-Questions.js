import mongoose from 'mongoose';

const personalizedQuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String }
});

export const PersonalizedQuestion = mongoose.model('PersonalizedQuestion', personalizedQuestionSchema);