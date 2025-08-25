import React from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import "../../CSS/TeacherQuestions.css";

const TeacherQuestions = () => {
  const navigate = useNavigate();

  return (
    <div className="teacher-questions">
      <Sidebar />
      <main className="content">
        <h1>Questions</h1>
        <button
          className="add-question-button"
          onClick={() => navigate("/AddQuestion")}
        >
          Add New Question
        </button>
      </main>
    </div>
  );
};

export default TeacherQuestions;
