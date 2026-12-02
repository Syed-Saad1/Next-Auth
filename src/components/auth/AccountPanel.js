"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authRequest, getCurrentUser } from "@/lib/auth-api";
export default function AccountPanel() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    getCurrentUser()
      .then((profile) => {
        if (profile) setUser(profile);
        else router.replace("/auth/login");
      })
      .catch(() => router.replace("/auth/login"))
      .finally(() => setChecking(false));
  }, [router]);

  const signOut = async () => {
    setBusy(true);
    setNotice("");
    try {
      await authRequest("logout");
      router.replace("/auth/login");
      router.refresh();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  };

  if (checking || !user) {
    return <p className="form-heading">Loading...</p>;
  }

  return (
    <>
      <div className="form-heading">
        <div className="eyebrow">
          <span className="eyebrow-line" /> YOUR ACCOUNT
        </div>
        <h2>Good to see you, {user.name.split(" ")[0]}.</h2>
        <p>Your account is ready when you are.</p>
      </div>
      {notice && (
        <div className="notice error" role="alert">
          <span className="notice-icon">!</span>
          <span>{notice}</span>
        </div>
      )}
      <div className="account-card">
        <div className="profile-row">
          <div className="avatar">
            {user.name?.charAt(0)?.toUpperCase() || "F"}
          </div>
          <div>
            <strong>{user.name}</strong>
            <span>{user.email}</span>
          </div>
          <span className="verified-pill">VERIFIED</span>
        </div>
        <div className="account-divider" />
        <div className="account-actions">
          <Link className="secondary-button" href="/account/password">
            Update password <span>↗</span>
          </Link>
          <button
            className="text-button"
            type="button"
            onClick={signOut}
            disabled={busy}
          >
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>
        <div className="session-note">
          <span className="secure-dot" /> Your session is active and protected.
        </div>
      </div>
      <div className="form-legal">
        <span>Your account is protected with an encrypted session.</span>
        <span className="legal-lock">◇ &nbsp;YOUR DATA STAYS YOURS</span>
      </div>
    </>
  );
}
