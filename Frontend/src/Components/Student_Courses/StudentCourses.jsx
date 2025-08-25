import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Sidebar from "./Sidebar_STU";
import '../../CSS/TeacherCourses.css';
import Footer from '../Footer';

const StudentCourses = () => {
  const [userName, setUserName] = useState('');
  const [courses, setCourses] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('http://localhost:3000/courses/user-courses', {
          withCredentials: true,
        });
        if (response.status === 200) {
          setCourses(response.data.courses);
        } else {
          console.error('Failed to fetch courses:', response.data.message);
        }
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };
    fetchCourses();
  }, []);

  const handleViewLessons = (courseId) => {
    navigate(`/coursesStu/${courseId}/lessons`);
  };
  const handleStartQuiz = (courseId) => {
    navigate('/quiz',{state:{courseid:courseId,withCourse:true,withLesson:false}});
    //start quiz
  };
  

  return (
    <div className="teacher-courses">
      <Sidebar userName={userName} />
      <main className="content">
        <h1>My Courses</h1>
        {courses.length === 0 ? (
          <p>You Have Not Yet Enrolled in a Course</p>
        ) : (
          courses.map(course => (
            <div key={course._id} className="course-card">
              <div className="course-header">
                <h2>{course.title}</h2>
              </div>
              <div className="course-actions">
                <button onClick={() => handleViewLessons(course._id)}>View Lessons</button>
                <button onClick={() => handleStartQuiz(course._id)}>Start Quiz</button>
              </div>
            </div>
          ))
        )}
      </main>
      <Footer/>
    </div>
  );
};

export default StudentCourses;
