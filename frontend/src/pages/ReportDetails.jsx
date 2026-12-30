import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin, PackageOpen } from "lucide-react";
import Claims from "../components/Claims";
import { getMatches, getReportById } from "../services/api";

export default function ReportDetails() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const [matches, setMatches] = useState([]);
  const load = () => getReportById(id).then(setReport).catch(() => setReport(null)).finally(() => setLoading(false));

  useEffect(() => {
    setLoading(true);
    load();
    getMatches(id).then(setMatches).catch(() => setMatches([]));
  }, [id]);

  if (loading) return <div className="empty-state"><div className="spinner" />Loading report...</div>;
  if (!report) return <div className="empty-state"><h2>Report not found</h2><p>It may have been removed or the link is incorrect.</p><Link to="/" className="button primary">Browse reports</Link></div>;

  return (
    <div className="page detail-page">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to reports</Link>
      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-image">{report.image ? <img src={report.image} alt={report.title} /> : <div className="image-placeholder"><PackageOpen size={58} /></div>}</div>
          <div className="detail-card">
            <span className={`status-pill ${report.type}`}>{report.type}</span>
            <span className="category-label detail-category">{report.category}</span>
            <h1>{report.title}</h1>
            <p className="detail-description">{report.description}</p>
            <div className="detail-facts">
              <div><MapPin size={18} /><span><small>Location</small><strong>{report.location}</strong></span></div>
              {matches.map(m => <div key={m.report.id}><Link to={`/reports/${m.report.id}`}>Possible match: {m.report.title} ({m.score}/100)</Link></div>)}
              <div><CalendarDays size={18} /><span><small>Date {report.type === "lost" ? "lost" : "found"}</small><strong>{formatDate(report.date)}</strong></span></div>
            </div>
          </div>
        </div>
        <Claims key={report.id} report={report} onChange={load} />
      </div>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "Not specified";
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}
