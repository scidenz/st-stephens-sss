import React from "react";
import { supabase } from "./supabase";
import AdmissionsDashboard from "./AdmissionsDashboard";

export default function AdmissionsOffice() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [recoveryMode, setRecoveryMode] = React.useState(false);
  const [signedIn, setSignedIn] = React.useState(false);

  React.useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSignedIn(Boolean(data.session));
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryMode(true);
        setMessage("Please create a new password.");
      }

      if (event === "SIGNED_IN") {
        setSignedIn(true);
      }

      if (event === "SIGNED_OUT") {
        setSignedIn(false);
      }
    });

    if (signedIn) {
      return <AdmissionsDashboard />;
    }

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError("Sign-in failed. Check your email and password.");
    } else {
      setMessage("Signed in successfully.");
    }

    setLoading(false);
  }

  async function handlePasswordReset(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const redirectUrl = `${window.location.origin}/st-stephens-sss/admin.html`;

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: redirectUrl,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Password reset instructions have been sent to your email.");
    }

    setLoading(false);
  }

  async function handleNewPassword(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (newPassword.length < 8) {
      setError("Your password must contain at least 8 characters.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setError(error.message);
    } else {
      setRecoveryMode(false);
      setMessage("Your password has been updated successfully.");
    }

    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setMessage("You have signed out.");
  }

  if (signedIn && !recoveryMode) {
    return <AdmissionsDashboard />;
  }

  return (
    <section className="sss-login-page">
      <div className="sss-login-layout">
        {/* LEFT: SCHOOL BRANDING */}

        {/* LEFT: SCHOOL BRANDING */}
        <aside className="sss-login-brand">
          <div className="sss-login-brand-center">
            <img
              src={`${import.meta.env.BASE_URL}images/stbadge.webp`}
              alt="St Stephen's Secondary School badge"
              className="sss-login-badge"
            />
          </div>
          <div className="sss-login-brand-heading">
            <h1>
              St Stephen's
              <span>Secondary School</span>
            </h1>

            <div className="sss-login-divider"></div>

            <p className="sss-login-motto">LABOUR FOR A BETTER FUTURE</p>
          </div>

          <div className="sss-login-bottom">
            <div className="sss-login-assistance">
              <p className="sss-login-contact-title">FOR ASSISTANCE</p>

              <p>Call Mindtech Advertising Ltd:</p>

              <a href="tel:+256793697197">+256 793 697 197</a>

              <p>Email:</p>

              <a href="mailto:mindtechadvertisingltd@gmail.com">
                mindtechadvertisingltd@gmail.com
              </a>

              <a href="mailto:scideneffect@gmail.com">scideneffect@gmail.com</a>
            </div>

            <div className="sss-login-footer">
              <p className="sss-login-location">MUKONO-DANDIRA, UGANDA</p>

              <p>Powered by The Sciden Effect</p>

              <p>
                Copyright © 2026 The Sciden Effect Systems, Inc. All rights
                reserved.
              </p>
            </div>
          </div>
        </aside>

        {/* RIGHT: ADMINISTRATOR LOGIN */}
        <main className="sss-login-main">
          <div className="sss-login-card">
            <p className="sss-login-form-eyebrow">SCHOOL MANAGEMENT PORTAL</p>

            <h2 className="sss-login-heading">Administrator Login</h2>

            <p className="sss-login-description">
              Sign in to access the school's admissions and administration
              dashboard.
            </p>

            {recoveryMode ? (
              <form className="contact-form" onSubmit={handleNewPassword}>
                <h2>Create a new password</h2>

                <input
                  type="password"
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  required
                />

                <button className="button button-dark" disabled={loading}>
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </form>
            ) : signedIn ? (
              <AdmissionsDashboard />
            ) : (
              <>
                <form className="contact-form" onSubmit={handleLogin}>
                  <h2>Office Sign In</h2>

                  <input
                    type="email"
                    placeholder="Office email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />

                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    className="button button-dark"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "Signing in..." : "Sign In"}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={loading || !email.trim()}
                  className="sss-login-forgot"
                >
                  Forgot password?
                </button>
              </>
            )}

            {message && (
              <p className="success-message" role="status">
                {message}
              </p>
            )}

            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}
          </div>
        </main>
      </div>
    </section>
  );
}
