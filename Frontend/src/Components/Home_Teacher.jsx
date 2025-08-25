import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Sidebar from './Teacher_Course/Sidebar'; 
import '../CSS/Home_Student.css';
import Footer from '../Components/Footer';
import slide1 from '../assets/Teacher1.png';
import slide2 from '../assets/Teacher2.jpg';
import slide3 from '../assets/Teacher3.jpg';
import { Bar } from 'react-chartjs-2';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const Home_Teacher = () => {
  const [userName, setUserName] = useState('');
  const [courses, setCourses] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  const slides = [slide1, slide2, slide3];

  useEffect(() => {
    const fetchUsername = async () => {
      try {
        const response = await axios.get('http://localhost:3000/auth/info', {
          withCredentials: true,
        });
        const data = response.data;
        if (response.status === 200) {
          setUserName(data.username);
        } else {
          console.error('Failed to fetch user profile:', data.message);
        }
      } catch (error) {
        console.error('Error fetching user profile:', error);
      }
    };

    fetchUsername();
  }, []);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get('http://localhost:3000/courses/user-courses', {
          withCredentials: true,
        });
        console.log('Fetched courses:', response.data);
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

  // Automatic slider transition every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prevSlide) => (prevSlide + 1) % slides.length);
    }, 3000); // 3 seconds

    return () => clearInterval(interval);
  }, [slides.length]);

  const chartData = {
    labels: ['Course 1', 'Course 2', 'Course 3', 'Course 4'],
    datasets: [
      {
        label: 'Student Progress (%)',
        data: [75, 85, 90, 65],
        backgroundColor: '#4CAF50',
        borderColor: '#388E3C',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        callbacks: {
          label: function (tooltipItem) {
            return `Progress: ${tooltipItem.raw}%`;
          },
        },
      },
    },
  };

  const handleViewLessons = (courseId) => {
    navigate(`/courses/${courseId}/lessons`);
  };

  return (
    <div className="teacher-dashboard">
      <Sidebar userName={userName} />
      <main className="main-content2">
        <div className="welcome-section">
          <h1>Welcome Back, {userName}</h1>
        </div>

        <div className="slider2">
          <div className="slides" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
            {slides.map((slide, index) => (
              <div className="slide" key={index}>
                <img src={slide} alt={`Slide ${index + 1}`} />
              </div>
            ))}
          </div>
        </div>

        <section className="dashboard-sections">
          <div className="enrolled-courses">
            <div className="enrolled-courses-header">
              <h2>Enrolled Courses</h2>
              <Link to="/teacherCourses" className="view-more-link">View More</Link>
            </div>
            {courses.length > 0 ? (
              <div className="course-cards-container2">
                {courses.slice(0, 6).map((course) => (
                  <div key={course._id} className="course-card2">
                    <div className="course-header2">
                      <h3 className='CourseNH'>{course.title}</h3>
                    </div>
                    <p>Course Description: {course.description || 'No description available'}</p>
                    <small>Created on: {new Date(course.created_at).toLocaleDateString()}</small>
                    <div className="course-actions2">
                      <button onClick={() => handleViewLessons(course._id)}>View Lessons</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No courses found.</p>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Home_Teacher;
