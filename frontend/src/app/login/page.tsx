import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Sign in | Numera",
};

interface Props {
  searchParams: Promise<{
    registered?: string;
  }>;
}

export default async function LoginPage({
  searchParams,
}: Props) {
  const params = await searchParams;

  return (
    <AuthForm
      mode="login"
      registered={params.registered === "1"}
    />
  );
}