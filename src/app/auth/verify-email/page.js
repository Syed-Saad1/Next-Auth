import AuthFlow from "@/components/auth/AuthFlow";

export default async function VerifyEmailPage({ searchParams }) {
  const query = searchParams ? await searchParams : {};
  return (
    <AuthFlow
      mode="verify"
      initialEmail={typeof query.email === "string" ? query.email : ""}
    />
  );
}
