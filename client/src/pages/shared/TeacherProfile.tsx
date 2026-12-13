import { NavLink, useParams } from "react-router-dom";
import DashboardsLayout from "../../components/layouts/DashboardLayout";
import { teachers } from "../../dummyData/teachers";
import { ArrowLeft } from "lucide-react";

export default function TeacherProfile() {
  const { teacherId } = useParams();

  // finds the teacher from dummy data, in production change it to fetch teacher by id
  const teacher = teachers.find((item) => item._id === teacherId);

  // handle invalid teacher
  if (!teacher) {
    return (
      <DashboardsLayout role="STUDENT">
        <main className="card py-12 text-center">
          <h2 className="text-xl font-semibold">Teacher not found</h2>

          <NavLink
            to="/student/teachers"
            className="btn mt-4 inline-flex items-center gap-2"
          >
            <ArrowLeft size={16} />
            Back to Teachers
          </NavLink>
        </main>
      </DashboardsLayout>
    );
  }

  // calculate fyp slots
  const availableSlots = teacher.maxFypSlots - teacher.usedFypSlots;
  const isAvailable = availableSlots > 0;

  // make pfp image out of name in case no pfp image
  const initials = teacher.name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <DashboardsLayout role="STUDENT">
      <main>hi</main>
    </DashboardsLayout>
  );
}
