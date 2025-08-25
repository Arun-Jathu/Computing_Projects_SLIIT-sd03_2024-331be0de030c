import React, { useState, useEffect } from "react";
import axios from "axios";
import "./QuestionCreation.css";

const QuestionCreation = () => {
  const [subjects, setSubjects] = useState([]);
  const [subtopics, setSubtopics] = useState([]);
  const [subjectName, setSubjectName] = useState("");
  const [subtopic, setSubtopic] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState(["", "", "", ""]);
  const [correctAnswer, setCorrectAnswer] = useState("");

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/subjects")
      .then((response) => {
        console.log("Fetched subjects:", response.data);
        if (Array.isArray(response.data)) {
          setSubjects(response.data);
        } else {
          console.error("Subjects data is not an array:", response.data);
          setSubjects([]);
        }
      })
      .catch((error) => {
        console.error("Error fetching subjects:", error);
        setSubjects([]);
      });
  }, []);

  const handleSubjectChange = (e) => {
    const selectedSubject = e.target.value;
    setSubjectName(selectedSubject);

    axios
      .get(`http://localhost:5000/api/subtopics?subject=${selectedSubject}`)
      .then((response) => {
        if (Array.isArray(response.data)) {
          setSubtopics(response.data);
        } else {
          console.error("Subtopics data is not an array:", response.data);
          setSubtopics([]);
        }
      })
      .catch((error) => {
        console.error("Error fetching subtopics:", error);
        setSubtopics([]);
      });
  };

  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newQuestion = {
      subjectName,
      subtopic,
      difficulty,
      question,
      answers,
      correctAnswer,
    };

    axios
      .post("http://localhost:5000/api/questions", newQuestion)
      .then((response) => {
        console.log("Question created:", response.data);
        setSubjectName("");
        setSubtopic("");
        setDifficulty("");
        setQuestion("");
        setAnswers(["", "", "", ""]);
        setCorrectAnswer("");
      })
      .catch((error) => {
        console.error("Error creating question:", error);
      });
  };

  return (
    <div className="question-creation">
      <div className="side-nav-bar">
        <nav>
          <ul>
            <li className="nav-item">
              <a href="/ViewQuestions">
                <i className="icon icon-view"></i> View Questions
              </a>
            </li>
            <li className="nav-item">
              <a href="/AddQuestions">
                <i className="icon icon-add"></i> Add Questions
              </a>
            </li>
            <div className="side-nav-bar">
              <nav>
                <ul>
                  <li>
                    <a href="#">View Questions</a>
                  </li>
                  <li>
                    <a href="#">Add Question</a>
                  </li>
                  <li>
                    <a href="#">Feedback</a>
                  </li>
                  <li>
                    <a href="#">About</a>
                  </li>
                </ul>
              </nav>
              <div className="pie-chart-container">
                <div className="pie-chart">
                  <div className="pie-chart-segment easy"></div>
                  <div className="pie-chart-segment medium"></div>
                  <div className="pie-chart-segment hard"></div>
                </div>
              </div>
            </div>
          </ul>
        </nav>
      </div>
      <div className="title-bar">
        <h1>Question Bank Management</h1>
        <nav>
          <a href="/add-question">Add Question</a>
          <a href="/view-questions">View Questions</a>
          <a href="/another-link">Another Link</a>
        </nav>
      </div>
      <div className="content">
        <form className="form-container" onSubmit={handleSubmit}>
          <h1>Create a New Question</h1>
          <div className="form-row">
            <div className="form-column">
              <label>
                Subject:
                <select
                  value={subjectName}
                  onChange={handleSubjectChange}
                  required
                >
                  <option value="">Select a subject</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.name}>
                      {subject.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Subtopic:
                <select
                  value={subtopic}
                  onChange={(e) => setSubtopic(e.target.value)}
                  required
                >
                  <option value="">Select a subtopic</option>
                  {subtopics.map((sub) => (
                    <option key={sub.id} value={sub.name}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Difficulty:
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  required
                >
                  <option value="">Select difficulty</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </label>

              <label>
                Question:
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="form-column">
              <label>
                Answer 1:
                <input
                  type="text"
                  value={answers[0]}
                  onChange={(e) => handleAnswerChange(0, e.target.value)}
                  required
                />
              </label>

              <label>
                Answer 2:
                <input
                  type="text"
                  value={answers[1]}
                  onChange={(e) => handleAnswerChange(1, e.target.value)}
                  required
                />
              </label>

              <label>
                Answer 3:
                <input
                  type="text"
                  value={answers[2]}
                  onChange={(e) => handleAnswerChange(2, e.target.value)}
                  required
                />
              </label>

              <label>
                Answer 4:
                <input
                  type="text"
                  value={answers[3]}
                  onChange={(e) => handleAnswerChange(3, e.target.value)}
                  required
                />
              </label>

              <label>
                Correct Answer:
                <input
                  type="text"
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  required
                />
              </label>
            </div>
          </div>

          <button type="submit">Submit Question</button>
        </form>
      </div>
    </div>
  );
};

export default QuestionCreation;
