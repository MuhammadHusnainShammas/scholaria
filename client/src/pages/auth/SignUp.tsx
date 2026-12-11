import { NavLink } from "react-router-dom";
import SignUpForm from "../../components/auth/SignUpForm";
import AuthLayout from "../../components/layouts/AuthLayout";

export default function SignUp() {
  return (
    <AuthLayout>
      <div className="card flex w-md flex-col gap-8">
        <div className="bg-bg flex w-full gap-2 rounded-full px-3 py-1.5">
          <NavLink
            to="/sign-in"
            className="text-heading w-full cursor-pointer rounded-full px-4 py-1.5 text-center text-sm font-semibold duration-300 ease-out hover:bg-white"
          >
            Sign In
          </NavLink>

          <button className="bg-card text-heading w-full rounded-full px-4 py-1.5 text-sm font-semibold">
            Sign Up
          </button>
        </div>

        <SignUpForm />
      </div>
    </AuthLayout>
  );
}
