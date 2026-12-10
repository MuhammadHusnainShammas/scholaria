import { NavLink } from "react-router-dom";
import SignInForm from "../../components/auth/SignInForm";
import AuthLayout from "../../components/layouts/AuthLayout";

export default function SignIn() {
  return (
    <AuthLayout>
      <div className="card flex w-md flex-col gap-8">
        <div className="bg-bg flex w-full gap-2 rounded-full px-3 py-1.5">
          <button className="bg-card text-heading w-full rounded-full px-4 py-1.5 text-center text-sm font-semibold">
            Sign In
          </button>

          <NavLink
            to="/sign-up"
            className="text-heading w-full cursor-pointer rounded-full px-4 py-1.5 text-center text-sm font-semibold duration-300 ease-out hover:bg-white"
          >
            Sign Up
          </NavLink>
        </div>

        <SignInForm />
      </div>
    </AuthLayout>
  );
}
