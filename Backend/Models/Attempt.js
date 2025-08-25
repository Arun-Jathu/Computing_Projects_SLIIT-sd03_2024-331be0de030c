// models/Attempt.js
import mongoose from 'mongoose';

const attemptSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, required: true },
  quizId: { type: mongoose.Schema.Types.ObjectId, required: true },
  courseId:{type:mongoose.Schema.Types.ObjectId,ref :"Course",req:true},
  responses: [
    {
      questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
      answer: {type:String},
      
    }
  ],
  result:[{
    canswer:{type:String},
    correct:{type:Boolean}
  }
  ],
  score: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const Attempt = mongoose.model('Attempt', attemptSchema);

export { Attempt};
