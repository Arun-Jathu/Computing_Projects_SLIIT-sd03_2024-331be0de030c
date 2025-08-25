import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "./TeacherSettings.css"; // Ensure this points to the correct CSS file

const defaultProfilePicture = "/images/profile.jpg"; // Adjust the path as needed
const defaultCoverPhoto = "/images/cover.jpg"; // Add default cover photo path

const TeacherSettings = () => {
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

  const handleEditProfilePicture = () => {
    // Handle the edit profile picture logic here
    console.log("Edit profile picture clicked");
  };

  return (
    <div className="student-settings">
      {" "}
      {/* Using same class as StudentSettings for consistent styling */}
      <h1>Teacher Profile</h1>
      <div className="user-details">
        {/* Cover Photo Section */}
        <div
          className="cover-photo"
          style={{
            backgroundImage: `url(${
              userDetails.coverPhoto || defaultCoverPhoto
            })`, // Use user's cover photo or default
          }}
        >
          {/* Cover photo display */}
        </div>

        {/* Profile Picture Section */}
        <div className="profile-picture">
          <img
            src={userDetails.profilePicture || defaultProfilePicture}
            alt="Profile"
          />
          {/* Use Link for navigation */}
          <Link to="/edit-settings" className="edit-profile-btn">
            Edit Profile
          </Link>
        </div>

        <h2>Profile Information</h2>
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

export default TeacherSettings;