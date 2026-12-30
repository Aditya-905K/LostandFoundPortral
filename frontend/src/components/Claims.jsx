import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { decideClaim, getClaims, getUser, submitClaim } from "../services/api";

export default function Claims({ report, onChange }) {
  const user = getUser();
  const isOwner = user && (user.id === report.user_id || user.role !== "user");
  const [claims, setClaims] = useState([]);
  const [details, setDetails] = useState("");
  const [message, setMessage] = useState("");

  const load = () => getClaims(report.id).then(setClaims).catch(e => setMessage(e.message));
  useEffect(() => { if (isOwner) load(); }, [report.id]);

  async function send(event) {
    event.preventDefault();
    try {
      await submitClaim(report.id, details);
      setDetails("");
      setMessage("Sent. The reporter can now review it.");
    } catch (e) { setMessage(e.message); }
  }

  async function decide(id, status) {
    try {
      await decideClaim(id, status);
      await load();
      onChange();
    } catch (e) { setMessage(e.message); }
  }

  let body;
  if (!user) body = <p><Link to="/login">Log in</Link> to respond to this report.</p>;
  else if (isOwner) body = claims.length ? claims.map(c => (
    <div key={c.id} className="safety-tip">
      <p>{c.details}</p><strong>{c.status}</strong>
      {c.status === "PENDING" && c.claimant_id !== user.id && <div className="form-actions">
        <button className="button secondary" onClick={() => decide(c.id, "REJECTED")}>Reject</button>
        <button className="button primary" onClick={() => decide(c.id, "APPROVED")}>Approve</button>
      </div>}
    </div>
  )) : <p>No responses yet.</p>;
  else if (report.status !== "OPEN") body = <p>This report is closed.</p>;
  else body = (
    <form onSubmit={send}>
      <div className="field"><textarea rows="4" required minLength="10" maxLength="1000" value={details} onChange={e => setDetails(e.target.value)}
        placeholder="Give proof or information, and how to contact you" /></div>
      <button className="button primary">Send</button>
    </form>
  );

  return (
    <aside className="contact-card">
      <h2>{isOwner ? "Responses" : report.type === "found" ? "Claim this item" : "I have information"}</h2>
      {body}
      {message && <p>{message}</p>}
    </aside>
  );
}
