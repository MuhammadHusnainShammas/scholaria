import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import SignIn from "./pages/auth/SignIn";
import SignUp from "./pages/auth/SignUp";
import StudentDashboard from "./pages/students/StudentDashboard";
import Teachers from "./pages/students/Teachers";
import TeacherProfile from "./pages/shared/TeacherProfile";
import Proposals from "./pages/students/Proposals";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/sign-in" replace />} />

        {/* For auth related routes */}
        <Route path="/sign-in" element={<SignIn />} />
        <Route path="/sign-up" element={<SignUp />} />

        {/* Student dashboard routes */}
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/teachers" element={<Teachers />} />
        <Route path="/student/proposals" element={<Proposals />} />

        {/* profile routes */}
        <Route
          path="/student/teachers/:teacherId"
          element={<TeacherProfile />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
