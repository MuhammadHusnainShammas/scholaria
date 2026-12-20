import {
  signInSchema,
  type SignInFormData,
} from "../../utils/validations/auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export default function SignInForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
  });

  // TODO (Backend Integration): Replace console.log with POST /api/auth/sign-in.
  // Sends: { email, password }. Expects: { user, token } (role: "STUDENT" | "TEACHER" | "ADMIN").
  const onSubmit = (data: SignInFormData) => {
    console.log("Sign in data: ", data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl">Welcome Back</h1>
        <p className="text-sm">Sign in to continue</p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="font-semibold text-heading text-sm">
          Email
        </label>
        <input
          type="email"
          id="email"
          placeholder="Enter your email"
          {...register("email")}
        />

        {errors.email && (
          <p className="err-msg text-xs ml-1">{errors.email.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="password"
          className="font-semibold text-heading text-sm"
        >
          Password
        </label>
        <input
          type="password"
          id="password"
          placeholder="Enter your password"
          {...register("password")}
        />

        {errors.password && (
          <p className="err-msg text-xs ml-1">{errors.password.message}</p>
        )}
      </div>

      <h2 className="ml-auto text-main text-sm cursor-pointer">
        Forgot Password?
      </h2>

      <button className="btn w-full px-auto" type="submit">
        Sign In
      </button>
    </form>
  );
}
