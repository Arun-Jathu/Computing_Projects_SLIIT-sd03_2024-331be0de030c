import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import NavBar from "./NavBar";
import "./QuestionEdit.css";

const QuestionEditing = () => {
  const location = useLocation();
  const { questionId } = location.state || {};
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [lessonIdState, setLessonIdState] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [error, setError] = useState(""); // Error state

  // Fetch courses
  useEffect(() => {
    axios
      .get("http://localhost:3000/api/courses", { withCredentials: true })
      .then((response) => {
        if (Array.isArray(response.data)) {
          setCourses(response.data);
        } else {
          console.error("Courses data is not an array:", response.data);
          setCourses([]);
        }
      })
      .catch((error) => {
        console.error("Error fetching courses:", error);
        setError("Error fetching courses.");
      });
  }, []);

  // Fetch lessons when courseId changes
  useEffect(() => {
    if (courseId) {
      axios
        .get(`http://localhost:3000/api/lessons?courseId=${courseId}`, {
          withCredentials: true,
        })
        .then((response) => {
          if (Array.isArray(response.data)) {
            setLessons(response.data);
          } else {
            console.error("Lessons data is not an array:", response.data);
            setLessons([]);
          }
        })
        .catch((error) => {
          console.error("Error fetching lessons:", error);
          setError("Error fetching lessons.");
        });
    }
  }, [courseId]);

  // Fetch question details when questionId changes
  useEffect(() => {
    if (questionId) {
      console.log("Fetching details for question ID:", questionId); // Debug log
      axios
        .get(`http://localhost:3000/api/questions/${questionId}`, {
          withCredentials: true,
        })
        .then((response) => {
          if (response.data) {
            const {
              subject,
              subtopic,
              difficulty,
              questionText,
              answers,
              correctAnswer,
            } = response.data;
            setCourseId(subject);
            setLessonIdState(subtopic);
            setDifficulty(difficulty);
            setQuestion(questionText);
            setAnswers(answers);
            setCorrectAnswer(correctAnswer);
          } else {
            console.error("No data found for this question ID.");
            alert("No data found for this question ID.");
          }
        })
        .catch((error) => {
          if (error.response && error.response.status === 404) {
            console.error("Question not found:", error.response.data);
            alert("Question not found. Please check the question ID.");
          } else {
            console.error("Error fetching question details:", error.message);
            alert("An error occurred while fetching question details.");
          }
        });
    } else {
      console.error("No question ID provided.");
    }
  }, [questionId]);

  const handleCourseChange = (e) => {
    const selectedCourseId = e.target.value;
    setCourseId(selectedCourseId);
    setLessonIdState(""); // Reset lesson when course changes
  };

  const handleLessonChange = (e) => {
    setLessonIdState(e.target.value);
  };

  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const updatedQuestion = {
      subject: courseId,
      subtopic: lessonIdState,
      difficulty,
      questionText: question,
      answers,
      correctAnswer,
    };

    axios
      .put(
        `http://localhost:3000/api/questions/${questionId}`,
        updatedQuestion,
        {
          withCredentials: true,
        }
      )
      .then((response) => {
        console.log("Question updated:", response.data);
        setShowPopup(true);
      })
      .catch((error) => {
        console.error("Error updating question:", error);
        setError("Error updating question. Please try again.");
      });
  };

  const handlePopupResponse = (response) => {
    setShowPopup(false);
    if (response === "no") {
      navigate("/CommonQuestionInterface");
    } else {
      // Clear form
      setCourseId("");
      setLessonIdState("");
      setDifficulty("");
      setQuestion("");
      setAnswers(["", "", "", ""]);
      setCorrectAnswer("");
    }
  };

  return (
    <div className="QuestionEdit">
      <NavBar />
      <div className="content">
        <div className="creation-box">
          <h1>Edit the Question</h1>
          {error && <p className="error">{error}</p>}
          <form className="form-container" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-column">
                <label>
                  Course:
                  <select
                    value={courseId}
                    onChange={handleCourseChange}
                    required
                  >
                    <option value="">Select Course</option>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Lesson:
                  <select
                    value={lessonIdState}
                    onChange={handleLessonChange}
                    required
                    disabled={!courseId}
                  >
                    <option value="">Select Lesson</option>
                    {lessons.map((lesson) => (
                      <option key={lesson._id} value={lesson._id}>
                        {lesson.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Difficulty Level:
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    required
                  >
                    <option value="">Select Difficulty Level</option>
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </label>

                <label>
                  Question:
                  <textarea
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Enter the Question here"
                    required
                  />
                </label>
              </div>

              <div className="form-column">
                {answers.map((answer, index) => (
                  <label key={index}>
                    Answer {index + 1}:
                    <input
                      type="text"
                      value={answer}
                      onChange={(e) =>
                        handleAnswerChange(index, e.target.value)
                      }
                      placeholder={`Answer ${index + 1}`}
                      required
                    />
                  </label>
                ))}

                <label>
                  Correct Answer:
                  <select
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                    required
                  >
                    <option value="">Select Correct Answer</option>
                    {answers.map((answer, index) => (
                      <option key={index} value={answer}>
                        {answer}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <button type="submit">Update the changes</button>
          </form>
        </div>
        {showPopup && (
          <div className="popup">
            <div className="popup-content">
              <p>
                Question updated successfully. Do you want to edit another
                question?
              </p>
              <button onClick={() => handlePopupResponse("yes")}>Yes</button>
              <button onClick={() => handlePopupResponse("no")}>No</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionEditing;
