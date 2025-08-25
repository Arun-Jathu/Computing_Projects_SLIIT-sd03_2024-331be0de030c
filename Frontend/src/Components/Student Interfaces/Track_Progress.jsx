import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import Sidebar from "../Student_Courses/Sidebar_STU";
import axios from 'axios';
import "./Track_Progress.css";

// Sample data for bar chart
const barData = [
  { name: 'Unit 1', Test1: 85, Test2: 90, Test3: 0 },
  { name: 'Unit 2', Test1: 75, Test2: 80, Test3: 32 },
  { name: 'Unit 3', Test1: 95, Test2: 43, Test3: 89 },
  { name: 'Unit 4', Test1: 51, Test2: 85, Test3: 90 },
  { name: 'Unit 5', Test1: 78, Test2: 54, Test3: 76 },
  { name: 'Unit 6', Test1: 13, Test2: 75, Test3: 88 },
  { name: 'Unit 7', Test1: 90, Test2: 29, Test3: 92 },
  { name: 'Unit 8', Test1: 84, Test2: 79, Test3: 25,}
];

// PIE Chart Colours
const COLORS = ['#25F6D0', '#68DFC9', '#0BB092', '#FF8042'];

const TrackProgress = () => {
  const [username, setUsername] = useState(''); 
  const [courseData, setCourseData] = useState([]); 
  const [load, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [classAverages, setClassAverages] = useState([]); 


    const fetchUsername = async () => 
    {
      try {
        const dataResponse = await axios.get('http://localhost:3000/auth/infos', {
          withCredentials: true,
        });
        if (dataResponse.status === 200) {
          setUsername(dataResponse.data.username); // Set the username from the fetched data
        } else {
          console.error('Failed to fetch username:', dataResponse.data.message);
        }
      } catch (error) {
        console.error('Error fetching username:', error);
      }
    };

    const fetchQuizMarks = async () => 
    {
      try 
      {
        const dataResponse = await axios.get('http://localhost:3000/teacher/track/analytics/get-marks', { withCredentials: true });
        const marksData = dataResponse.data;
  

         // Assign each quiz mark based on course
         const courseMarks = marksData.reduce((x, y) => {
          if (!x[y.courseTitle]) {
            x[y.courseTitle] = {
              tMarks: 0,
              fullMarks: 0,
              quizCount: 0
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

        setCourseData(tempCourseData);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    const fetchClassAverages = async () => {
      try {
        const dataResponse = await axios.get('http://localhost:3000/teacher/track/analytics/get-class-avg', { withCredentials: true });
        const marksData = dataResponse.data;
    
        // add scores and quiz counts for each course 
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
    
        // Map course totals to calculate both the class average and percentage per course
        const avgData = Object.keys(courseTotals).reduce((acc, courseTitle) => {
        const course = courseTotals[courseTitle];
        const classAverage = (course.totalScore / course.quizCount).toFixed(2); 
        const classPercentage = ((course.totalScore / course.totalMarks) * 100).toFixed(2); 
        acc[courseTitle] = { classAverage, classPercentage };
        return acc;
        }, {});
    
        setClassAverages(avgData);
      } catch (error) {
        console.error('Error fetching class averages:', error);
      }
    };

    useEffect(() => {
      fetchUsername(); 
      fetchQuizMarks(); 
      fetchClassAverages();
    }, []);

    const downloadExcel = () => {
      const ColumnTitles = ["Course Title", "Marks/Total Marks", "Student %", "Average Marks", "Quizes Completed", "Criteria"];
      
      const rows = courseData.map(row => [
        row.courseTitle || "N/A",
        ` ${row.scoreDisplay || "N/A"}`, 
        `${row.studentCoursePercentage || "0"}%`,
        row.avgMarks || "N/A",
        row.quizCount || "N/A",
        row.criteria || "N/A"
      ]);
    
      // Aggregatae row and column
      let excelData = ColumnTitles.join(",") + "\n";
      rows.forEach(rowArray => {
        excelData += rowArray.join(",") + "\n";
      });
    
      // Create a blob and trigger download
      const test1 = new Blob([excelData], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(test1);
      link.href = url;

      const downloadName = username ? `${username}_Performance_Analytics.csv` : "Performance_Analytics_Report.csv";
      link.download = downloadName;
      link.click();
      URL.revokeObjectURL(url);
    };

  return (
    <div className="main">
      <Sidebar></Sidebar>
      <header className="header">
        <h1>Welcome, {username}</h1> {/* Display the fetched username */}
        <button className="downloadButton" onClick={downloadExcel}>Download Table as Excel</button>
      </header>

      <div className="charts-container">
        <div className="chart">
          <h2>Course Performance</h2>
          <BarChart
            width={1100}
            height={400}
            data={courseData
              .map(course => ({
                ...course,
                classPercentage: classAverages[course.courseTitle]?.classPercentage || null,
              }))
              .filter(
                course =>
                  course.studentCoursePercentage !== null || course.classPercentage !== null
              )} 
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
            barCategoryGap="22%"
          >
            <CartesianGrid strokeDasharray="0 1" />
            <XAxis dataKey="courseTitle" />
            <YAxis domain={[0, 100]} tickFormatter={(tick) => `${tick}%`} />
            <Tooltip />
            <Legend />
            <Bar name="Student Percentage" dataKey="studentCoursePercentage" fill="#12fcf1"/>
            <Bar name="Class Percentage %" dataKey="classPercentage" fill="#820cf7" />
          </BarChart>
        </div>
      </div>

      

      <div className="charts-container">
        <div className="chart">
            <h2>Course Average Marks</h2>
            <LineChart
            width={1100}
            height={400}
            data={courseData.map(course => ({
              ...course,
              classAverage: classAverages[course.courseTitle]?.classAverage || null, // Add classAverage
            }))}
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="1 10000" />
            <XAxis dataKey="courseTitle" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="avgMarks" stroke="#12DDE0" name="Student Average Marks" />
            <Line type="monotone" dataKey="classAverage" stroke="#B200FF" name="Class Avgerage Marks" />
          </LineChart>
        </div>
        </div>

        

        {/* <div className="pie-chart-container">
          <div className="active-pie-chart">
            <h2>{barData[currentUnits].name} Performance</h2>
            <PieChart width={400} height={400}>
              <Pie
                data={Object.entries(barData[currentUnits]).slice(1).map(([name, value]) => ({
                  name,
                  value
                }))}
                cx={200}
                cy={200}
                labelLine={false}
                label={({ name, percent }) =>
                  `${name}: ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={100}
                dataKey="value"
              >
                {Object.entries(barData[currentUnits]).slice(1).map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </div>
        </div>

          {/* <div className="inactive-pie-charts">
            {barData.map((unit, i) => (
              <div
                key={i}
                className={`inactive-pie-chart ${currentUnits === i ? 'active' : ''}`}
                onClick={() => pieChartOnClick(i)}
              >
                <h3>{unit.name}</h3>
                <PieChart width={100} height={100}>
                  <Pie
                    data={Object.entries(unit).slice(1).map(([name, value]) => ({
                      name,
                      value
                    }))}
                    cx={50}
                    cy={50}
                    outerRadius={40}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {Object.entries(unit).slice(1).map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </div>
            ))}
          </div>
        </div>
      </div> */}

    <div className="marks-container">
            <h2>Student Table</h2>
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Marks / Total Marks</th>
                  <th>Student %</th>
                  <th>Student Average Mark</th>
                  {/* <th>Class %</th> */}
                  <th>Class Average Mark</th>
                  <th>Quizes Completed</th>
                  <th>Criteria</th>
                </tr>
              </thead>
              <tbody>
                {courseData.map((row, index) => (
                  <tr key={index}>
                    <td>{row.courseTitle}</td>
                    <td>{row.scoreDisplay}</td> 
                    <td>{`${row.studentCoursePercentage}%`}</td> 
                    <td>{row.avgMarks}</td>
                    {/* <td>{classAverages[row.courseTitle]?.classPercentage || 'N/A'}%</td> */}
                    <td>{classAverages[row.courseTitle]?.classAverage || 'N/A'}</td>
                    <td>{row.quizCount}</td>
                    <td>  <span
                        className={`highlight-box ${
                          row.criteria.toLowerCase()
                        }`}>
                        {row.criteria}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    };
export default TrackProgress;


//backend permission
//chmod +x /Users/sasi/Desktop/sprint_2/sd03_2024/Frontend/node_modules/.bin/nodemon


