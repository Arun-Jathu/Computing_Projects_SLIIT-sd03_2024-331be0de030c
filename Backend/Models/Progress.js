import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  lesson: { type: mongoose.Schema.Types.ObjectId, ref: 'Lesson', required: true },
  score: { type: Number },
  completed: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now }
});

const Progress = mongoose.model('Progress', progressSchema);

export { Progress };
