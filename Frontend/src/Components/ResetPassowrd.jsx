import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import P2Image from '../assets/P2.png'; 
import '../CSS/Signup.css';
import Axios from 'axios';

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const { token } = useParams();
  const navigate = useNavigate(); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await Axios.post("http://localhost:3000/auth/reset-password/" + token, {
        password,
      });
      if (response.data.status) {
        alert('Password reset successful. You can now login with your new password.');
        navigate('/login'); 
      } else {
        alert(response.data.message || 'Password reset failed');
      }
      console.log(response.data);
    } catch (error) {
      console.error('Error during password reset:', error);
      alert('An error occurred while processing your request. Please try again.');
    }
  };

  return (
    <div>
      <header>
        <h1>Quiz App</h1>
        <ul className="nav-links">
          <li><a href="index.html">Home</a></li>
        </ul>
      </header>
      <main>
        <div className="container">
          <div className="half half-left">
            <div className="welcome-text">
              <h2>QuizMaster</h2>
              <p>Unleash Your Academic Success with QuizMaster's Exam Excellence Platform</p>
              <img src={P2Image} alt="Image 1" className="slide" />
            </div>
          </div>
          <div className="half half-right">
            <form className="form-container" onSubmit={handleSubmit}>
              <h2>Reset Password</h2>
              <input
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="submit">Reset Password</button>
              <p>Remember your password? <Link to="/login">Sign In</Link></p>
              <p>Don't have an account? <Link to="/signup">Create an Account</Link></p>
            </form>
          </div>
        </div>
      </main>
      <footer>
        <p>&copy; 2024 Exam Mastery Hub. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default ResetPassword;
