import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./StudentSettings.css";

// Default images to be used for all users
const defaultProfilePicture = "/images/profile.jpg"; // Local profile picture
const defaultCoverPhoto = "/images/cover.jpg"; // Local cover photo

const StudentSettings = () => {
  const [userDetails, setUserDetails] = useState({});

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const response = await axios.get("http://localhost:3000/auth/infos", {
          withCredentials: true,
        });
        if (response.status === 200) {
          setUserDetails(response.data);
        } else {
          console.error("Failed to fetch user details:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching user details:", error);
      }
    };

    fetchUserDetails();
  }, []);

  return (
    <div className="student-settings">
      <h1>Student Profile</h1>

      {/* User Details Section */}
      <div className="user-details">
        {/* Default Cover Photo Section */}
        <div
          className="cover-photo"
          style={{
            backgroundImage: `url(${defaultCoverPhoto})` // Always use default cover photo
          }}
        >
          {/* Cover photo display */}
        </div>

        {/* Default Profile Picture Section */}
        <div className="profile-picture">
          <img
            src={defaultProfilePicture} // Always use default profile picture
            alt="Profile"
          />
          {/* Place Edit Profile Button directly under the profile picture */}
          <Link to="/edit-settings" className="edit-profile-btn">
            Edit Profile
          </Link>
        </div>

        {/* Profile Information Section */}
        <h2>Profile Details</h2>
        <p>
          <strong>Username:</strong> {userDetails.username || "N/A"}
        </p>
        <p>
          <strong>Email:</strong> {userDetails.email || "N/A"}
        </p>
        <p>
          <strong>First Name:</strong> {userDetails.firstName || "N/A"}
        </p>
        <p>
          <strong>Last Name:</strong> {userDetails.lastName || "N/A"}
        </p>
        <p>
          <strong>Institute:</strong> {userDetails.school || "N/A"}
        </p>
        <p>
          <strong>Bio:</strong> {userDetails.bio || "N/A"}
        </p>
      </div>
    </div>
  );
};

export default StudentSettings;