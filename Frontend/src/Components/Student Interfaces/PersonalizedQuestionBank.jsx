import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ViewQuestions from './ViewQuestions'; 
import AnswerQuestion from './AnswerQuestion'; 
import './PersonalizedQuestionBank.css';

const PersonalizedQuestionBank = () => {
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [editIndex, setEditIndex] = useState(null);
  const [editText, setEditText] = useState('');
  const [showQuestions, setShowQuestions] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answers, setAnswers] = useState({});

  // Fetch questions from the backend when component mounts
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await axios.get('http://localhost:3000/api/personalQ');
        
        // Assuming that each question has an 'answer' field in the response
        setQuestions(response.data);
  
        // Set the answers state based on the fetched questions
        const answersObj = {};
        response.data.forEach(q => {
          answersObj[q.question] = q.answer;
        });
        setAnswers(answersObj);
        
      } catch (error) {
        console.error('Error fetching questions:', error);
      }
    };
    fetchQuestions();
  }, []);

  // Add a new question
  const addQuestion = async () => {
    if (newQuestion.trim()) {
      try {
        const response = await axios.post('http://localhost:3000/api/personalQ', {
          question: newQuestion,
          answer: ''
        });
        setQuestions([...questions, response.data]);
        setNewQuestion('');
      } catch (error) {
        console.error('Error adding question:', error);
      }
    }
  };

  // Delete a question
  const deleteQuestion = async (index) => {
    const questionToDelete = questions[index];
    try {
      await axios.delete(`http://localhost:3000/api/personalQ/${questionToDelete._id}`);
      setQuestions(questions.filter((_, i) => i !== index));
      
      // Remove the answer if it exists
      const updatedAnswers = { ...answers };
      delete updatedAnswers[questionToDelete.question];
      setAnswers(updatedAnswers);
    } catch (error) {
      console.error('Error deleting question:', error);
    }
  };

  // Start editing a question
  const startEditing = (index) => {
    setEditIndex(index);
    setEditText(questions[index].question);
  };

  // Save edited question
  const saveEdit = async (index) => {
    if (!editText.trim()) {
      console.error('Question text cannot be empty');
      return;
    }
  
    const updatedQuestions = [...questions];
    updatedQuestions[index].question = editText;
  
    try {
      // Update question in the backend
      await axios.patch(`http://localhost:3000/api/personalQ/${updatedQuestions[index]._id}`, {
        question: editText  // Send the updated question text in the request body
      });
  
      // If successful, update the front-end state
      setQuestions(updatedQuestions);
      setEditIndex(null);
      setEditText('');
    } catch (error) {
      console.error('Failed to update the question:', error);
    }
  };

  // Cancel editing a question
  const cancelEdit = () => {
    setEditIndex(null);
    setEditText('');
  };

  // Toggle question view
  const toggleViewQuestions = () => {
    setShowQuestions(!showQuestions);
  };

  // Select a question for answering
  const handleSelectQuestion = (question) => {
    setSelectedQuestion(question);
  };

  // Save an answer to the selected question
  const handleSaveAnswer = async (answer) => {
    if (!selectedQuestion) return;
  
    if (!answer.trim()) {
      console.error('Answer cannot be empty');
      return;
    }
  
    // Optimistically update UI
    setAnswers({
      ...answers,
      [selectedQuestion.question]: answer
    });
  
    try {
      // Send PATCH request to update answer in the backend
      const response = await axios.patch(`http://localhost:3000/api/personalQ/${selectedQuestion._id}`, {
        answer: answer
      });
  
      console.log('Response from PATCH request:', response.data);
  
      // Update state with the server's response
      setAnswers((prevAnswers) => ({
        ...prevAnswers,
        [selectedQuestion.question]: response.data.answer
      }));
  
      // Reset selected question after saving
      setSelectedQuestion(null);
    } catch (error) {
      console.error('Failed to save the answer:', error);
    }
  };

  // Delete an answer from the database and the UI
  const handleDeleteAnswer = async (question) => {
    const updatedAnswers = { ...answers };
    
    try {
      // Send PATCH request to update the answer field to an empty string in the backend
      await axios.patch(`http://localhost:3000/api/personalQ/${questions.find(q => q.question === question)._id}`, {
        answer: ''
      });

      // Update local state after successful deletion
      delete updatedAnswers[question];
      setAnswers(updatedAnswers);
    } catch (error) {
      console.error('Failed to delete the answer from the database:', error);
    }
  };

  return (
    <div className="question-bank">
      <h1>Personalized Question Bank</h1>
      
      {/* Add new question */}
      <div className="add-question">
        <input
          type="text"
          value={newQuestion}
          onChange={(e) => setNewQuestion(e.target.value)}
          placeholder="Enter your question"
        />
        <button onClick={addQuestion}>Add Question</button>
      </div>
      
      {/* List of questions */}
      <ul className="question-list">
        {questions.map((question, index) => (
          <li key={question._id} className="question-item"> {/* Use question._id as the key */}
            {editIndex === index ? (
              <div className="edit-mode">
                <input
                  type="text"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                />
                <button onClick={() => saveEdit(index)}>Save</button>
                <button onClick={cancelEdit}>Cancel</button>
              </div>
            ) : (
              <div className="view-mode">
                <span onClick={() => handleSelectQuestion(question)}>{question.question}</span>
                <button onClick={() => startEditing(index)}>Edit</button>
                <button onClick={() => deleteQuestion(index)}>Delete</button>
              </div>
            )}
            {/* Show answer if available */}
            {answers[question.question] && (
              <div className="answer-section">
                <p>Answer: {answers[question.question]}</p>
                <button onClick={() => handleDeleteAnswer(question.question)}>Delete Answer</button>
              </div>
            )}
          </li>
        ))}
      </ul>

      {/* Toggle viewing all questions */}
      <button className="view-questions-btn" onClick={toggleViewQuestions}>
        {showQuestions ? 'Hide Questions' : 'View Questions'}
      </button>
      
      {showQuestions && <ViewQuestions questions={questions} />}
      
      {/* Answer question form */}
      {selectedQuestion && (
        <AnswerQuestion 
          question={selectedQuestion.question} 
          onSaveAnswer={handleSaveAnswer} 
        />
      )}
    </div>
  );
};

export default PersonalizedQuestionBank;
