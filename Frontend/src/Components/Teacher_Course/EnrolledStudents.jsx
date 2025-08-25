import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom'; // No need for useNavigate anymore
import Sidebar from "./Sidebar";
import '../../CSS/EnrolledStudents.css';
import Footer from '../../Components/Footer';

const EnrolledStudents = () => {
  const { courseId } = useParams();
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEnrolledStudents = async () => {
      try {
        const response = await axios.get(`http://localhost:3000/courses/${courseId}/enrolled-students`, {
          withCredentials: true,
        });
        if (response.status === 200) {
          setStudents(response.data.students);
        } else {
          console.error('Failed to fetch enrolled students:', response.data.message);
        }
      } catch (error) {
        console.error('Error fetching enrolled students:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEnrolledStudents();
  }, [courseId]);

  const handleRemoveStudent = async (studentId) => {
    try {
      const response = await axios.post(
        'http://localhost:3000/courses/unenroll',
        {
          courseId: courseId,
          studentId: studentId,
        },
        {
          withCredentials: true,
        }
      );
  
      if (response.status === 200 && response.data.status) {
        // Remove the student from the local state after successful unenrollment
        setStudents(students.filter((student) => student._id !== studentId));
        console.log('Student unenrolled successfully');
      } else {
        console.error('Failed to unenroll student:', response.data.message);
      }
    } catch (error) {
      console.error('Error unenrolling student:', error);
    }
  };
  

  return (
    <div className="enrolled-students">
      <Sidebar />
      <main className="content">
        <h1>Enrolled Students</h1>
        {isLoading ? (
          <p>Loading students...</p>
        ) : students.length === 0 ? (
          <p>No students are enrolled in this course.</p>
        ) : (
          <div className="students-grid">
            {students.map(student => (
              <div key={student._id} className="student-card">
                <div className="student-header">
                  <h2>{student.name}</h2>
                  <p className="email-label">Student Email: {student.email}</p>
                </div>
                <div className="student-actions">
                  <button className="remove-button" onClick={() => handleRemoveStudent(student._id)}>Unenroll Student</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default EnrolledStudents;
