import React from "react";
import Logo from "../shared/Logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="flex min-h-screen items-center justify-center">
      <header className="absolute top-4 left-8">
        <Logo />
      </header>

      {children}
    </section>
  );
}
