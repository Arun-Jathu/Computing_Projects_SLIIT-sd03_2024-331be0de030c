/*import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './CourseDetails.css';

const CourseDetails = ({ match }) => {
  const [course, setCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);

  useEffect(() => {
    const fetchCourseDetails = async () => {
      const courseId = match.params.id;
      try {
        // Fetch course details
        const courseResponse = await axios.get(`/api/courses/${courseId}`);
        setCourse(courseResponse.data);

        // Fetch quizzes for the course
        const quizzesResponse = await axios.get(`/api/courses/${courseId}/quizzes`);
        setQuizzes(quizzesResponse.data);
      } catch (error) {
        console.error('Error fetching course details', error);
      }
    };

    fetchCourseDetails();
  }, [match.params.id]);

  if (!course) return <div>Loading...</div>;

  return (
    <div className="course-details">
      <h1>{course.title}</h1>
      <p><strong>Instructor:</strong> {course.instructor}</p>
      <p><strong>Description:</strong> {course.description}</p>
      <h2>Quizzes</h2>
      <ul className="quizzes-list">
        {quizzes.map((quiz) => (
          <li key={quiz.id} className="quiz-item">
            <h3>{quiz.title}</h3>
            <p>{quiz.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CourseDetails;*/
