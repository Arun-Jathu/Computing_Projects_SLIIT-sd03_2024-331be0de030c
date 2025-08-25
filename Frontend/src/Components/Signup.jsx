import React, { useState } from "react";
import "../CSS/Signup.css";
import Axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import P2Image from "../assets/P2.jpg";

const Signup = () => {
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [school, setSchool] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await Axios.post("http://localhost:3000/auth/signup", {
        username,
        firstName,
        lastName,
        email,
        password,
        school,
        role,
        bio,
      });
      if (response.data.status) {
        navigate("/login");
      } else {
        alert(response.data.message || "Signup failed");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred during signup");
    }
  };

  return (
    <div>
      <header>
        <h1>Quiz App</h1>
        <ul className="nav-links">
          <li>
            <Link to="/">Home</Link>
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
              <img src={P2Image} alt="QuizMaster Image" className="slide" />
            </div>
          </div>
          <div className="half half-right">
            <form className="form-container" onSubmit={handleSubmit}>
              <h2>Sign Up</h2>

              <input
                className="input-field"
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />

              <input
                className="input-field"
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />

              <input
                className="input-field"
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />

              <input
                className="input-field"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                className="input-field"
                type="text"
                placeholder="School/Institute"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                required
              />

              <select
                className="input-field"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select your role
                </option>
                <option value="Student">Student</option>
                <option value="Teacher">Teacher</option>
              </select>

              <input
                className="input-field"
                type="text"
                placeholder="Bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                required
              />

              <input
                className="input-field"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <p>
                Have An Account? <Link to="/login">Login</Link>
              </p>

              <button type="submit">Sign Up</button>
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

export default Signup;
