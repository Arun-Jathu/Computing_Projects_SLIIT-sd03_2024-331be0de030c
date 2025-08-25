import React, { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from './Student_Courses/Sidebar_STU';
import "../CSS/Home_Student.css";
import slide1 from '../assets/Teacher1.png';
import slide2 from '../assets/Teacher2.jpg';
import slide3 from '../assets/Teacher3.jpg';
import Footer from '../Components/Footer';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js';
import { Link } from 'react-router-dom';

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const Home_Student = () => {
  const [username, setUsername] = useState("");
  const [courses, setCourses] = useState([]);
  const [activeSlide, setActiveSlide] = useState(0); // State for active slide

  const slides = [slide1, slide2, slide3]; // Array of slide images

  useEffect(() => {
    const fetchUsername = async () => {
      try {
        const response = await axios.get("http://localhost:3000/auth/info", {
          withCredentials: true,
        });
        if (response.status === 200) {
          setUsername(response.data.username);
        } else {
          console.error("Failed to fetch user profile:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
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

  // Automatically switch slides every 3 seconds
  useEffect(() => {
    const slideInterval = setInterval(() => {
      setActiveSlide((prevSlide) => (prevSlide + 1) % slides.length); 
    }, 3000); // Slide changes every 3 seconds

    return () => clearInterval(slideInterval); 
  }, [slides.length]);

  
  // Chart data and options
  const chartData = {
    labels: courses.map(course => course.title), // Display course titles in the chart
    datasets: [
      {
        label: 'Your Progress (%)',
        data: [75, 85, 90, 65], // Example data, you can update this with actual progress data if available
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

  return (
    <div className="teacher-dashboard">
      <Sidebar userName={username} />
      <main className="main-content2">
        <div className="welcome-section">
          <h1>Welcome Back, {username}</h1>
        </div>

        {/* Image slider */}
        <div className="slider2">
          <div className="slides" style={{ transform: `translateX(${-activeSlide * 100}%)` }}>
            {slides.map((slide, index) => (
              <div className={`slide ${index === activeSlide ? 'active' : ''}`} key={index}>
                <img src={slide} alt={`Slide ${index + 1}`} />
              </div>
            ))}
          </div>
        </div>

        <section className="dashboard-sections">
          {/* Enrolled Courses section */}
          <div className="enrolled-courses">
            <div className="enrolled-courses-header">
              <h2>Enrolled Courses</h2>
              <Link to="/studentCourses" className="view-more-link">View More</Link>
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
                  </div>
                ))}
              </div>
            ) : (
              <p>You Have Not Yet Enrolled in a Course</p>
            )}
          </div>

        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Home_Student;
