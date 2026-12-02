import Link from "next/link";
import { Suspense } from "react";
import ServiceStatus from "./ServiceStatus";

function Brand() {
  return (
    <Link className="brand" href="/auth/login" aria-label="Forma sign in">
      <span className="brand-mark">f</span>
      <span>
        forma<span className="brand-period">.</span>
      </span>
    </Link>
  );
}

function SecureLabel() {
  return (
    <span className="secure-label">
      <span className="secure-dot" /> SECURE BY DESIGN
    </span>
  );
}

export default function AuthFrame({ children }) {
  return (
    <main className="auth-shell">
      <aside className="story-panel">
        <div className="story-top">
          <Brand />
          <SecureLabel />
        </div>
        <div className="story-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" /> A SPACE THAT’S YOURS
          </div>
          <h1>
            Everything
            <br />
            starts with
            <br />
            <em>you.</em>
          </h1>
          <p>
            A thoughtful space for your work, your ideas, and all the things
            you’re building.
          </p>
        </div>
        <div className="art-card" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-orbit orbit-three" />
          <div className="art-sun" />
          <span className="art-star star-one">✳</span>
          <span className="art-star star-two">✳</span>
          <div className="art-note">
            <span className="note-dot" /> YOUR SPACE, YOUR PACE
          </div>
          <div className="art-index">
            NO. 001 <span>●</span> PERSONAL
          </div>
        </div>
        <div className="story-footer">
          <span>MADE FOR WHAT’S NEXT</span>
          <span>EST. 2026&nbsp;&nbsp; · &nbsp;&nbsp;EVERYWHERE</span>
        </div>
      </aside>

      <section className="form-panel">
        <header className="mobile-brand">
          <Brand />
          <SecureLabel />
        </header>
        <div className="form-wrap">
          <Suspense fallback={<p>Preparing your secure form…</p>}>
            {children}
          </Suspense>
        </div>
        <footer className="form-footer">
          <ServiceStatus />
          <span>© 2026 FORMA STUDIO</span>
        </footer>
      </section>
    </main>
  );
}
