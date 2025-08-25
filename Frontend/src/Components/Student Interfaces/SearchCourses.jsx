import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './SearchCourses.css';
import Sidebar from '../Student_Courses/Sidebar_STU';
import Footer from '../Footer';

const SearchCourses = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchSubmit = async () => {
    if (!searchTerm.trim()) {
      alert('Please enter a search term');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.get('http://localhost:3000/search', {
        params: { query: searchTerm },
        withCredentials: true
      });

      if (Array.isArray(response.data)) {
        setCourses(response.data);
      } else {
        throw new Error('Response data is not an array');
      }
    } catch (error) {
      setError('An error occurred while searching for courses');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestEnrollment = async (courseId) => {
    try {
      const response = await axios.post(
        'http://localhost:3000/courses/request-enrollment',
        { courseId },
        { withCredentials: true }
      );

      if (response.data.status) {
        alert(response.data.message || 'Request sent successfully');
      } else {
        setMessage(response.data.message);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'An error occurred while requesting enrollment.';
      alert(errorMessage);
      console.error(error);
    }
  };

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('http://localhost:3000/courses/random');
        if (Array.isArray(response.data)) {
          setCourses(response.data);
        } else {
          throw new Error('Response data is not an array');
        }
      } catch (err) {
        setError('An error occurred while fetching random courses');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="search-courses">
      <Sidebar />
      <main className="main-content4">
        <div className="search-courses-container2">
          <h2 className="heading">Search a Course</h2>
          <div className="search-bar-container">
            <input
              type="text"
              placeholder="Enter course name..."
              value={searchTerm}
              onChange={handleSearch}
              className="search-input2"
            />
            <button
              onClick={handleSearchSubmit}
              className="search-button"
            >
              Search
            </button>
          </div>
          {loading && <p>Loading courses...</p>}
          {error && <p>{error}</p>}
          {message && <p>{message}</p>}
          {!loading && !error && filteredCourses.length === 0 && <p>No courses found.</p>}
          <div className="course-card-container">
            {filteredCourses.map(course => (
              <div key={course._id} className="course-card2">
                <h3 className="course-title">Course Name: {course.title}</h3>
                <p className="course-description">Description: {course.description}</p>
                <p><strong>Teacher:</strong> {course.teacher}</p>
                <p><strong>Lessons Available:</strong> {course.lessons.length}</p>
                <button
                  onClick={() => handleRequestEnrollment(course._id)}
                  className="request-enrollment-button"
                >
                  Request Enrollment
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SearchCourses;
