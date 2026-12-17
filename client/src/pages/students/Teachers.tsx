import DashboardLayout from "../../components/layouts/DashboardLayout";
import TeacherBrowser from "../../components/shared/TeacherBrowser";

export default function Teachers() {
  return (
    <DashboardLayout role="STUDENT">
      <TeacherBrowser mode="browse" />
    </DashboardLayout>
  );
}
