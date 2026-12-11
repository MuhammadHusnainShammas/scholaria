import {
  signUpSchema,
  type SignUpFormData,
} from "../../utils/validations/auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export default function SignUpForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
  });

  const onSubmit = (data: SignUpFormData) => {
    console.log("Sign in data: ", data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl">Creat Account</h1>
        <p className="text-sm">Sign up to continue</p>
      </div>

      <div className="flex w-full gap-4">
        {/* first name */}
        <div className="flex w-1/2 flex-col gap-2">
          <label
            htmlFor="firstName"
            className="text-heading text-sm font-semibold"
          >
            First Name
          </label>
          <input
            type="text"
            id="firstName"
            placeholder="Enter your First Name"
            {...register("firstName")}
          />

          {errors.firstName && (
            <p className="err-msg ml-1 text-xs">{errors.firstName.message}</p>
          )}
        </div>

        {/* last name */}
        <div className="flex w-1/2 flex-col gap-2">
          <label
            htmlFor="lastName"
            className="text-heading text-sm font-semibold"
          >
            Last Name
          </label>
          <input
            type="text"
            id="lastName"
            placeholder="Enter your lastName"
            {...register("lastName")}
          />

          {errors.lastName && (
            <p className="err-msg ml-1 text-xs">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      <div className="flex w-full gap-4">
        {/* university id */}
        <div className="flex w-1/2 flex-col gap-2">
          <label
            htmlFor="UniversityId"
            className="text-heading text-sm font-semibold"
          >
            University ID
          </label>
          <input
            type="text"
            id="universityId"
            maxLength={5}
            placeholder="Enter your University ID"
            {...register("universityId")}
          />

          {errors.universityId && (
            <p className="err-msg ml-1 text-xs">
              {errors.universityId.message}
            </p>
          )}
        </div>

        {/* role */}
        <div className="flex w-1/2 flex-col gap-2">
          <label htmlFor="role" className="text-heading text-sm font-semibold">
            Role
          </label>

          <select name="" id="role" defaultValue="" {...register("role")}>
            <option value="" disabled>
              Select a Role
            </option>

            <option value="STUDENT">Student</option>
            <option value="TEACHER">Teacher</option>
          </select>

          {errors.role && (
            <p className="err-msg ml-1 text-xs">{errors.role.message}</p>
          )}
        </div>
      </div>

      {/* email */}
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-heading text-sm font-semibold">
          Email
        </label>
        <input
          type="email"
          id="email"
          placeholder="Enter your email"
          {...register("email")}
        />

        {errors.email && (
          <p className="err-msg ml-1 text-xs">{errors.email.message}</p>
        )}
      </div>

      {/* password */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="password"
          className="text-heading text-sm font-semibold"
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
          <p className="err-msg ml-1 text-xs">{errors.password.message}</p>
        )}
      </div>

      {/* confirm password */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="confirmPassword"
          className="text-heading text-sm font-semibold"
        >
          Confirm Password
        </label>
        <input
          type="password"
          id="confirmPassword"
          placeholder="Confirm your password"
          {...register("confirmPassword")}
        />

        {errors.confirmPassword && (
          <p className="err-msg ml-1 text-xs">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      <button className="btn px-auto w-full" type="submit">
        Create Account
      </button>
    </form>
  );
}
