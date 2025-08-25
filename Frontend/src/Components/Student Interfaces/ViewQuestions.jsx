import React from 'react';
import './ViewQuestions.css';

const ViewQuestions = ({ questions }) => {
  return (
    <div className="view-questions">
      <h2>View Questions</h2>
      <ul className="question-list">
        {questions.map((question, index) => (
          <li key={index} className="question-item">
            {question}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ViewQuestions;
