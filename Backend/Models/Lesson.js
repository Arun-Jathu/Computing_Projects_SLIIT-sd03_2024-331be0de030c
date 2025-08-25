import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  created_at: { type: Date, default: Date.now }
});

const Lesson = mongoose.model('Lesson', lessonSchema);

export { Lesson };
