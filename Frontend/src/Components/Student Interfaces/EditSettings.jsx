import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './EditSettings.css'; // Import the CSS file

const EditSettings = () => {
  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [school, setSchool] = useState('');
  const [bio, setBio] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const response = await axios.get('http://localhost:3000/auth/infos', {
          withCredentials: true,
        });
        if (response.status === 200) {
          const { username, firstName, lastName, email, school, bio } = response.data;
          setUsername(username);
          setFirstName(firstName);
          setLastName(lastName);
          setEmail(email);
          setSchool(school);
          setBio(bio);
        } else {
          console.error('Failed to fetch user details:', response.data.message);
        }
      } catch (error) {
        console.error('Error fetching user details:', error);
      }
    };

    fetchUserDetails();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await axios.put('http://localhost:3000/auth/update-settings', {
        username,
        firstName,
        lastName,
        email,
        school,
        bio,
      }, {
        withCredentials: true,
      });
      console.log('Response from server:', response.data); // Log the response
      if (response.data.status) {
        navigate('/settings'); // Redirect to settings page after successful update
      } else {
        alert(response.data.message || 'Update failed');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred during update');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="edit-settings">
      <h1>Edit Profile</h1>
      <form onSubmit={handleSubmit}>
        <label>Username:</label>
        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />

        <label>First Name:</label>
        <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />

        <label>Last Name:</label>
        <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required />

        <label>Email:</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

        <label>School/Institute:</label>
        <input type="text" value={school} onChange={(e) => setSchool(e.target.value)} required />

        <label>Bio:</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} required />

        <button type="submit" disabled={isLoading}>{isLoading ? 'Updating...' : 'Update'}</button>
      </form>
    </div>
  );
};

export default EditSettings;
