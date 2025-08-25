import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';
import { Lesson } from '../Models/Lesson.js';
import { Course } from '../Models/Course.js';
import { User } from '../Models/user.js';
import { LessonRouter } from '../Routes/Lesson.js';

jest.mock('../Models/Lesson.js');
jest.mock('../Models/Course.js');
jest.mock('../Models/User.js');
jest.mock('jsonwebtoken');

const app = express();
app.use(express.json());
app.use('/lessons', LessonRouter);

describe('Lesson Routes', () => {
  const token = 'test_token';
  const decodedToken = { UserId: 'teacher_id' };

  beforeEach(() => {
    jwt.verify.mockImplementation(() => decodedToken); // Mock the JWT verification
  });

  afterEach(() => {
    jest.clearAllMocks(); // Reset mocks after each test
  });

  describe('POST /add', () => {
    it('should add a new lesson', async () => {
      const mockUser = { _id: 'teacher_id', role: 'Teacher' };
      const mockCourse = { _id: 'course_id', lessons: [] };
      const mockLesson = { _id: 'lesson_id', title: 'Lesson 1', course: 'course_id' };

      User.findById.mockResolvedValue(mockUser);
      Lesson.prototype.save.mockResolvedValue(mockLesson);
      Course.findById.mockResolvedValue(mockCourse);
      Course.prototype.save.mockResolvedValue(mockCourse);

      const res = await request(app)
        .post('/lessons/add')
        .set('Cookie', `token=${token}`)
        .send({ title: 'Lesson 1', course: 'course_id' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.message).toBe('Lesson added successfully');
      expect(res.body.lesson).toEqual(mockLesson);
      expect(Course.prototype.save).toHaveBeenCalled();
    });

    it('should return unauthorized if no token is provided', async () => {
      const res = await request(app).post('/lessons/add').send({ title: 'Lesson 1', course: 'course_id' });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Unauthorized');
    });
  });

  describe('GET /:courseId', () => {
    it('should get lessons by course', async () => {
      const mockUser = { _id: 'teacher_id', role: 'Teacher' };
      const mockLessons = [{ _id: 'lesson_id', title: 'Lesson 1', course: 'course_id' }];

      User.findById.mockResolvedValue(mockUser);
      Lesson.find.mockResolvedValue(mockLessons);

      const res = await request(app)
        .get('/lessons/course_id')
        .set('Cookie', `token=${token}`);

      expect(res.status).toBe(200);
      expect(res.body.lessons).toEqual(mockLessons);
    });

    it('should return unauthorized if no token is provided', async () => {
      const res = await request(app).get('/lessons/course_id');

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Unauthorized');
    });
  });

  describe('PUT /edit/:lessonId', () => {
    it('should update a lesson', async () => {
      const mockUser = { _id: 'teacher_id', role: 'Teacher' };
      const mockLesson = { _id: 'lesson_id', title: 'Lesson 1', course: 'course_id' };

      User.findById.mockResolvedValue(mockUser);
      Lesson.findById.mockResolvedValue(mockLesson);
      Lesson.prototype.save.mockResolvedValue(mockLesson);

      const res = await request(app)
        .put('/lessons/edit/lesson_id')
        .set('Cookie', `token=${token}`)
        .send({ title: 'Updated Lesson' });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.message).toBe('Lesson updated successfully');
      expect(Lesson.prototype.save).toHaveBeenCalled();
    });

    it('should return unauthorized if no token is provided', async () => {
      const res = await request(app).put('/lessons/edit/lesson_id').send({ title: 'Updated Lesson' });

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Unauthorized');
    });
  });

  describe('DELETE /delete/:lessonId', () => {
    it('should delete a lesson', async () => {
      const mockUser = { _id: 'teacher_id', role: 'Teacher' };
      const mockLesson = { _id: 'lesson_id', course: 'course_id' };
      const mockCourse = { _id: 'course_id', lessons: ['lesson_id'] };

      User.findById.mockResolvedValue(mockUser);
      Lesson.findById.mockResolvedValue(mockLesson);
      Course.findById.mockResolvedValue(mockCourse);
      Course.prototype.save.mockResolvedValue(mockCourse);

      const res = await request(app)
        .delete('/lessons/delete/lesson_id')
        .set('Cookie', `token=${token}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe(true);
      expect(res.body.message).toBe('Lesson deleted successfully');
    });

    it('should return unauthorized if no token is provided', async () => {
      const res = await request(app).delete('/lessons/delete/lesson_id');

      expect(res.status).toBe(401);
      expect(res.body.message).toBe('Unauthorized');
    });
  });
});
