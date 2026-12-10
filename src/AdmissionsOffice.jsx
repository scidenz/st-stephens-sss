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
    <section className="section">
      <div className="container">
        <div style={{ maxWidth: "480px", margin: "60px auto" }}>
          <p className="eyebrow">ST. STEPHEN'S SECONDARY SCHOOL</p>
          <h1>Admissions Office</h1>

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
                style={{
                  marginTop: "18px",
                  background: "none",
                  border: "none",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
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
      </div>
    </section>
  );
}
