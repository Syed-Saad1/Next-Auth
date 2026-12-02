"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authRequest, loginRequest } from "@/lib/auth-api";

const copy = {
  login: [
    "YOUR NEXT CHAPTER",
    "Welcome back.",
    "Sign in to pick up right where you left off.",
  ],
  register: [
    "LET’S GET YOU SET UP",
    "Create your account.",
    "A better, calmer way to manage your account starts here.",
  ],
  verify: [
    "EMAIL VERIFICATION",
    "Check your inbox.",
    "Enter the 6-digit code sent to your email.",
  ],
  forgot: [
    "ACCOUNT RECOVERY",
    "Forgot your password?",
    "Enter your email and we’ll help you get back in.",
  ],
  reset: [
    "ACCOUNT RECOVERY",
    "Make it secure again.",
    "Enter the code from your email and choose a new password.",
  ],
  password: [
    "ACCOUNT SECURITY",
    "Update your password.",
    "Choose a password you haven’t used before.",
  ],
};

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  autoComplete,
  maxLength,
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
        inputMode={name === "otp" ? "numeric" : undefined}
        required
      />
    </label>
  );
}

export default function AuthFlow({ mode, initialEmail = "" }) {
  const router = useRouter();
  const [fields, setFields] = useState({
    name: "",
    email: initialEmail,
    password: "",
    otp: "",
    currentPassword: "",
    newPassword: "",
  });
  const [notice, setNotice] = useState("");
  const [verificationHref, setVerificationHref] = useState("");
  const [busy, setBusy] = useState(false);
  const [eyebrow, title, subtitle] = copy[mode];

  const updateField = (event) => {
    setFields((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    setVerificationHref("");

    try {
      if (mode === "login") {
        await loginRequest({
          email: fields.email,
          password: fields.password,
        });
        router.replace("/account");
        router.refresh();
      } else if (mode === "register") {
        await authRequest("register", {
          name: fields.name,
          email: fields.email,
          password: fields.password,
        });
        router.push(
          `/auth/verify-email?email=${encodeURIComponent(fields.email)}`,
        );
      } else if (mode === "verify") {
        await authRequest("verify-otp", {
          email: fields.email,
          otp: fields.otp,
        });
        router.replace(`/auth/login?email=${encodeURIComponent(fields.email)}`);
      } else if (mode === "forgot") {
        await authRequest("forgot-password", { email: fields.email });
        router.push(
          `/auth/reset-password?email=${encodeURIComponent(fields.email)}`,
        );
      } else if (mode === "reset") {
        await authRequest("reset-password", {
          email: fields.email,
          otp: fields.otp,
          newPassword: fields.newPassword,
        });
        router.replace(`/auth/login?email=${encodeURIComponent(fields.email)}`);
      } else if (mode === "password") {
        await authRequest(
          "update-password",
          {
            currentPassword: fields.currentPassword,
            newPassword: fields.newPassword,
          },
          "PATCH",
        );
        router.replace("/auth/login");
      }
    } catch (error) {
      setNotice(error.message);
      if (mode === "register" && error.message.startsWith("Account created")) {
        setVerificationHref(
          `/auth/verify-email?email=${encodeURIComponent(fields.email)}`,
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    setBusy(true);
    setNotice("");
    try {
      const action = mode === "verify" ? "resend-otp" : "forgot-password";
      await authRequest(action, { email: fields.email });
      setNotice("If eligible, a fresh code has been generated.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="form-heading">
        <div className="eyebrow">
          <span className="eyebrow-line" /> {eyebrow}
        </div>
        <h2>{title}</h2>
        <p>
          {mode === "verify" && fields.email
            ? `We sent a verification code to ${fields.email}.`
            : subtitle}
        </p>
      </div>

      {notice && (
        <div className="notice error" role="alert">
          <span className="notice-icon">!</span>
          <span>{notice}</span>
        </div>
      )}
      {verificationHref && (
        <div className="auth-switch verification-retry">
          <Link href={verificationHref}>
            Continue to verification and resend the code
          </Link>
        </div>
      )}

      <form className="auth-form" onSubmit={submit}>
        {mode === "register" && (
          <Field
            label="Your name"
            name="name"
            value={fields.name}
            onChange={updateField}
            placeholder="How should we call you?"
            autoComplete="name"
          />
        )}
        {mode !== "password" && (
          <Field
            label="Email address"
            name="email"
            value={fields.email}
            onChange={updateField}
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
          />
        )}
        {(mode === "login" || mode === "register") && (
          <Field
            label={mode === "login" ? "Password" : "Create a password"}
            name="password"
            value={fields.password}
            onChange={updateField}
            type="password"
            placeholder={
              mode === "login" ? "Your password" : "At least 8 characters"
            }
            autoComplete={
              mode === "login" ? "current-password" : "new-password"
            }
          />
        )}
        {(mode === "verify" || mode === "reset") && (
          <Field
            label="6-digit code"
            name="otp"
            value={fields.otp}
            onChange={updateField}
            placeholder="000000"
            autoComplete="one-time-code"
            maxLength={6}
          />
        )}
        {mode === "password" && (
          <Field
            label="Current password"
            name="currentPassword"
            value={fields.currentPassword}
            onChange={updateField}
            type="password"
            placeholder="Your current password"
            autoComplete="current-password"
          />
        )}
        {(mode === "reset" || mode === "password") && (
          <Field
            label="New password"
            name="newPassword"
            value={fields.newPassword}
            onChange={updateField}
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
        )}

        {mode === "login" && (
          <div className="form-between">
            <span className="login-hint">
              Secure sign-in with your account password
            </span>
            <Link className="inline-link" href="/auth/forgot-password">
              Forgot password?
            </Link>
          </div>
        )}
        <button className="primary-button" type="submit" disabled={busy}>
          <span>
            {busy
              ? "Please wait…"
              : {
                  login: "Sign in",
                  register: "Create account",
                  verify: "Verify email",
                  forgot: "Send reset code",
                  reset: "Reset password",
                  password: "Save new password",
                }[mode]}
          </span>
          <span className="button-arrow">↗</span>
        </button>

        {(mode === "verify" || mode === "reset") && (
          <button
            className="resend-button"
            type="button"
            onClick={resendCode}
            disabled={busy}
          >
            Didn’t receive a code? <strong>Send again</strong>
          </button>
        )}
        {mode === "login" && (
          <div className="auth-switch">
            New to Forma? <Link href="/auth/register">Create an account</Link>
          </div>
        )}
        {mode === "register" && (
          <div className="auth-switch">
            Already have an account? <Link href="/auth/login">Sign in</Link>
          </div>
        )}
        {(mode === "verify" || mode === "forgot" || mode === "reset") && (
          <div className="auth-switch">
            <Link href="/auth/login">← Back to sign in</Link>
          </div>
        )}
        {mode === "password" && (
          <div className="auth-switch">
            <Link href="/account">← Back to account</Link>
          </div>
        )}
      </form>

      <div className="form-legal">
        <span>Your account is protected with an encrypted session.</span>
        <span className="legal-lock">◇ &nbsp;YOUR DATA STAYS YOURS</span>
      </div>
    </>
  );
}
