import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Sidebar from './Sidebar';
import Footer from '../Footer';
import '../../CSS/StudentRequests.css';

const StudentRequests = () => {
  const { courseId } = useParams();  // Get courseId from URL params
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:3000/courses/${courseId}/requested-students`, {
          withCredentials: true, // If auth token is necessary
        });
        if (response.data.status && Array.isArray(response.data.requestedStudents)) {
          setRequests(response.data.requestedStudents);
        } else {
          throw new Error('Invalid response from server');
        }
      } catch (err) {
        setError('An error occurred while fetching student requests');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [courseId]);

  const handleAccept = async (requestId, studentId) => {
    try {
      const response = await axios.post(
        `http://localhost:3000/courses/enroll`,
        { courseId, studentId },
        { withCredentials: true }
      );
      if (response.data.status) {
        alert(response.data.message || 'Request accepted');
        setRequests(requests.filter(request => request._id !== requestId)); // Remove accepted request
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      alert('Error accepting request: ' + (error.response?.data?.message || error.message));
      console.error(error);
    }
  };

  const handleDecline = async (requestId, studentId) => {
    try {
      const response = await axios.post(
        `http://localhost:3000/courses/reject-enrollment`,
        { courseId, studentId },
        { withCredentials: true }
      );
      if (response.data.status) {
        alert(response.data.message || 'Request declined');
        setRequests(requests.filter(request => request._id !== requestId)); // Remove declined request
      } else {
        throw new Error(response.data.message);
      }
    } catch (error) {
      alert('Error declining request: ' + (error.response?.data?.message || error.message));
      console.error(error);
    }
  };

  if (loading) {
    return <p>Loading student requests...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="student-requests-page">
      <Sidebar />
      <main className="main-content222">
        <div className="requests-container">
          <h2 className="heading">Student Enrollment Requests</h2>
          {requests.length === 0 ? (
            <p>No pending requests.</p>
          ) : (
            <ul className="request-list">
              {requests.map((request) => {
                // Log the request object
                console.log(request);
                
                return (
                  <li key={request._id} className="request-item">
                    <p><strong>Student:</strong> {request.name} ({request.email})</p>
                    <div className="action-buttons">
                      <button 
                        onClick={() => handleAccept(request._id, request._id)} 
                        className="accept-button">
                        Accept
                      </button>
                      <button 
                        onClick={() => handleDecline(request._id, request._id)} 
                        className="decline-button">
                        Decline
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default StudentRequests;
