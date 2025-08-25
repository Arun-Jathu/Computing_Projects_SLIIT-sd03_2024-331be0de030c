import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import "../../CSS/Sidebar.css";

const Sidebar = () => {
  const [userName, setUserName] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchUsername = async () => {
      try {
        const response = await axios.get("http://localhost:3000/auth/info", {
          withCredentials: true,
        });
        const data = response.data;
        if (response.status === 200) {
          setUserName(data.username);
        } else {
          console.error("Failed to fetch user profile:", data.message);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
      }
    };

    fetchUsername();
  }, []);

  const handleLogout = async () => {
    try {
      const response = await axios.post(
        "http://localhost:3000/auth/logout",
        {},
        {
          withCredentials: true,
        }
      );
      if (response.status === 200) {
        navigate("/");
      } else {
        console.error("Logout failed:", response.data.message);
      }
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  // Determine if a link is active
  const isActive = (path) => (location.pathname === path ? "active" : "");

  return (
    <aside className="sidebar">
      <div className="app-name">
        <h1 className="Logo">QuizMaster</h1>
      </div>
      <div className="nav-sections">
        <nav className="nav-menu">
          <ul>
            <li>
              <Link to="/Teacher-Home" className={isActive("/Teacher-Home")}>
                Dashboard
              </Link>
            </li>
            <li>
              <Link
                to="/teacherCourses"
                className={isActive("/teacherCourses")}
              >
                My Courses
              </Link>
            </li>
            <li>
              <Link
                to="/teacher/track/analytics"
                className={isActive("/teacher/track/analytics")}
              >
                Track Student Performance
              </Link>
            </li>
            {/* New link for Question Bank Management */}
            <li>
              <Link
                to="/CommonQuestionInterface"
                className={isActive("/CommonQuestionInterface")}
              >
                Question Bank Management
              </Link>
            </li>
            <li>
              <button onClick={handleLogout} className="nav-menu button">
                Log Out
              </button>
            </li>
          </ul>
        </nav>
      </div>
      <div className="profile-section">
        <Link to="/Teacher-settings">
          {" "}
          {/* Wrap the image with a Link component */}
          <img
            src="/images/profile.jpg"
            alt="Profile"
            className="profile-img"
          />{" "}
          {/* Default profile picture from the public folder */}
        </Link>
        <Link to="/Teacher-settings">
          <h3>{userName}</h3>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
