import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Teacher_Track_Progress.css';
import Sidebar from './Teacher_Course/Sidebar';


const Teacher_Track_Progress = () => 
{
  const [findParam, setFindParam] = useState('');
  const [stdInfo, setStdInfo] = useState(null);
  const [studentProgress, setStudentProgress] = useState([]);
  const [classAverages, setClassAverages] = useState({});
  const [errorStatement, setErrorStatement] = useState('');
  const [allStudents, setAllStudents] = useState([]);

  // Fetch all students on load
  useEffect(() => {
    const fetchAllStudents = async () => {
      try {
        const result = await axios.get('http://localhost:3000/teacher/track/analytics/all-students');
        setAllStudents(result.data);
      } catch (error) {
        console.error('Error fetching all students:', error);
      }
    };
    fetchAllStudents();
  }, []);

  // Fetch a student using username
  const findStudent = async (e) => {
    e.preventDefault();
    try {
      const result = await axios.get('http://localhost:3000/teacher/track/analytics/student', {
        params: { username: findParam }
      });
      
      if (result.data) {
        setStdInfo(result.data);
        setErrorStatement('');
      } else {
        setStdInfo(null);
        setErrorStatement('Student does not exist');
      }
    } catch (error) {
      console.error('Cannot get student data:', error);
      setStdInfo(null);
      setErrorStatement('Student does not exist');
    }
  };

  // Fetch student progress on view progress onclick
  const fetchStudentProgress = async () => {
    try {
      const dataResponse = await axios.get('http://localhost:3000/teacher/track/analytics/get-student-progress', {
        params: { username: findParam },
        withCredentials: true,
      });

      const courseMarks = dataResponse.data.reduce((x, y) => {
        if (!x[y.courseTitle]) {
          x[y.courseTitle] = {
            tMarks: 0,
            fullMarks: 0,
            quizCount: 0,
          };
        }
        x[y.courseTitle].tMarks += y.score;
        x[y.courseTitle].fullMarks += y.totalMarks;
        x[y.courseTitle].quizCount += 1;

        return x;
      }, {});


      const tempCourseData = Object.keys(courseMarks).map(courseTitle => {
        const tMarks = courseMarks[courseTitle].tMarks;
        const fullMarks = courseMarks[courseTitle].fullMarks;
        const studentCoursePercentage = ((tMarks / fullMarks) * 100).toFixed(1);
        const avgMarks = (tMarks / courseMarks[courseTitle].quizCount).toFixed(2);
  
        let criteria;
        if (studentCoursePercentage < 50) {
          criteria = "fail";
        } else if (studentCoursePercentage >= 50 && studentCoursePercentage < 60) {
          criteria = "pass";
        } else if (studentCoursePercentage >= 60 && studentCoursePercentage < 80) {
          criteria = "credit";
        } else if (studentCoursePercentage >= 80 && studentCoursePercentage <= 100) {
          criteria = "distinction";
        } else {
          "ungraded"
        }
  
        return {
          courseTitle,
          tMarks,
          fullMarks,
          scoreDisplay: `${tMarks}/${fullMarks}`,
          avgMarks,
          quizCount: courseMarks[courseTitle].quizCount,
          studentCoursePercentage,
          criteria 
        };
      });

      setStudentProgress(tempCourseData);
    } catch (error) {
      console.error('Error getting student data:', error);
    }
  };
  
  const fetchClassAverages = async () => {
    try {
      const dataResponse = await axios.get('http://localhost:3000/teacher/track/analytics/get-student-avg', { withCredentials: true });
      const marksData = dataResponse.data;
  
    
      const courseTotals = marksData.reduce((x, y) => {
        if (!y.courseTitle) return x; 
  
        if (!x[y.courseTitle]) {
          x[y.courseTitle] = { totalScore: 0, totalMarks: 0, quizCount: 0 };
        }
  
        x[y.courseTitle].totalScore += y.score;
        x[y.courseTitle].totalMarks += y.totalMarks;
        x[y.courseTitle].quizCount += 1;
  
        return x;
      }, {});
  
      
      const totalCourseAvg = Object.keys(courseTotals).reduce((x, courseTitle) => {
        const tempCourse = courseTotals[courseTitle];
        x[courseTitle] = (tempCourse.totalScore / tempCourse.quizCount).toFixed(2); 
        return x;
      }, {});
  
      setClassAverages(totalCourseAvg);
    } catch (error) {
      console.error('Error fetching all student averages:', error);
    }
  };

useEffect(() => {
  fetchClassAverages(); // get class average
}, [])

const downloadCSV = () => {
  try {
    // Define headers for the CSV file
    const tableColumn = ["Course Title", "Marks/Total Marks", "Student %", "Average Marks", "Number Of Quizes", "Criteria"];

    // Map studentProgress and classAverages data to rows for CSV
    const rows = studentProgress.map(row => [
      row.courseTitle || "N/A",
      ` ${row.scoreDisplay || "N/A"}`,
      `${row.studentCoursePercentage || "0"}%`,
      row.avgMarks || "N/A",
      row.quizCount || "N/A",
      row.criteria || "N/A"
    ]);

    // Combine headers and rows into a CSV string
    let excelData = tableColumn.join(",") + "\n";
    rows.forEach(rowArray => {
      excelData += rowArray.join(",") + "\n";
    });

    const temp = new Blob([excelData], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(temp);
    link.href = url;

    // Use student’s username in filename if available
    const downloadFile = stdInfo?.username ? `${stdInfo.username}_Progress_Analytics.csv` : "Progress_Analytics.csv";
    link.download = downloadFile;
    link.click();
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error generating CSV:", error);
    alert("An error occurred while generating the CSV file. Please try again.");
  }
};


  return (
    <div className="main">
      <Sidebar></Sidebar>
      <header className="header">
        <h1>Track Student Progress</h1>
      </header>

      <div className="searchbox-container">
        <form onSubmit={findStudent}>
          <input
            type="text"
            placeholder="Enter student username"
            value={findParam}
            onChange={(e) => setFindParam(e.target.value)}
            required
          />
          <button type="submit">Search</button>
        </form>
      </div>

      <div className="student-details-container">
        {stdInfo && (
          <div className="student-details">
            <h2>Student Details</h2>
            <p><strong>First Name:</strong> {stdInfo.firstName}</p>
            <p><strong>Last Name:</strong> {stdInfo.lastName}</p>
            <p><strong>Email:</strong> {stdInfo.email}</p>
            <button className="view-progress-btn" onClick={fetchStudentProgress}>
              View Progress
            </button>
          </div>
        )}
        {!stdInfo && <div className="error-statement"><p>{errorStatement}</p></div>}
      </div>

     
      <div className="marks-container">
        <div className="header-container">
          {studentProgress.length > 0 && (
            <button className="downloadTeacherButton" onClick={downloadCSV} style={{ float: "right" }}>
              Download Table as Excel
            </button>
          )}
        </div>
        
        {studentProgress.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Course</th>
                <th>Total Score / Total Marks</th>
                <th>Percentage</th>
                <th>Average Marks</th>
                <th>Class Average</th>
                <th>Number of Quizzes</th>
                <th>Criteria</th>
              </tr>
            </thead>
            <tbody>
              {studentProgress.map((row, index) => (
                <tr key={index}>
                  <td>{row.courseTitle}</td>
                  <td>{row.scoreDisplay}</td>
                  <td>{`${row.studentCoursePercentage}%`}</td> 
                  <td>{row.avgMarks}</td>
                  <td>{classAverages[row.courseTitle] || 'N/A'}</td>
                  <td>{row.quizCount}</td>
                  <td>
                    <span className={`highlight-box ${row.criteria.toLowerCase()}`}>
                      {row.criteria}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p></p>
        )}
      </div>


      <div className="table-container">
        <h2>All Students</h2>
        <div className="wrap">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>First Name</th>
                <th>Last Name</th>
                <th>Email</th>
              </tr>
            </thead>
            <tbody>
              {allStudents.length > 0 ? (
                allStudents.map((student, index) => (
                  <tr key={index}>
                    <td>{student.username}</td>
                    <td>{student.firstName}</td>
                    <td>{student.lastName}</td>
                    <td>{student.email}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4">No students found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Teacher_Track_Progress;


