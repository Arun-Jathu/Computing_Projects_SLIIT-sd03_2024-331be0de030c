import React, { useState } from "react";
import "../CSS/Signup.css";
import Axios from "axios";
import P2Image from "../assets/P2.jpg";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  Axios.defaults.withCredentials = true;

  const handleSubmit = (e) => {
    e.preventDefault();
    Axios.post("http://localhost:3000/auth/login", {
      email,
      password,
    })
      .then((response) => {
        if (response.data.status) {
          // Determine which page to navigate based on user's role
          if (response.data.role === "Student") {
            navigate("/Student-Home");
          } else if (response.data.role === "Teacher") {
            navigate("/Teacher-Home");
          } else {
            // Handle unknown roles
            navigate("/home");
          }
        } else {
          // Handle the case where login is not successful
          alert(response.data.message || "Login failed");
        }
      })
      .catch((err) => {
        console.log(err);
        // Handle the case where there's an error during login
        alert("An error occurred during Login");
      });
  };

  return (
    <div>
      <header>
        <h1>Quiz App</h1>
        <ul className="nav-links">
          <li>
            <a href="/">Home</a>
          </li>
        </ul>
      </header>
      <main>
        <div className="container">
          <div className="half half-left">
            <div className="welcome-text">
              <h2>QuizMaster</h2>
              <p>
                Unleash Your Academic Success with QuizMaster's Exam Excellence
                Platform
              </p>
              <img src={P2Image} alt="Image 1" className="slide" />
            </div>
          </div>
          <div className="half half-right">
            <form className="form-container" onSubmit={handleSubmit}>
              <h2>Login</h2>
              <input
                type="email"
                placeholder="Username or email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Link to="/forgotPassword">Forgot Password?</Link>
              <button type="submit">Sign in</button>
              <p>
                Are you new? <Link to="/signup">Create an Account</Link>
              </p>
            </form>
          </div>
        </div>
      </main>
      <footer>
        <p>&copy; 2024 Exam Mastery Hub. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Login;
