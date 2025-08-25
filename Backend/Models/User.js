import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  firstName: { type: String, default: '' },
  lastName: { type: String, default: '' },
  password: { type: String, required: true },
  school: { type: String, required: true },
  role: { type: String, enum: ['Student', 'Teacher'], required: true },
  bio: { type: String, default: '' },
  courses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
  lessons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Lesson' }] // Add this field
});


export const User = mongoose.model('User', userSchema);
