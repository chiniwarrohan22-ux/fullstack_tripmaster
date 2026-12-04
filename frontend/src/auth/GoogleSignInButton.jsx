import { useEffect, useRef, useState } from "react";

function GoogleSignInButton({ onCredential, disabled }) {
  const buttonRef = useRef(null);
  const [loadError, setLoadError] = useState("");
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) {
      return undefined;
    }

    let active = true;
    const scriptUrl = "https://accounts.google.com/gsi/client";
    let script = document.querySelector(`script[src="${scriptUrl}"]`);

    function renderButton() {
      if (!active || !buttonRef.current) {
        return;
      }
      if (!window.google?.accounts?.id) {
        setLoadError("Google sign-in could not load. Check your internet connection.");
        return;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (typeof response.credential === "string") {
            onCredential(response.credential);
          }
        },
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text: "continue_with",
        width: 360,
      });
    }

    function handleLoadError() {
      if (active) {
        setLoadError("Google sign-in could not load. Check your internet connection.");
      }
    }

    if (window.google?.accounts?.id) {
      renderButton();
    } else {
      let shouldAppendScript = false;
      if (!script) {
        script = document.createElement("script");
        script.src = scriptUrl;
        script.async = true;
        script.defer = true;
        shouldAppendScript = true;
      }
      script.addEventListener("load", renderButton);
      script.addEventListener("error", handleLoadError);
      if (shouldAppendScript) {
        document.head.appendChild(script);
      }
    }

    return () => {
      active = false;
      script?.removeEventListener("load", renderButton);
      script?.removeEventListener("error", handleLoadError);
    };
  }, [clientId, onCredential]);

  if (!clientId) {
    return null;
  }

  return (
    <div className="google-signin">
      <div ref={buttonRef} aria-label="Continue with Google" />
      {disabled && <span className="google-signin-disabled" aria-hidden="true" />}
      {loadError && <p className="auth-error" role="alert">{loadError}</p>}
    </div>
  );
}

export default GoogleSignInButton;
