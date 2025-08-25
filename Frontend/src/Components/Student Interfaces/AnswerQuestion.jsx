import React, { useState } from 'react';
import './AnswerQuestion.css';

const AnswerQuestion = ({ question, onSaveAnswer }) => {
  const [answer, setAnswer] = useState('');

  const handleSaveAnswer = () => {
    onSaveAnswer(answer);
    setAnswer('');
  };

  return (
    <div className="answer-question">
      <h2>Answer Question</h2>
      <p>{question}</p>
      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Enter your answer"
      />
      <button onClick={handleSaveAnswer}>Save Answer</button>
    </div>
  );
};

export default AnswerQuestion;
