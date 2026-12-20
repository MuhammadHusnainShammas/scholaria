import SignInForm from "../../components/auth/SignInForm";
import AuthLayout from "../../components/layouts/AuthLayout";
import SegmentedSwitch from "../../components/shared/SegmentedSwitch";

const AUTH_SWITCH_OPTIONS = [
  { value: "sign-in", label: "Sign In", to: "/sign-in" },
  { value: "sign-up", label: "Sign Up", to: "/sign-up" },
];

export default function SignIn() {
  return (
    <AuthLayout>
      <div className="card flex w-md flex-col gap-8">
        <SegmentedSwitch options={AUTH_SWITCH_OPTIONS} />

        <SignInForm />
      </div>
    </AuthLayout>
  );
}
