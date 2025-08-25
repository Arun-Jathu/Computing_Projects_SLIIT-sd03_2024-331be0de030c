import { BrowserRouter, Routes, Route } from "react-router-dom";
import Signup from "./Components/Signup";
import Login from "./Components/Login";
import Home_Teacher from "./Components/Home_Teacher";
import WelcomePage from "./Components/Welcome";
import Home_Student from "./Components/Home_Student";
import ForgotPassowrd from "./Components/ForgotPassowrd";
import ResetPassword from "./Components/ResetPassowrd";
import TeacherCourses from "./Components/Teacher_Course/TeacherCourses";
import TeacherLessons from "./Components/Teacher_Course/TeacherLessons";
import TeacherQuestions from "./Components/Teacher_Course/TeacherQuestions";
import QuestionEdit from "./Components/QuestionBankManagement/QuestionEditting";
import CommonInterface from "./Components/QuestionBankManagement/CommonInterface";
import AddQuestion from "./Components/QuestionBankManagement/AddQuestion";
import NavBar from "./Components/QuestionBankManagement/NavBar";
import StudentSettings from "./Components/Student Interfaces/StudentSettings";
import EditSettings from "./Components/Student Interfaces/EditSettings";
import TeacherSettings from "./Components/TeacherSettings";
import PersonalizedQuestionBank from "./Components/Student Interfaces/PersonalizedQuestionBank";
import ViewQuestions from "./Components/Student Interfaces/ViewQuestions";
import AnswerQuestion from "./Components/Student Interfaces/AnswerQuestion";
import EnrolledCourses from "./Components/Student Interfaces/EnrolledCourses";
import ViewDetails from "./Components/Student Interfaces/ViewDetails";
import CourseModal from "./Components/Student Interfaces/CourseModal";

import StudentCourses from "./Components/Student_Courses/StudentCourses";
import StudentLessons from "./Components/Student_Courses/StudentLessons";

//Tutorial Quiz Components
import TutorialQuiz from "./Components/Tutorial_Quiz/Tut_Quiz.jsx";
import TutorialQuizResult from "./Components/Tutorial_Quiz/Tut_QuizResults.jsx";
import TrackProgress from "./Components/Student Interfaces/Track_Progress.jsx";
import TeacherTrackProgress from "./Components/Teacher_Track_Progress.jsx";
//import CourseDetails from "./Components/Student Interfaces/CourseDetails";
//Quiz Manager Component
import QuizApp from "./Components/Quiz/Quiz.jsx";

import SearchCourses from "./Components/Student Interfaces/SearchCourses";
import StudentRequests from "./Components/Teacher_Course/StudentRequests";
import EnrolledStudents from "./Components/Teacher_Course/EnrolledStudents";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />}></Route>
        <Route path="/Teacher-Home" element={<Home_Teacher />}></Route>
        <Route path="/Student-Home" element={<Home_Student />}></Route>
        <Route path="/signup" element={<Signup />}></Route>
        <Route path="/login" element={<Login />}></Route>
        <Route path="/forgotPassword" element={<ForgotPassowrd />}></Route>
        <Route path="/resetPassword/:token" element={<ResetPassword />}></Route>
        <Route exact path="/teacherCourses" element={<TeacherCourses />} />
        <Route path="/courses/:courseId/lessons" element={<TeacherLessons />} />
        <Route
          path="/courses/:courseId/lessons/:lessonId/questions"
          element={<TeacherQuestions />}
        />
        <Route path="/questionEditing" element={<QuestionEdit />} />
        <Route path="/CommonQuestionInterface" element={<CommonInterface />} />
        <Route path="/AddQuestion" element={<AddQuestion />} />
        <Route path="/NavBar" element={<NavBar />} />
        <Route path="/" element={<Home_Student />} />
        <Route path="/settings" element={<StudentSettings />} />
        <Route path="/edit-settings" element={<EditSettings />} />
        <Route path="/teacher-settings" element={<TeacherSettings />} />
        <Route
          path="/personalized-questions"
          element={<PersonalizedQuestionBank />}
        />
        <Route path="/view-questions" element={<ViewQuestions />} />
        <Route path="/answer-questions" element={<AnswerQuestion />} />
        <Route path="/enrolled-courses" element={<EnrolledCourses />} />
        <Route path="/view-details" element={<ViewDetails />} />
        <Route path="/course-modal" element={<CourseModal />} />
        <Route path="/search-courses" element={<SearchCourses />} />
        <Route path="/tutorial_quiz" element={<TutorialQuiz />} />
        <Route path="/tutorial_result" element={<TutorialQuizResult />} />
        <Route exact path="/studentCourses" element={<StudentCourses />} />
        <Route
          path="/coursesStu/:courseId/lessons"
          element={<StudentLessons />}
        />
        <Route path="/quiz" element={<QuizApp />} />
        <Route path="/student/analytics/:username?" element={<TrackProgress />} />

        <Route
          path="/teacher/track/analytics"
          element={<TeacherTrackProgress />}
        />
        <Route
          path="/course/:courseId/requests"
          element={<StudentRequests />}
        />
        <Route
          path="/course/:courseId/enrolled-students"
          element={<EnrolledStudents />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
