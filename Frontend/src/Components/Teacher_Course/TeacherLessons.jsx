import React, { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import "../../CSS/TeacherLessons.css";
import Footer from "../../Components/Footer";

const TeacherLessons = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [lessons, setLessons] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentLessonId, setCurrentLessonId] = useState(null);
  const [newTitle, setNewTitle] = useState("");
  const [newLessonTitle, setNewLessonTitle] = useState("");

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const response = await axios.get(
          `http://localhost:3000/lessons/${courseId}`,
          {
            withCredentials: true,
          }
        );
        if (response.status === 200) {
          setLessons(response.data.lessons);
        } else {
          console.error("Failed to fetch lessons:", response.data.message);
        }
      } catch (error) {
        console.error("Error fetching lessons:", error);
      }
    };
    fetchLessons();
  }, [courseId]);

  const handleEdit = (lesson) => {
    setNewTitle(lesson.title);
    setCurrentLessonId(lesson._id);
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      const response = await axios.put(
        `http://localhost:3000/lessons/edit/${currentLessonId}`,
        {
          title: newTitle,
        },
        {
          withCredentials: true,
        }
      );
      if (response.status === 200) {
        setLessons(
          lessons.map((lesson) =>
            lesson._id === currentLessonId ? response.data.lesson : lesson
          )
        );
        setIsEditing(false);
      } else {
        console.error("Failed to update lesson:", response.data.message);
      }
    } catch (error) {
      console.error("Error saving lesson:", error);
    }
  };

  const handleDelete = async (lessonId) => {
    try {
      const response = await axios.delete(
        `http://localhost:3000/lessons/delete/${lessonId}`,
        {
          withCredentials: true,
        }
      );
      if (response.status === 200) {
        setLessons(lessons.filter((lesson) => lesson._id !== lessonId));
      } else {
        console.error("Failed to delete lesson:", response.data.message);
      }
    } catch (error) {
      console.error("Error deleting lesson:", error);
    }
  };

  const handleAddLesson = async () => {
    try {
      const response = await axios.post(
        "http://localhost:3000/lessons/add",
        {
          title: newLessonTitle,
          course: courseId,
        },
        {
          withCredentials: true,
        }
      );
      if (response.status === 200) {
        setLessons([...lessons, response.data.lesson]);
        setNewLessonTitle("");
        setIsAdding(false);
      } else {
        console.error("Failed to add lesson:", response.data.message);
      }
    } catch (error) {
      console.error("Error adding lesson:", error);
    }
  };

  const handleViewQuestions = (courseId, lessonId) => {
    // Navigate to CommonQuestionInterface with the selected course and lesson
    navigate("/CommonQuestionInterface", { state: { courseId, lessonId } });
  };

  return (
    <div className="teacher-lessons">
      <Sidebar userName={userName} />
      <main className="content">
        <h1>Lessons</h1>
        <button className="add-lesson-button" onClick={() => setIsAdding(true)}>
          Add New Lesson
        </button>
        {lessons.length === 0 ? (
          <p>No lessons found</p>
        ) : (
          lessons.map((lesson) => (
            <div key={lesson._id} className="lesson-card">
              <div className="lesson-header">
                <h2>{lesson.title}</h2>
                <div className="lesson-controls">
                  <button
                    className="edit-button1"
                    onClick={() => handleEdit(lesson)}
                  >
                    Edit
                  </button>
                  <button
                    className="delete-button"
                    onClick={() => handleDelete(lesson._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="lesson-actions">
                <button
                  onClick={() =>
                    handleViewQuestions(lesson.courseId, lesson._id)
                  }
                >
                  View Questions
                </button>
              </div>
            </div>
          ))
        )}
      </main>
      {isEditing && (
        <div className="modal">
          <div className="modal-content">
            <h2>Edit Lesson</h2>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <div className="modal-actions">
              <button onClick={handleSave}>Save</button>
              <button onClick={() => setIsEditing(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      {isAdding && (
        <div className="modal">
          <div className="modal-content">
            <h2>Add New Lesson</h2>
            <input
              type="text"
              value={newLessonTitle}
              onChange={(e) => setNewLessonTitle(e.target.value)}
              placeholder="Enter lesson title"
            />
            <div className="modal-actions">
              <button onClick={handleAddLesson}>Add Lesson</button>
              <button onClick={() => setIsAdding(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default TeacherLessons;
