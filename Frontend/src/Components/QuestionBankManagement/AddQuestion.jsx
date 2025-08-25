import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import NavBar from "./NavBar";
import "./AddQuestion.css";

const AddQuestion = () => {
  const location = useLocation();
  const { lessonId, subjectName } = location.state || {};

  const [courses, setCourses] = useState([]); // Courses represent topics
  const [lessons, setLessons] = useState([]); // Lessons represent subtopics
  const [courseId, setCourseId] = useState("");
  const [lessonIdState, setLessonIdState] = useState(lessonId || "");
  const [difficulty, setDifficulty] = useState("");
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [error, setError] = useState(""); // Error state
  const [mode, setMode] = useState("manual"); // Mode for question creation (manual, bulk, AI)
  const [bulkFile, setBulkFile] = useState(null); // File for bulk import

  const [generatedQuestion, setGeneratedQuestion] = useState(null); // Store the generated question
  const [generatedAnswers, setGeneratedAnswers] = useState([]); // Store the generated answers
  const [showSaveButtons, setShowSaveButtons] = useState(false); // Track whether to show save/reject buttons

  // New state variables for dropdown selections
  const [selectedSubject, setSelectedSubject] = useState(""); // Add this line
  const [selectedSubtopic, setSelectedSubtopic] = useState(""); // Add this line
  const navigate = useNavigate();

  // Fetch available courses (topics) on mount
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

  // Fetch lessons (subtopics) based on selected course (subject)
  useEffect(() => {
    if (selectedSubject) {
      // Log the selected subject for debugging
      console.log("Fetching lessons for course (subject) ID:", selectedSubject);

      axios
        .get(`http://localhost:3000/api/lessons?courseId=${selectedSubject}`, {
          withCredentials: true, // If your API requires credentials like cookies
        })
        .then((response) => {
          // Check if the response data is an array
          if (Array.isArray(response.data)) {
            setLessons(response.data); // Set the lessons in state
            console.log("Fetched Lessons:", response.data); // Log fetched lessons for debugging
          } else {
            console.error("Lessons data is not an array:", response.data);
            setLessons([]); // Clear lessons if data is invalid
          }
        })
        .catch((error) => {
          console.error("Error fetching lessons:", error);
          setError("Error fetching lessons.");
        });
    } else {
      console.log("No course selected, resetting lessons.");
      setLessons([]); // Reset lessons if no course is selected
    }
  }, [selectedSubject]);

  // Lessons dropdown rendering
  <select
    id="subtopic"
    value={selectedSubtopic}
    onChange={(e) => setSelectedSubtopic(e.target.value)}
    disabled={!selectedSubject} // Disable if no subject selected
  >
    <option value="">Select Lesson</option>
    {lessons.length > 0 ? (
      lessons.map((lesson) => (
        <option key={lesson._id} value={lesson._id}>
          {lesson.title}
        </option>
      ))
    ) : (
      <option value="">No lessons available</option>
    )}
  </select>;

  const handleCourseChange = (e) => {
    const selectedCourseId = e.target.value;
    setCourseId(selectedCourseId);
    setSelectedSubject(selectedCourseId); // Set the selectedSubject here
    setLessonIdState("");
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
    const newQuestion = {
      subject: subjectName || courseId, // courseId represents the topic
      subtopic: lessonIdState, // lessonIdState represents the subtopic
      difficulty,
      questionText: question,
      answers,
      correctAnswer,
    };

    axios
      .post("http://localhost:3000/questions", newQuestion, {
        withCredentials: true,
      })
      .then((response) => {
        console.log("Question created:", response.data);
        setShowPopup(true);
      })
      .catch((error) => {
        console.error("Error creating question:", error);
        setError("Error creating question. Please try again.");
      });
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();

    if (!bulkFile) {
      setError("Please upload a file before submitting.");
      return;
    }

    // Validate file type (accept only .xlsx or .xls)
    const validFileExtensions = [".xlsx", ".xls"];
    const fileExtension = bulkFile.name.split(".").pop();
    if (!validFileExtensions.includes(`.${fileExtension}`)) {
      setError(
        "Invalid file type. Please upload an Excel file (.xlsx or .xls)."
      );
      return;
    }

    const formData = new FormData();
    formData.append("file", bulkFile);

    try {
      const response = await axios.post(
        "http://localhost:3000/api/questions/bulk-import",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      console.log("Bulk import successful:", response.data);
      setError(""); // Clear any previous error
      alert("Bulk import successful!"); // Show success message
    } catch (error) {
      console.error("Error importing bulk questions:", error);
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        // Show error returned by the server
        setError(
          `Error importing bulk questions: ${error.response.data.message}`
        );
      } else {
        setError(
          "An unexpected error occurred during bulk import. Please try again."
        );
      }
    }
  };
  // Handle AI question generation
  const handleAIQuestionGeneration = async () => {
    // Check if both course and lesson are selected
    if (!courseId || !lessonIdState) {
      return;
    }

    try {
      const token = localStorage.getItem("authToken"); // Get the auth token from localStorage

      // Find the course and lesson titles based on selected IDs
      const selectedCourse = courses.find(
        (course) => course._id === courseId
      )?.title;
      const selectedLesson = lessons.find(
        (lesson) => lesson._id === lessonIdState
      )?.title;

      // Log the selected course and lesson for debugging
      console.log("Selected Course:", selectedCourse);
      console.log("Selected Lesson:", selectedLesson);

      // Ensure both course and lesson titles exist
      if (!selectedCourse || !selectedLesson) {
        setError("Invalid course or lesson selected.");
        return;
      }

      // Construct a dynamic prompt for generating an MCQ question
      const prompt = `Generate a multiple-choice question with 4 options and the correct answer for the lesson titled "${selectedLesson}" from the subject "${selectedCourse}" at a ${difficulty.toLowerCase()} difficulty. Avoid numbering and lettering in options and keep it suitable for an algorithm to classify.`;

      // Log the generated prompt for debugging
      console.log("Generated Prompt:", prompt);

      const response = await fetch(
        "http://localhost:3000/api/questions/generate-question", // API endpoint for generating a question
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // Send the token in the Authorization header
          },
          body: JSON.stringify({
            subject: courseId, // Send the course ID
            subtopic: lessonIdState, // Send the lesson ID
            difficulty, // Send the selected difficulty
            topic: prompt, // Send the generated prompt
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        // Set the generated question and answers in state to be displayed
        setGeneratedQuestion(result.question.questionText);
        setGeneratedAnswers(result.question.answers);
        setShowSaveButtons(true); // Show save/reject buttons
        setError(null); // Clear previous errors
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error("Error generating question:", error.message);
      setError("An error occurred while generating the question.");
    }
  };

  // Function to handle rejecting the question
  const handleRejectQuestion = () => {
    // Reset generated question and answers
    setGeneratedQuestion(null);
    setGeneratedAnswers([]);
    setShowSaveButtons(false); // Hide the save/reject buttons

    // Automatically generate a new question after rejection
    handleAIQuestionGeneration();
  };

  // Function to handle saving the question
  const handleSaveQuestion = async () => {
    if (!generatedQuestion || generatedAnswers.length === 0) {
      setError("No question generated to save.");
      return;
    }

    try {
      const token = localStorage.getItem("authToken"); // Get the auth token from localStorage

      const response = await fetch(
        "http://localhost:3000/api/questions/save-question", // API endpoint for saving the question
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // Send the token in the Authorization header
          },
          body: JSON.stringify({
            subject: courseId,
            subtopic: lessonIdState,
            difficulty,
            questionText: generatedQuestion,
            answers: generatedAnswers,
            correctAnswer: generatedAnswers[0], // Assuming the first answer is correct, adjust if necessary
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        alert("Question saved successfully!");
        // Reset generated question and answers
        setGeneratedQuestion(null);
        setGeneratedAnswers([]);
        setShowSaveButtons(false); // Hide the save/reject buttons

        // Automatically generate a new question after saving
        handleAIQuestionGeneration();
      } else {
        setError(result.message);
      }
    } catch (error) {
      console.error("Error saving question:", error.message);
      setError("An error occurred while saving the question.");
    }
  };

  const handlePopupResponse = (response) => {
    setShowPopup(false);
    if (response === "no") {
      navigate("/CommonQuestionInterface");
    } else {
      // Reset state for normal question creation
      setCourseId("");
      setLessonIdState("");
      setDifficulty("");
      setQuestion("");
      setAnswers(["", "", "", ""]);
      setCorrectAnswer("");
      setBulkFile(null);
      setError(""); // Clear any previous errors
    }
  };

  return (
    <div className="AddQuestion">
      <NavBar />
      <div className="content">
        <div className="creation-box">
          <h1>Create a New Question</h1>
          <div className="mode-toggle-wrapper">
            <div className="mode-toggle">
              <div className="toggle-container">
                <button
                  className={`toggle-button ${
                    mode === "manual" ? "active" : ""
                  }`}
                  onClick={() => setMode("manual")}
                >
                  Manual
                </button>
                <button
                  className={`toggle-button ${mode === "bulk" ? "active" : ""}`}
                  onClick={() => setMode("bulk")}
                >
                  Bulk Import
                </button>
                <button
                  className={`toggle-button ${mode === "ai" ? "active" : ""}`}
                  onClick={() => {
                    setMode("ai");
                    handleAIQuestionGeneration();
                  }}
                >
                  AI Generation
                </button>
                <div
                  className="slider"
                  style={{
                    left: `${
                      mode === "manual" ? 0 : mode === "bulk" ? 33.33 : 66.66
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          {error && <p className="error">{error}</p>}

          {mode === "manual" && (
            <form className="form-container" onSubmit={handleSubmit}>
              {/* Normal Adding Form */}
              <div className="form-row">
                <div className="form-column">
                  {/* Course represents the topic */}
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

                  {/* Lesson represents the subtopic */}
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

                  {/* Difficulty Level */}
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

                  {/* Question Text */}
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
                  {/* Answers */}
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

                  {/* Correct Answer */}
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

              <button type="submit">Submit Question</button>
            </form>
          )}

          {mode === "bulk" && (
            <form className="form-container" onSubmit={handleBulkSubmit}>
              <label>
                Upload Bulk File:
                <input
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={(e) => setBulkFile(e.target.files[0])}
                  required
                />
              </label>
              <button type="submit">Upload Bulk Questions</button>
            </form>
          )}

          {mode === "ai" && (
            <div className="ai-question-generation">
              {/* Form row for course, lesson, and difficulty */}
              <div className="form-row">
                {/* Course Selector */}
                <div className="form-column">
                  <label htmlFor="subject">Course:</label>
                  <select
                    id="subject"
                    value={selectedSubject}
                    onChange={(e) => {
                      const selectedCourseId = e.target.value;
                      setSelectedSubject(selectedCourseId);
                      setCourseId(selectedCourseId);
                      setLessonIdState("");
                      setSelectedSubtopic("");

                      // Fetch lessons based on the selected course (subject)
                      axios
                        .get(
                          `http://localhost:3000/api/lessons?courseId=${selectedCourseId}`,
                          {
                            withCredentials: true,
                          }
                        )
                        .then((response) => {
                          if (Array.isArray(response.data)) {
                            setLessons(response.data);
                          } else {
                            console.error(
                              "Lessons data is not an array:",
                              response.data
                            );
                            setLessons([]);
                          }
                        })
                        .catch((error) => {
                          console.error("Error fetching lessons:", error);
                          setLessons([]);
                          setError("Error fetching lessons.");
                        });
                    }}
                  >
                    <option value="">-- Select a subject --</option>
                    {courses.map((subject) => (
                      <option key={subject._id} value={subject._id}>
                        {subject.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Lesson Selector */}
                <div className="form-column">
                  <label htmlFor="subtopic">Lesson:</label>
                  <select
                    id="subtopic"
                    value={selectedSubtopic}
                    onChange={(e) => {
                      setSelectedSubtopic(e.target.value);
                      setLessonIdState(e.target.value);
                    }}
                    disabled={!lessons.length}
                  >
                    <option value="">-- Select a lesson --</option>
                    {lessons.length > 0 ? (
                      lessons.map((lesson) => (
                        <option key={lesson._id} value={lesson._id}>
                          {lesson.title}
                        </option>
                      ))
                    ) : (
                      <option disabled>No lessons available</option>
                    )}
                  </select>
                </div>

                {/* Difficulty Selector */}
                <div className="form-column">
                  <label htmlFor="difficulty">Difficulty:</label>
                  <select
                    id="difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              {/* Question generation button */}
              <button onClick={handleAIQuestionGeneration}>
                Generate Question
              </button>

              {/* Generated question and answers */}
              {generatedQuestion && (
                <>
                  {/* Question Display */}
                  <div className="generated-question-container">
                    <label>Question:</label>
                    <p>{generatedQuestion}</p>

                    {/* Answers Display as List */}
                    <ul className="answer-list">
                      {generatedAnswers.map((answer, index) => (
                        <li key={index}>{answer}</li> // Display each answer in list format
                      ))}
                    </ul>
                  </div>

                  {/* Save/Reject Buttons */}
                  <div className="button-group">
                    <button onClick={handleSaveQuestion}>Save</button>
                    <button className="reject" onClick={handleRejectQuestion}>
                      Reject
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {showPopup && (
          <div className="popup">
            <div>
              <p>
                Question submitted successfully! Would you like to add another?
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

export default AddQuestion;
