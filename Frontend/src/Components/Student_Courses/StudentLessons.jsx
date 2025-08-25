import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from "./Sidebar_STU";
import '../../CSS/TeacherLessons.css';
import Footer from '../Footer';

const StudentLessons = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [lessons, setLessons] = useState([]);
  const [count ,setCount] = useState();

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/lessons/${courseId}`, {
          withCredentials: true,
        });
        if (response.status === 200) {
          setLessons(response.data.lessons);
        } else {
          console.error('Failed to fetch lessons:', response.data.message);
        }
      } catch (error) {
        console.error('Error fetching lessons:', error);
      }
    };
    fetchLessons();
  }, [courseId]);

 
  /*
  const handleStartQuiz = (courseId) => {
    navigate('/quiz',{state:{courseid:courseId,withCourse:true,withLesson:false}});
    //start quiz
  };
  */
  const navigatequiz=(lessonId, courseId)=>{
    navigate('/quiz',{state:{lessonid:lessonId,courseid:courseId,withLesson :true,withCourse:false}});
  };
  return (
    <div className="student-lessons">
      <Sidebar />
      <main className="content">
        <h1>Lessons</h1>
        {lessons.length === 0 ? (
          <p>No lessons found</p>
        ) : (
          lessons.map(lesson => (
            <div key={lesson._id} className="lesson-card">
              <div className="lesson-header">
                <h2>{lesson.title}</h2>
                <div className="lesson-controls">
                  <button className='quiz-lesson' onClick={() => navigatequiz(lesson._id,courseId)}>Start Quiz - lesson</button>
                </div>
              </div>
            </div>
          ))
        )}
      </main>
      <Footer />
    </div>
  );
};

export default StudentLessons;
