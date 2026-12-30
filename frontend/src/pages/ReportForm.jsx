import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import ImageUploader from "../components/ImageUploader";
import { createReport, getCategories, getUser, uploadImage } from "../services/api";

const initialForm = {
  type: "lost",
  title: "",
  category: "",
  description: "",
  location: "",
  date: new Date().toISOString().slice(0, 10)
};

export default function ReportForm() {
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (!getUser()) return navigate("/login");
    getCategories().then(list => {
      setCategories(list);
      setForm(f => ({ ...f, category: String(list[0]?.id || "") }));
    }).catch(e => setError(e.message));
  }, []);

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const report = await createReport(form);
      if (image) {
        await uploadImage(report.id, image).catch(e => alert(`Report saved, but the photo failed: ${e.message}`));
      }
      navigate(`/reports/${report.id}`, { state: { justCreated: true } });
    } catch (err) {
      setError(err.message || "Unable to submit your report. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page narrow-page">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to browse</Link>
      <div className="page-heading">
        <span className="eyebrow">COMMUNITY NOTICEBOARD</span>
        <h1>Report an item</h1>
        <p>Share a few details so the right person can find your report.</p>
      </div>

      <form className="form-card" onSubmit={submit}>
        <div className="form-section">
          <h2>What would you like to report?</h2>
          <div className="choice-row">
            <label className={`choice-card ${form.type === "lost" ? "selected" : ""}`}>
              <input type="radio" name="type" value="lost" checked={form.type === "lost"} onChange={update} />
              <span className="choice-icon lost-icon">?</span>
              <span><strong>Lost item</strong><small>I've lost something</small></span>
            </label>
            <label className={`choice-card ${form.type === "found" ? "selected" : ""}`}>
              <input type="radio" name="type" value="found" checked={form.type === "found"} onChange={update} />
              <span className="choice-icon found-icon">✓</span>
              <span><strong>Found item</strong><small>I've found something</small></span>
            </label>
          </div>
        </div>

        <div className="form-section">
          <h2>Item details</h2>
          <div className="field">
            <label htmlFor="title">Item name <b>*</b></label>
            <input id="title" name="title" value={form.title} onChange={update} placeholder="e.g. Black water bottle" required minLength="3" maxLength="90" />
          </div>
          <div className="field">
            <label htmlFor="category">Category <b>*</b></label>
            <select id="category" name="category" value={form.category} onChange={update}>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="description">Description <b>*</b></label>
            <textarea id="description" name="description" value={form.description} onChange={update} placeholder="Describe the item, its colour, brand, or any identifying details..." rows="4" required minLength="10" maxLength="2000" />
          </div>
          <ImageUploader onImageSelect={setImage} />
        </div>

        <div className="form-section">
          <h2>When and where?</h2>
          <div className="two-col">
            <div className="field">
              <label htmlFor="date">Date <b>*</b></label>
              <input id="date" name="date" type="date" value={form.date} onChange={update} required />
            </div>
            <div className="field">
              <label htmlFor="location">Location <b>*</b></label>
              <input id="location" name="location" value={form.location} onChange={update} placeholder="e.g. Library, Block A" required minLength="2" />
            </div>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}
        <div className="form-actions">
          <Link className="button secondary" to="/">Cancel</Link>
          <button className="button primary" type="submit" disabled={busy}>{busy ? "Submitting..." : <><CheckCircle2 size={17} /> Submit report</>}</button>
        </div>
      </form>
    </div>
  );
}
