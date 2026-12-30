import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authenticate } from "../services/api";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await authenticate(mode, Object.fromEntries(new FormData(event.target)));
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page narrow-page">
      <form className="form-card" onSubmit={submit}>
        <h2>{mode === "login" ? "Log in" : "Create account"}</h2>
        <div className="field"><label>Email</label><input name="email" type="email" required /></div>
        <div className="field"><label>Password</label><input name="password" type="password" required minLength="8" maxLength="64" /></div>
        {mode === "register" && <div className="field"><label>Location</label><input name="location" required minLength="2" maxLength="100" placeholder="e.g. Boys Hostel, Block A" /></div>}
        {error && <div className="error-message">{error}</div>}
        <div className="form-actions">
          <button type="button" className="button secondary" onClick={() => setMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "New here? Register" : "Have an account? Log in"}
          </button>
          <button className="button primary">{mode === "login" ? "Log in" : "Register"}</button>
        </div>
      </form>
    </div>
  );
}
