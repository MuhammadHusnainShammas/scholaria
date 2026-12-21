import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import SignIn from "./pages/auth/SignIn";
import SignUp from "./pages/auth/SignUp";
import StudentDashboard from "./pages/students/StudentDashboard";
import Teachers from "./pages/students/Teachers";
import TeacherProfile from "./pages/shared/TeacherProfile";
import Proposals from "./pages/students/Proposals";
import CreateProposal from "./pages/students/CreateProposal";
import CgpaTracking from "./pages/students/CGPATracking";
import Forum from "./pages/shared/Forum";
import ForumCreatePost from "./pages/shared/ForumCreatePost";
import ForumPostDetails from "./pages/shared/ForumPostDetails";
import StudentProjects from "./pages/students/StudentProjects";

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
        <Route path="/student/proposals/new" element={<CreateProposal />} />
        <Route
          path="/student/proposals/:proposalId/edit"
          element={<CreateProposal />}
        />
        <Route path="/student/cgpa-tracking" element={<CgpaTracking />} />
        <Route path="/student/projects" element={<StudentProjects />} />

        {/* Forum routes (shared across Student & Teacher dashboards) */}
        <Route path="/student/forum" element={<Forum role="STUDENT" />} />
        <Route
          path="/student/forum/new"
          element={<ForumCreatePost role="STUDENT" />}
        />
        <Route
          path="/student/forum/:postId"
          element={<ForumPostDetails role="STUDENT" />}
        />
        <Route path="/teacher/forum" element={<Forum role="TEACHER" />} />
        <Route
          path="/teacher/forum/new"
          element={<ForumCreatePost role="TEACHER" />}
        />
        <Route
          path="/teacher/forum/:postId"
          element={<ForumPostDetails role="TEACHER" />}
        />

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
