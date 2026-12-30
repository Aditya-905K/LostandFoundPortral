import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin, Mail, Phone, UserRound, PackageOpen } from "lucide-react";
import { getReportById } from "../services/api";

export default function ReportDetails() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReportById(id).then(setReport).finally(() => setLoading(false));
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
              <div><CalendarDays size={18} /><span><small>Date {report.type === "lost" ? "lost" : "found"}</small><strong>{formatDate(report.date)}</strong></span></div>
            </div>
          </div>
        </div>
        <aside className="contact-card">
          <span className="eyebrow">GET IN TOUCH</span>
          <h2>Contact the reporter</h2>
          <p>If you have information about this item, reach out using the details below.</p>
          <div className="contact-line"><UserRound size={18} /><span>{report.contactName}</span></div>
          <a className="contact-line" href={`mailto:${report.contactEmail}`}><Mail size={18} /><span>{report.contactEmail}</span></a>
          {report.contactPhone && <a className="contact-line" href={`tel:${report.contactPhone}`}><Phone size={18} /><span>{report.contactPhone}</span></a>}
          <div className="safety-tip">Only share personal information when you're comfortable. Verify the item before arranging a handover.</div>
        </aside>
      </div>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "Not specified";
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}
