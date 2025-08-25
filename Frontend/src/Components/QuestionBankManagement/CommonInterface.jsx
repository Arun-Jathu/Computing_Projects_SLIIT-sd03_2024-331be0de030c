import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import "./CommonInterface.css";
import NavBar from "./NavBar";
import { jsPDF } from "jspdf";

const CommonQuestionInterface = () => {
  const [questions, setQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [filters, setFilters] = useState({
    keyword: "",
    course: "",
    lesson: "",
    difficulty: "",
  });
  const [sortOption, setSortOption] = useState("recent");
  const [courses, setCourses] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const difficultyLevels = ["Easy", "Medium", "Hard"];
  const navigate = useNavigate();
  const location = useLocation();
  const { courseId, lessonId } = location.state || {};
  const [stats, setStats] = useState([]);

  // Fetch initial data and set filters
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        await fetchCourses();
        if (courseId) {
          setFilters((prevFilters) => ({
            ...prevFilters,
            course: courseId,
            lesson: lessonId || "",
          }));
          await fetchLessons(courseId);
        }
        await fetchQuestions({ course: courseId, lesson: lessonId });
      } catch (err) {
        setError("Error loading initial data.");
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [courseId, lessonId]);

  // Fetch courses
  const fetchCourses = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/courses", {
        withCredentials: true,
      });
      setCourses(response.data);
    } catch (error) {
      console.error("Error fetching courses:", error);
      setError("Error fetching courses.");
    }
  };

  // Fetch lessons based on selected course
  useEffect(() => {
    if (filters.course) {
      fetchLessons(filters.course);
    } else {
      setLessons([]);
    }
  }, [filters.course]);

  // Fetch questions whenever filters or sorting options change
  useEffect(() => {
    if (!loading) {
      fetchQuestions(filters);
    }
  }, [filters, sortOption]);

  // Fetch questions
  const fetchQuestions = async (filtersToUse = filters) => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:3000/questions", {
        params: { ...filtersToUse, sort: sortOption },
        withCredentials: true,
      });
      setQuestions(response.data);
    } catch (error) {
      console.error("Error fetching questions:", error);
      setError("Error fetching questions.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch lessons based on courseId
  const fetchLessons = async (courseId) => {
    try {
      const response = await axios.get(
        `http://localhost:3000/api/lessons?courseId=${courseId}`,
        {
          withCredentials: true,
        }
      );
      setLessons(response.data);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      setError("Error fetching lessons.");
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchQuestions(filters);
  };

  const handleClear = () => {
    const resetFilters = {
      keyword: "",
      course: "",
      lesson: "",
      difficulty: "",
    };
    setFilters(resetFilters);
    fetchQuestions(resetFilters);
  };

  const handleSortChange = (e) => {
    setSortOption(e.target.value);
  };

  const handleDelete = (questionId) => {
    axios
      .delete(`http://localhost:3000/questions/${questionId}`, {
        withCredentials: true,
      })
      .then(() => {
        fetchQuestions();
      })
      .catch((error) => {
        console.error("Error deleting question:", error);
        alert("Error deleting question. Please try again.");
      });
  };

  const handleEdit = (questionId) => {
    navigate(`/questionEditing`, { state: { questionId } });
  };

  const handleCheckboxChange = (questionId) => {
    setSelectedQuestions((prevSelectedQuestions) =>
      prevSelectedQuestions.includes(questionId)
        ? prevSelectedQuestions.filter((id) => id !== questionId)
        : [...prevSelectedQuestions, questionId]
    );
  };

  const handleDeleteSelected = async () => {
    try {
      await axios.post(
        "http://localhost:3000/questions/bulk-delete",
        { questionIds: selectedQuestions },
        { withCredentials: true }
      );
      setQuestions((prevQuestions) =>
        prevQuestions.filter(
          (question) => !selectedQuestions.includes(question._id)
        )
      );
      setSelectedQuestions([]);
    } catch (error) {
      console.error("Error deleting selected questions:", error);
      alert("Error deleting selected questions. Please try again.");
    }
  };

  const handleExportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Quiz Questions", 10, 10);

    // Set font size for questions and answers
    doc.setFontSize(12);
    let currentY = 20;
    const spacing = 10;

    questions.forEach((question, index) => {
      // Check if the current position will overflow the page
      if (currentY + 10 > doc.internal.pageSize.height) {
        doc.addPage();
        currentY = 10;
      }

      // Print the question text in bold
      doc.setFont("helvetica", "bold");
      doc.text(
        `${index + 1}. ${question.questionText || "undefined"}`,
        10,
        currentY
      );
      currentY += 10 + spacing;

      // Print the answers
      if (question.answers && Array.isArray(question.answers)) {
        doc.setFont("helvetica", "normal");
        question.answers.forEach((answer, answerIndex) => {
          if (currentY + 10 > doc.internal.pageSize.height) {
            doc.addPage();
            currentY = 10;
          }

          doc.text(
            `${String.fromCharCode(65 + answerIndex)}) ${answer}`,
            20,
            currentY
          );
          currentY += 10;
        });
      }

      // Print the correct answer
      if (question.correctAnswer) {
        if (currentY + 10 > doc.internal.pageSize.height) {
          doc.addPage();
          currentY = 10;
        }
        doc.setFont("helvetica", "italic");
        doc.text(`Correct Answer: ${question.correctAnswer}`, 10, currentY);
        currentY += 10 + spacing;
      }
    });

    doc.save("quiz_questions.pdf");
  };

  const fetchQuestionStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:3000/api/questions/stats",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Error: ${response.statusText}`);
      }

      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error("Error fetching stats:", err);
      setError("Failed to fetch question stats.");
    }
  };

  return (
    <div className="common-question-interface">
      <NavBar />
      <div className="content">
        {loading && <p>Loading...</p>}
        {error && <p>{error}</p>}
        <div className="filter-container">
          <form onSubmit={handleSubmit} className="filter-form">
            <div className="filter-group">
              <select
                name="course"
                value={filters.course}
                onChange={handleFilterChange}
                className="filter-select"
              >
                <option value="">All Courses</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <select
                name="lesson"
                value={filters.lesson}
                onChange={handleFilterChange}
                className="filter-select"
                disabled={!filters.course}
              >
                <option value="">All Lessons</option>
                {lessons.map((lesson) => (
                  <option key={lesson._id} value={lesson._id}>
                    {lesson.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <select
                name="difficulty"
                value={filters.difficulty}
                onChange={handleFilterChange}
                className="filter-select"
              >
                <option value="">All Levels</option>
                {difficultyLevels.map((level, index) => (
                  <option key={index} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-actions">
              <button type="submit" className="filter-button submit-button">
                Submit
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="filter-button clear-button"
              >
                Clear all filters
              </button>
            </div>
          </form>
        </div>

        <div className="sort-search">
          <div className="sort-group">
            <label>Sort by</label>
            <select
              name="sort"
              value={sortOption}
              onChange={handleSortChange}
              className="sort-select"
            >
              <option value="recent">Most Recent</option>
              <option value="difficulty">Difficulty</option>
            </select>
          </div>
          {/* Export button */}
          <button onClick={handleExportToPDF} className="export-button">
            Export Questions
          </button>

          {/* Keyword Search */}
          <div className="keyword-search">
            <input
              type="text"
              name="keyword"
              value={filters.keyword}
              onChange={handleFilterChange}
              placeholder="Search with keywords"
              className="keyword-input"
            />
            <button onClick={() => fetchQuestions()} className="search-button">
              Search
            </button>
          </div>
        </div>

        <div className="question-list">
          {questions.length > 0 ? (
            questions.map((question) => (
              <div key={question._id} className="question-item">
                <input
                  type="checkbox"
                  className="checkbox"
                  checked={selectedQuestions.includes(question._id)}
                  onChange={() => handleCheckboxChange(question._id)}
                />
                <div className="question-content">
                  <h3>{question.questionText}</h3>
                  <p className="subject">
                    Subject: {question.subject?.title || "N/A"}
                  </p>
                  <p className="subtopic">
                    Subtopic: {question.subtopic?.title || "N/A"}
                  </p>
                  <p className={`difficulty ${question.difficulty}`}>
                    Difficulty: {question.difficulty}
                  </p>
                  <p className="created-at">
                    Created at:{" "}
                    {new Date(question.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="question-actions button-group">
                  <button
                    className="delete-button"
                    onClick={() => handleDelete(question._id)}
                  >
                    Delete
                  </button>
                  <button
                    className="editting-button"
                    onClick={() => handleEdit(question._id)}
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p>No questions found.</p>
          )}
        </div>
      </div>

      {selectedQuestions.length > 0 && (
        <div
          className={`bulk-delete-footer ${
            selectedQuestions.length > 0 ? "active" : ""
          }`}
        >
          <button
            className="delete-selected-button"
            onClick={handleDeleteSelected}
          >
            Delete Selected
          </button>
        </div>
      )}
    </div>
  );
};

export default CommonQuestionInterface;
