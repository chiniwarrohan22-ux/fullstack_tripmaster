import { useCallback, useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import GoogleSignInButton from "./GoogleSignInButton.jsx";

function getErrorMessage(error) {
  const message = error.response?.data?.message;
  return typeof message === "string" ? message : "Sign-in failed. Please try again.";
}

function AuthPage({ mode, onSuccess }) {
  const { register, login, loginWithGoogle } = useAuth();
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isRegister = mode === "register";
  const googleSignInConfigured = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const credentials = {
      email: String(formData.get("email")).trim(),
      password: String(formData.get("password")),
    };

    try {
      if (isRegister) {
        await register({
          ...credentials,
          name: String(formData.get("name")).trim(),
        });
      } else {
        await login(credentials);
      }
      onSuccess();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleGoogleCredential = useCallback(async (credential) => {
    setErrorMessage("");
    setIsSubmitting(true);
    try {
      await loginWithGoogle(credential);
      onSuccess();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }, [loginWithGoogle, onSuccess]);

  return (
    <main className="auth-page">
      <section className="auth-story">
        <a className="brand auth-brand" href="#home" aria-label="TripMaster home">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>tripmaster</span>
        </a>
        <div>
          <p className="section-eyebrow">A good trip starts here</p>
          <h1>{isRegister ? "Make room for your next journey." : "Welcome back, traveller."}</h1>
          <p>
            Sign in to keep your bookings together and make planning your next
            escape a little easier.
          </p>
        </div>
        <a className="auth-home-link" href="#home">← Back to TripMaster</a>
      </section>

      <section className="auth-panel" aria-labelledby="auth-title">
        <div className="auth-card">
          <p className="section-eyebrow">{isRegister ? "Create your account" : "Your travel account"}</p>
          <h2 id="auth-title">{isRegister ? "Join TripMaster" : "Sign in"}</h2>
          <p className="auth-intro">
            {isRegister
              ? "Save your details and manage your bookings securely."
              : googleSignInConfigured
                ? "Use your email and password or continue with Google."
                : "Use your email and password to access your bookings."}
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            {isRegister && (
              <div className="form-field">
                <label htmlFor="authName">Full name</label>
                <input
                  id="authName"
                  name="name"
                  type="text"
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>
            )}
            <div className="form-field">
              <label htmlFor="authEmail">Email address</label>
              <input
                id="authEmail"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="authPassword">Password</label>
              <input
                id="authPassword"
                name="password"
                type="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={isRegister ? 8 : undefined}
                maxLength={72}
                required
              />
              {isRegister && <small>Use at least 8 characters.</small>}
            </div>
            {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Please wait..."
                : isRegister
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          {googleSignInConfigured && (
            <>
              <div className="auth-divider"><span>or</span></div>
              <GoogleSignInButton
                onCredential={handleGoogleCredential}
                disabled={isSubmitting}
              />
            </>
          )}

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to TripMaster?"}{" "}
            <a href={isRegister ? "#login" : "#register"}>
              {isRegister ? "Sign in" : "Create an account"}
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}

export default AuthPage;
