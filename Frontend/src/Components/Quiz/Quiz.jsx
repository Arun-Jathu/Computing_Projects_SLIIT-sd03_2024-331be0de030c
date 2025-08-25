// src/components/Quiz.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Quiz.css';
import './QuizResult.css';
import './QuizDetailedresults.css';
import { useLocation, useNavigate, useParams } from 'react-router-dom'; 
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, ArcElement);
axios.defaults.withCredentials = true;

const QuizApp = () => {
  const [quizId, setQuizId] = useState();
  const [questions, setQuestions] = useState([]);
  const [currentQuestionid, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState([]);
  const [timer, setTimer] = useState(60);
  const [score, setScore] = useState(null);
  const [timerInterval, setTimerInterval] = useState(null);
  //const location = useLocation();
  const navigate = useNavigate();
  const [detailed,setDetailed] = useState();
  const [result,setResult] = useState(null);
  const {state} = useLocation() ;
  const withper =false;
  const count = 2;
  const courseid = state.courseid;
  const [quiz,setQuiz] = useState(false);
  const handleGoHome = () => {
    navigate('/Student-Home');
  };
  async function getQuizAttempt(quizID) {
    try {
      const responsh = await axios.get('http://localhost:3000/quiz/attempt', {state:
       { quizId: quizID}
      });
  
      //console.log( responsh);
      return responsh.data;
    } catch (error) {
      console.error('Error fetching quiz attempt:', error);
    }
  };
  
  useEffect(() => {
    // Fetch quiz
    if (quiz==false){
      if (state.withCourse ===true)
      {
        console.log(courseid);
        axios.post(`http://localhost:3000/quiz/generate/course/${courseid}`)
          .then(response => {
            //console.log("Post worked",response);
            setQuizId(response.data.quizId);
            console.log(quizId,"using Courseid");
            setQuestions(response.data.questions);
            setQuiz(quiz => !quiz);
            if(questions.length==0){
              console.error('No questions in the system',459)
            }
            startTimer(response.data.questions.length);
          }).catch(error => console.error('Error fetching quiz:', error));
          return () => clearInterval(timerInterval);
      }else if (state.withLesson===true)
      { 
        axios.post(`http://localhost:3000/quiz/generate/lesson/${state.lessonid}`)
          .then(response => {
            //console.log("Post worked",response);
            setQuizId(response.data.quizId);
            console.log(quizId,"using lessonid");
            setQuestions(response.data.questions);
            setQuiz(quiz => !quiz);
            if(questions.length==0){
              console.error('No questions in the system',459);
            }
            startTimer(response.data.questions.length);
          }).catch(error => console.error('Error fetching quiz:', error));
        return () => clearInterval(timerInterval);
      } 


    }
  }, [state]); 
  
      
  

  useEffect(() => {
    if (timer <= 0) {
      clearInterval(timerInterval);
      handleSubmit();
    }
  }, [timer, questions]); 
  


  const startTimer = (numQuestions) => {
    const totalTime = numQuestions * 60; // 60 seconds per question
    setTimer(totalTime);
  
    
    const interval = setInterval(() => {
      setTimer(prevTimer => {
        // Stop the interval if the timer reaches 0 or below
        if (prevTimer <= 1) {
          clearInterval(interval); // Stop the timer
          return 0;
        }
        return prevTimer - 1;
      });
    }, 1000);  
    /*If needed to increase the 60s per quesion, change(1000), this to The amount of Your required minutes into 1000 */
    setTimerInterval(interval);
  };

  
  
  const handleAnswerChange = (questionId, answer) => {
    setResponses(prevResponses => {
      const existingResponse = prevResponses.find(r => r.questionId === questionId);
      if (existingResponse) {
        return prevResponses.map(r =>
          r.questionId === questionId ? { ...r, answer } : r
        );
      }
      return [...prevResponses, { questionId, answer }];
    });
  };

  
  const handleNext = () => {
    // Check if the current question has been answered
    const currentQuestion = questions[currentQuestionid];
    const isAnswered = responses.some(r => r.questionId === currentQuestion._id);

    // If current question is not answered, add it to responses with a default value
    if (!isAnswered) {
      setResponses(prevResponses => [
        ...prevResponses,
        { questionId: currentQuestion._id, answer: '' } // Default value, null or an empty string
      ]);
    }
    if (currentQuestionid < questions.length - 1) {
      setCurrentQuestion(currentQuestionid + 1);
    }
  };
  const handlePrevious = () => {
    // Check if we are not at the first question
    if (currentQuestionid > 0) {
      // Get the current question
      const currentQuestion = questions[currentQuestionid];
      // Check if the current question has been answered
      const isAnswered = responses.some(r => r.questionId === currentQuestion._id);
  
      // If current question is not answered, add it to responses with a default value
      if (!isAnswered) {
        setResponses(prevResponses => [
          ...prevResponses,
          { questionId: currentQuestion._id, answer: '' } // Default value
        ]);
      }
      
      // Move to the previous question
      setCurrentQuestion(currentQuestionid - 1);
    }
  };

  const handleDetailed =() => {
    setDetailed(true);
    setResult(getQuizAttempt(quizId));
    //setResult(getQuizAttempt('66d08edad1957ad61dcea3c9'));
    if (detailed === true && score!== null){
      return(
        <div className="detailed-results">
          <h1>Detailed Quiz Results</h1>
          {result.length === 0 ? (
            <p>No attempts available.</p>
          ) : (
            <ul>
              {result.map((data, index) => (
                <li key={index} className="Attempt">
                  <h2>Attempt {index + 1}</h2>
                  <p>Quiz ID: {data.quizId}</p>
                  <p>Score: {data.score}</p>
                  <p>Time: {new Date(data.createdAt).toLocaleString()}</p>
                  <ul>
                    {data.responses.map((response, i) => (
                      <li key={i} className="response">
                        <p>Question ID: {response.index}</p>
                        <p>Your Answer: {response.answer}</p>
                        <p>Correct Answer : {response.canswer}</p>
                        <p>Correct : {response.correct}</p>

                        {/* Whether answer is correct */}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </div>
      );
    }
  };


 
  if (score !== null && detailed !==true) {
    if (detailed !==false){
      const totalQuestions = questions.length;
      const data = {
        labels: ['Correct Answers', 'Incorrect Answers'],
        datasets: [
            {
                data: [score, totalQuestions- score],
                backgroundColor: ['#45a049', '#FF6384'],
                hoverBackgroundColor: ['#45a049', '#FF6384'],
            },
        ],
      };
      const percentage = ((score / totalQuestions) * 100).toFixed(2);
      // Options for the pie chart
      const options = {
        plugins: {
            legend: {
                position: 'bottom',
            },
        },
      };
      return (
        <div className="quiz-result">
              <h1>Quiz Results</h1>
              <p>Your Score: {score} / {totalQuestions}</p>
              <p>Percentage: {percentage}%</p>
              <div className="chart-container">
                  <Pie data={data} options={options} />
              </div>
              <button onClick={handleGoHome}>Go to Home</button>
        </div>
      );
    } 
  }
  
  const handleSubmit = () => {
    clearInterval(timerInterval);
    axios.post("http://localhost:3000/quiz/attempt", { quizId,courseid, responses })
      .then(response => {
        //console.log("Response received"); // Debug log
        setScore(response.data.score);
      })
      .catch(error => console.error("Error submitting attempt:", error));
    
  };
  if (questions.length === 0) {
    return <div>Loading...</div>;
  }

  const question = questions[currentQuestionid];
  if (questions&&(!score)){
    return (
      <div className="quiz-container">
        {/* Timer Display */}
        <div className="timer">
          Time left: {Math.floor(timer / 60)}:{('0' + (timer % 60)).slice(-2)}
        </div>
        <h1>Question {currentQuestionid + 1} of {questions.length}</h1>

        {/* Question and Answers */}
        <div className="question-container">
          {/* Displaying Question Text */}
          <p>0{currentQuestionid+1} : {question.questionText}</p>
          <div className="answers-container">
            {/* Answer Radio Buttons */}
            {question.answers.map((answer, index) => (
              <li key={index} className="answer-button">
                <input
                  type="radio"
                  name="answer"
                  value={answer}
                  checked={responses.find(response => response.questionId === question._id)?.answer === answer}
                  onChange={() => handleAnswerChange(question._id, answer)}
                />
                {answer}
              </li>
            ))}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="navigation-buttons">
          {currentQuestionid > 0 && (
            <button className="nav-button" onClick={handlePrevious}>
              Previous
            </button>
          )}
          {currentQuestionid < questions.length - 1 ? (
            <button className="nav-button" onClick={handleNext}>
              Next
            </button>
          ) : (
            <button className="submit-button" onClick={handleSubmit}>
              Submit
            </button>
          )}
        </div>
      </div>
    );
  }
};


export default QuizApp;
