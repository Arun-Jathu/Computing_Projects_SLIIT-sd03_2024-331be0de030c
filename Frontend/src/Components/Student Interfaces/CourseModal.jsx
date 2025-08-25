// CourseModal.jsx
import React from 'react';
import './CourseModal.css';

const CourseModal = ({ course, onClose }) => {
  if (!course) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="close-btn" onClick={onClose}>×</button>
        <h1>{course.title}</h1>
        <p><strong>Instructor:</strong> {course.instructor}</p>
        <p><strong>Description:</strong> {course.description}</p>
      </div>
    </div>
  );
};

export default CourseModal;
