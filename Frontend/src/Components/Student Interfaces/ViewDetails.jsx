// ViewDetails.jsx
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import './ViewDetails.css';

const courseDetails = {
  1: { title: 'Introduction to React', instructor: 'John Doe', description: 'Learn the basics of React.js' },
  2: { title: 'Advanced JavaScript', instructor: 'Jane Smith', description: 'Deep dive into JavaScript ES6+' },
  3: { title: 'Web Development Basics', instructor: 'Emily Johnson', description: 'Foundation of web development' },
};

const ViewDetails = () => {
  const { courseId } = useParams();
  const course = courseDetails[courseId];

  if (!course) {
    return <p>Course not found.</p>;
  }

  return (
    <div className="view-details">
      <h1>{course.title}</h1>
      <p><strong>Instructor:</strong> {course.instructor}</p>
      <p><strong>Description:</strong> {course.description}</p>
      <Link to="/enrolled-courses" className="back-button">Back to Courses</Link>
    </div>
  );
};

export default ViewDetails;
