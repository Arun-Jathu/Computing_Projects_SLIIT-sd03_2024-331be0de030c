import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Tut_QuizResult.css';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js';


ChartJS.register(Title, Tooltip, Legend, ArcElement);
const TutorialQuizResult = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { score, totalQuestions } = location.state || {};
    const data = {
      labels: ['Correct Answers', 'Incorrect Answers'],
      datasets: [
          {
              data: [score, totalQuestions - score],
              backgroundColor: ['#36A2EB', '#FF6384'],
              hoverBackgroundColor: ['#36A2EB', '#FF6384'],
          },
      ],
    };
    if (score === undefined || totalQuestions === undefined) {
        return <div>No results available. Please take the quiz first.</div>;
    }

    const percentage = ((score / totalQuestions) * 100).toFixed(2);

    const handleGoHome = () => {
        navigate('/Student-Home');
    };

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
};

export default TutorialQuizResult;
