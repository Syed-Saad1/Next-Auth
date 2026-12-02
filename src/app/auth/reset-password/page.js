import AuthFlow from "@/components/auth/AuthFlow";

export default async function ResetPasswordPage({ searchParams }) {
  const query = searchParams ? await searchParams : {};
  return (
    <AuthFlow
      mode="reset"
      initialEmail={typeof query.email === "string" ? query.email : ""}
    />
  );
}
