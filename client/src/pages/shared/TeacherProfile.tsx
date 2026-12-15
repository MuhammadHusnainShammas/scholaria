import { NavLink, useParams } from "react-router-dom";
import DashboardsLayout from "../../components/layouts/DashboardLayout";
import { teachers } from "../../dummyData/teachers";
import { ArrowLeft } from "lucide-react";
import Pfp from "../../components/shared/Pfp";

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

  return (
    <DashboardsLayout role="STUDENT">
      <main>
        <div className="card flex gap-4">
          <Pfp
            name={teacher.name}
            src={teacher.profilePicture}
            className="size-20 text-lg"
          />
          <div className="flex flex-col gap-1">
            <h2>{teacher.name}</h2>
            <p>{teacher.department}</p>
            <div className="flex items-center gap-2">
              <h3 className="text-sm">Specializations: </h3>
              {teacher.specialization.map((item) => (
                <span key={item} className="tag text-xs">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>
      </main>
    </DashboardsLayout>
  );
}
