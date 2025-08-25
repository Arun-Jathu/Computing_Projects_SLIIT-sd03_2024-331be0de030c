
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Tut_Quiz.css'; 

const hardcodedQuestions = [
  {
    id: 1,
    questionText: "What is the capital of France?",
    answers: ["Paris", "London", "Berlin", "Madrid"],
    correctAnswer: "Paris",
  },
  {
    id: 2,
    questionText: "Which planet is known as the Red Planet?",
    answers: ["Earth", "Mars", "Jupiter", "Saturn"],
    correctAnswer: "Mars",
  },
  {
    id: 3,
    questionText: "What is the largest ocean on Earth?",
    answers: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    correctAnswer: "Pacific Ocean",
  },
  {
    id: 4,
    questionText: "Who wrote 'To Kill a Mockingbird'?",
    answers: ["Harper Lee", "Mark Twain", "Ernest Hemingway", "F. Scott Fitzgerald"],
    correctAnswer: "Harper Lee",
  },
  {
    id: 5,
    questionText: "What is the chemical symbol for Gold?",
    answers: ["Au", "Ag", "Pb", "Fe"],
    correctAnswer: "Au",
  }
];

const TutorialQuiz = () => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [timer, setTimer] = useState(hardcodedQuestions.length * 60); // 5 minutes in seconds
  const [quizFinished, setQuizFinished] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0); // Tracks tutorial steps
  const navigate = useNavigate();

  useEffect(() => {
    if (timer <= 0) {
      setQuizFinished(true);
      return;
    }

    const interval = setInterval(() => {
      setTimer(prevTimer => prevTimer - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const handleAnswerClick = (answer) => {
    if (tutorialStep === 1) {
      setSelectedAnswer(answer);
    }
  };
  const handleGoHome = () => {
    navigate('/Student-Home');
  };


  const handleNextQuestion = () => {
    if (tutorialStep === 2 && currentQuestionIndex < hardcodedQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (tutorialStep === 2 && currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = () => {
    if (tutorialStep === 2) {
      if (selectedAnswer === hardcodedQuestions[currentQuestionIndex].correctAnswer) {
        setScore(score + 1);
      }
      setQuizFinished(true);
    }
  };

  const handleQuizCompletion = () => {
    navigate('/tutorial_result', { state: { score, totalQuestions: hardcodedQuestions.length } });
  };

  useEffect(() => {
    if (quizFinished) {
      handleQuizCompletion();
    }
  }, [quizFinished, navigate]);

  const proceedToNextTutorialStep = () => {
    if (tutorialStep === 0) {
      setTutorialStep(1); // Step 1: Answering Questions
    } else if (tutorialStep === 1) {
      setTutorialStep(2); // Step 2: Navigating Questions
    } else if (tutorialStep === 2) {
      setTutorialStep(3); // Step 3: Submitting Your Answers
    } else if (tutorialStep===3){
      setTutorialStep(4); // End tutorial and start quiz
    } else {
      setTutorialStep(5);
    }

  };

  const currentQuestion = hardcodedQuestions[currentQuestionIndex];

  if (tutorialStep < 5) {
    return (
      <div className="tutorial-overlay">
        <div className="tutorial-content">
          {tutorialStep === 0 && (
            <>
              <h2>Welcome to the Quiz!</h2>
              <p>This tutorial will guide you through how to navigate the quiz.</p>
              <button onClick={proceedToNextTutorialStep}>Start Tutorial</button>
            </>
          )}
          {tutorialStep === 1 && (
            <>
              <h2>Step 1: Answering Questions</h2>
              <p>Select an answer to proceed to the next question.</p>
              <button onClick={proceedToNextTutorialStep} >Next Step</button>
              <p>Tip Make sure to have an eye out for the remaining time left</p>
            </>
          )}
          {tutorialStep === 2 && (
            <>
              <h2>Step 2: Navigating Questions</h2>
              <p>Use “Next Question” to move forward and “Previous Question” to go back.</p>
              <button onClick={handlePreviousQuestion} >Previous Question</button>
              <button onClick={handleNextQuestion} >Next Question</button>
              <button onClick={proceedToNextTutorialStep}>Next Step</button>
            </>
          )}
          {tutorialStep === 3 && (
            <>
              <h2>Step 3: Submitting Your Answers</h2>
              <p>Click “Submit” on the last question to finish the quiz.</p>
              <button onClick={proceedToNextTutorialStep} >Finish Tutorial</button>
              <p>Finish tutorial and try out the Dummy Quiz</p>
              <p></p>
            </>
          )}
          {tutorialStep === 4 && (
            <>
              <h2>You have successfully completed the Tutorial</h2>
              <p>Click Home button to Go to Home Dashboard</p>
              <p>You can either get quiz for whole course or lesson  </p><p/>
              <div className="navigation-buttons">
                {<button
                    className="nav-button"
                    onClick={handleGoHome}
                  >
                    Home Dashboard
                  </button>
                }
              </div>
            </>
            )
          }
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-container">
      <div className="timer">
        Time left: {Math.floor(timer / 60)}:{('0' + (timer % 60)).slice(-2)}
      </div>
      <div className="question-container">
        <p>0{currentQuestion.id} : {currentQuestion.questionText}</p>
        <div className="answers-container">
          {currentQuestion.answers.map((answer, index) => (
            <button
              key={index}
              className={`answer-button ${selectedAnswer === answer ? 'selected' : ''}`}
              onClick={() => handleAnswerClick(answer)}
            >
              {answer}
            </button>
          ))}
        </div>
      </div>
      <div className="navigation-buttons">
        {currentQuestionIndex > 0 && (
          <button
            className="nav-button"
            onClick={handlePreviousQuestion}
          >
            Previous Question
          </button>
        )}
        {currentQuestionIndex < hardcodedQuestions.length - 1 ? (
          <button
            className="nav-button"
            onClick={handleNextQuestion}
          >
            Next Question
          </button>
        ) : (
          <button
            className="submit-button"
            onClick={handleSubmit}
          >
            Submit
          </button>
        )}
      </div>
    </div>
  );
};

export default TutorialQuiz;

