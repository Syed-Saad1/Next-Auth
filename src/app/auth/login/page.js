import AuthFlow from "@/components/auth/AuthFlow";
import { Suspense } from "react";
export default function LoginPage({ searchParams }) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
async function LoginContent({ searchParams }) {
  const query = await searchParams;
  return (
    <AuthFlow
      mode="login"
      initialEmail={typeof query.email === "string" ? query.email : ""}
    />
  );
}
