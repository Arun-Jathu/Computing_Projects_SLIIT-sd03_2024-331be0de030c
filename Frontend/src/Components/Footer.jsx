import React from 'react';
import '../CSS/Footer.css';
import facebookImg from '../assets/Footer/facebook.png';
import twitterImg from '../assets/Footer/twitter.png';
import instagramImg from '../assets/Footer/instagram.png';
import linkedinImg from '../assets/Footer/linkedin.png';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>Contact Us</h3>
          <p>Email: QuizMaster@gmail.com</p>
          <p>Phone: +94 123 456 789</p>
          <p>Address: 123 ABC Street, Colombo, Sri Lanka</p>
        </div>

        <div className="footer-section">
          <h3>Follow Us</h3>
          <div className="footer-social">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer">
              <img src={facebookImg} alt="Facebook" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">
              <img src={twitterImg} alt="Twitter" />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer">
              <img src={instagramImg} alt="Instagram" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
              <img src={linkedinImg} alt="LinkedIn" />
            </a>
          </div>
        </div>
        
        <div className="footer-section">
          <h3>Quick Links</h3>
          <a href="/">Home</a>
          <a href="/about">About Us</a>
          <a href="/services">Services</a>
          <a href="/contact">Contact</a>
        </div>
      </div>
      <div className="footer-bottom">
        &copy; {new Date().getFullYear()} QuizMaster. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
