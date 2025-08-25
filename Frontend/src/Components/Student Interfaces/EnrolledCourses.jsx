import React, { useState } from 'react';
import './EnrolledCourses.css';

const enrolledCourses = [
  { id: 1, title: 'Introduction to React', instructor: 'John Doe', description: 'Learn the basics of React.js' },
  { id: 2, title: 'Advanced JavaScript', instructor: 'Jane Smith', description: 'Deep dive into JavaScript ES6+' },
  { id: 3, title: 'Web Development Basics', instructor: 'Emily Johnson', description: 'Foundation of web development' },
];

const EnrolledCourses = () => {
  const [selectedCourse, setSelectedCourse] = useState(null);

  const handleViewDetails = (course) => {
    setSelectedCourse(course);
  };

  const handleCloseModal = () => {
    setSelectedCourse(null);
  };

  return (
    <div className="search-courses-container">
      <h2 className="heading">Enrolled Courses</h2>
      <ul className="courses-list">
        {enrolledCourses.map((course) => (
          <li key={course.id} className="course-item">
            <span>{course.title}</span>
            <button className="view-details-button" onClick={() => handleViewDetails(course)}>View Details</button>
          </li>
        ))}
      </ul>
      {selectedCourse && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>{selectedCourse.title}</h3>
            <p><strong>Instructor:</strong> {selectedCourse.instructor}</p>
            <p>{selectedCourse.description}</p>
            <button className="go-to-course-button">Go to Course</button>
            <button onClick={handleCloseModal} className="close-modal-button">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnrolledCourses;
