import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import { User } from '../Models/user.js';
import UserRouter from '../Routes/User.js';
import app from '../index.js';

//test app
const testApp = express();
testApp.use(express.json());
testApp.use('/auth', UserRouter);

beforeAll(async () => {
  // Connect to the test database (consider using a separate test database)
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/test', { useNewUrlParser: true, useUnifiedTopology: true });
});

afterAll(async () => {
  // Clean up and close the database connection
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

describe('User API', () => {
  describe('POST /auth/signup', () => {
    it('should create a new user', async () => {
      const response = await request(testApp)
        .post('/auth/signup')
        .send({
          username: 'testuser',
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          school: 'Test School',
          role: 'student',
          bio: 'This is a test user',
          password: 'password123'
        });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('User registered successfully');

      // Verify the user is created in the database
      const user = await User.findOne({ email: 'test@example.com' });
      expect(user).toBeTruthy();
      expect(user.username).toBe('testuser');
    });

    it('should return 400 if user already exists', async () => {
      const response = await request(testApp)
        .post('/auth/signup')
        .send({
          username: 'testuser',
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com', // Same email as before
          school: 'Test School',
          role: 'student',
          bio: 'This is a test user',
          password: 'password123'
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('User already exists');
    });
  });

  describe('POST /auth/login', () => {
    it('should log in the user', async () => {
      const response = await request(testApp)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Login successful');
      expect(response.body.role).toBe('student'); // Check if the role is correct
    });

    it('should return 404 if user not found', async () => {
      const response = await request(testApp)
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        });

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('User not found');
    });

    it('should return 400 for incorrect password', async () => {
      const response = await request(testApp)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword' // Incorrect password
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Incorrect password');
    });
  });
});
