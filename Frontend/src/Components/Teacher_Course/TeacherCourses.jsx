import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Sidebar from "./Sidebar";
import '../../CSS/TeacherCourses.css';
import Footer from '../../Components/Footer';

const TeacherCourses = () => {
  const [userName, setUserName] = useState('');
  const [courses, setCourses] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentCourseId, setCurrentCourseId] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDescription, setNewCourseDescription] = useState('');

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

  const handleEdit = (course) => {
    setNewTitle(course.title);
    setNewDescription(course.description);
    setCurrentCourseId(course._id);
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      const response = await axios.put(`http://localhost:3000/courses/edit/${currentCourseId}`, {
        title: newTitle,
        description: newDescription,
      }, {
        withCredentials: true,
      });
      if (response.status === 200) {
        setCourses(courses.map(course => course._id === currentCourseId ? response.data.course : course));
        setIsEditing(false);
      } else {
        console.error('Failed to update course:', response.data.message);
      }
    } catch (error) {
      console.error('Error saving course:', error);
    }
  };

  const handleDelete = async (courseId) => {
    try {
      const response = await axios.delete(`http://localhost:3000/courses/delete/${courseId}`, {
        withCredentials: true,
      });
      if (response.status === 200) {
        setCourses(courses.filter(course => course._id !== courseId));
      } else {
        console.error('Failed to delete course:', response.data.message);
      }
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  const handleAddCourse = async () => {
    try {
      const response = await axios.post('http://localhost:3000/courses/add', {
        title: newCourseTitle,
        description: newCourseDescription,
      }, {
        withCredentials: true,
      });
      if (response.status === 200) {
        setCourses([...courses, response.data.course]);
        setNewCourseTitle('');
        setNewCourseDescription('');
        setIsAdding(false);
      } else {
        console.error('Failed to add course:', response.data.message);
      }
    } catch (error) {
      console.error('Error adding course:', error);
    }
  };

  const handleViewLessons = (courseId) => {
    navigate(`/courses/${courseId}/lessons`);
  };

  const handleViewRequests = (courseId) => {
    navigate(`/course/${courseId}/requests`);
  };

  // Add the new function for viewing enrolled students
  const handleViewEnrolledStudents = (courseId) => {
    navigate(`/course/${courseId}/enrolled-students`);
  };

  return (
    <div className="teacher-courses">
      <Sidebar userName={userName} />
      <main className="content">
        <h1>My Courses</h1>
        <button className="add-course-button" onClick={() => setIsAdding(true)}>Add New Course</button>
        {courses.length === 0 ? (
          <p>No courses found</p>
        ) : (
          courses.map(course => (
            <div key={course._id} className="course-card">
              <div className="course-header">
                <h2>{course.title}</h2>
                <div className="course-controls">
                  <button className="edit-button1" onClick={() => handleEdit(course)}>Edit</button>
                  <button className="delete-button" onClick={() => handleDelete(course._id)}>Delete</button>
                </div>
              </div>
              <p className="course-description">Course Description: {course.description}</p>
              <div className="course-actions">
                <button onClick={() => handleViewLessons(course._id)}>View Lessons</button>
                {/* Add the new onClick handler for viewing enrolled students */}
                <button onClick={() => handleViewEnrolledStudents(course._id)}>View Enrolled Students</button>
                <button onClick={() => handleViewRequests(course._id)}>View Enroll Requests</button>
              </div>
            </div>
          ))
        )}
      </main>
      {isEditing && (
        <div className="modal">
          <div className="modal-content">
            <h2>Edit Course</h2>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Enter course title"
            />
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Enter course description"
            />
            <div className="modal-actions">
              <button onClick={handleSave}>Save</button>
              <button onClick={() => setIsEditing(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      {isAdding && (
        <div className="modal">
          <div className="modal-content">
            <h2>Add New Course</h2>
            <input
              type="text"
              value={newCourseTitle}
              onChange={(e) => setNewCourseTitle(e.target.value)}
              placeholder="Enter course title"
            />
            <textarea
              value={newCourseDescription}
              onChange={(e) => setNewCourseDescription(e.target.value)}
              placeholder="Enter course description"
            />
            <div className="modal-actions">
              <button onClick={handleAddCourse}>Add Course</button>
              <button onClick={() => setIsAdding(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default TeacherCourses;
