import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "../Teacher_Course/Sidebar.jsx";
import axios from "axios";
import "./Shared.css";

const SideNavBar = () => {
  const location = useLocation();
  const [selectedOption, setSelectedOption] = useState("");
  const [userName, setUserName] = useState("");
  const [error, setError] = useState("");
  const [trivia, setTrivia] = useState("");

  useEffect(() => {
    const currentPath = location.pathname;
    if (currentPath === "/CommonQuestionInterface") {
      setSelectedOption("viewQuestions");
    } else if (currentPath === "/AddQuestion") {
      setSelectedOption("addQuestion");
    } else if (currentPath === "/questionEditing") {
      setSelectedOption("editQuestion");
    } else {
      setSelectedOption("");
    }
  }, [location.pathname]);

  useEffect(() => {
    const fetchTrivia = async () => {
      try {
        const response = await axios.get(
          "http://localhost:3000/api/openai/trivia",
          {
            withCredentials: true,
          }
        );
        setTrivia(response.data.fact);
      } catch (error) {
        console.error("Error fetching trivia:", error);
        setError("Failed to load trivia. Please try again.");
      }
    };

    fetchTrivia();
  }, []);

  return (
    <div className="nav-container">
      <div className="side-nav-bar">
        <div className="nav-section">
          <nav>
            <ul>
              <li
                className={`nav-item ${
                  selectedOption === "viewQuestions" ? "selected" : ""
                }`}
              >
                <a href="/CommonQuestionInterface">
                  <i className="icon icon-view"></i> View Questions
                </a>
              </li>
              <li
                className={`nav-item ${
                  selectedOption === "addQuestion" ? "selected" : ""
                }`}
              >
                <a href="/AddQuestion">
                  <i className="icon icon-add"></i> Add Question
                </a>
              </li>
              <li
                className={`nav-item ${
                  selectedOption === "editQuestion" ? "selected" : ""
                }`}
              >
                <a href="/questionEditing">
                  <i className="icon icon-edit"></i> Edit Question
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <Sidebar userName={userName} />
    </div>
  );
};

export default SideNavBar;
