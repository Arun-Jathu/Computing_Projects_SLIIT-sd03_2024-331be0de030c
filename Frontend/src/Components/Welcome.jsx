import React, { useEffect } from 'react';
import '../CSS/WelcomePage.css';
import { Link } from 'react-router-dom';
import slide1 from '../assets/p1.avif';
import slide2 from '../assets/p2.avif';
import slide3 from '../assets/p3.avif';
import image2 from '../assets/Stu.png';
import image3 from '../assets/teacher.png';
import Footer from '../Components/Footer';

const WelcomePage = () => {

    useEffect(() => {
        let currentIndex = 0;

        const showNextSlide = () => {
            const slides = document.querySelectorAll('.slide');
            slides[currentIndex].classList.remove('active');

            currentIndex = (currentIndex + 1) % slides.length;

            slides[currentIndex].classList.add('active');
            updateSlidePosition();
        };

        const updateSlidePosition = () => {
            const slidesContainer = document.querySelector('.slides');
            slidesContainer.style.transform = `translateX(-${currentIndex * 100}%)`;
        };

        const slides = document.querySelectorAll('.slide');
        slides[currentIndex].classList.add('active');
        const intervalId = setInterval(showNextSlide, 5000); 

        return () => clearInterval(intervalId);
    }, []);

    return (
        <div className="welcome-page">
            <header className="header">
                <div className="app-name">QuizMaster</div>
                <nav>
                    <ul className="nav-links">
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/login">Login</Link></li>
                        <li><Link to="/signup">Signup</Link></li>
                    </ul>
                </nav>
            </header>
            <main className="main-content">
                <h1>Welcome to QuizMaster</h1>
                <p>The ultimate tool to empower educators and engage students.</p>
                <div className="slider5">
                    <div className="slides">
                        <div className="slide active">
                            <img src={slide1} alt="Slide 1" />
                        </div>
                        <div className="slide">
                            <img src={slide2} alt="Slide 2" />
                        </div>
                        <div className="slide">
                            <img src={slide3} alt="Slide 3" />
                        </div>
                    </div>
                </div>
                <div className="info-sections">
                    <div className="info-box student-box">
                        <h2>For Students</h2>
                        <div className="student-image-container">
                            <img src={image2} alt="Student" className="student-image"/>
                        </div>
                        <p>
                            Experience education in a whole new light. QuizMaster's student interface offers interactive and personalized learning activities designed to keep you engaged and motivated.
                        </p>
                        <ul>
                            <li>Engaging Learning Experience</li>
                            <li>Tailored Learning Support</li>
                            <li>Progress Tracking Made Easy</li>
                        </ul>
                        <button><Link to="/signup">Become a Student</Link></button>
                    </div>
                    <div className="info-box educator-box">
                        <h2>For Educators</h2>
                        <div className="student-image-container">
                            <img src={image3} alt="Teacher" className="student-image"/>
                        </div>
                        <p>
                            Do Hard Things, Effortlessly. Plan lessons, create engaging activities, and develop assessments with ease using our diverse range of quiz types sourced from any content. Enhance your teaching resources with AI-powered insights of real-time classroom interactions.
                        </p>
                        <ul>
                            <li>Do Hard Things, Effortlessly</li>
                            <li>Adaptability at Its Best</li>
                            <li>Data-Driven Teaching</li>
                        </ul>
                        <button><Link to="/signup">Become a Teacher</Link></button>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default WelcomePage;
