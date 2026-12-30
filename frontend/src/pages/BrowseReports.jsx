import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Plus, MapPin, CalendarDays, SlidersHorizontal, PackageOpen } from "lucide-react";
import { getCategories, getReports } from "../services/api";

export default function BrowseReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
    getReports().then(setReports).catch(() => setError("Cannot reach the server. Is the backend running?")).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => reports.filter(item => {
    const search = `${item.title} ${item.description} ${item.location} ${item.category}`.toLowerCase();
    return search.includes(query.toLowerCase()) &&
      (type === "all" || item.type === type) &&
      (category === "all" || item.category === category);
  }), [reports, query, type, category]);

  return (
    <div>
      <section className="hero">
        <div className="hero-inner">
          <span className="eyebrow hero-eyebrow">A LITTLE HELP GOES A LONG WAY</span>
          <h1>Lost something?<br /><span>Found something?</span></h1>
          <p>A simple place for our community to reconnect people with their belongings.</p>
          <div className="hero-actions">
            <Link to="/report" className="button white-button"><Plus size={18} /> Report an item</Link>
            <a href="#browse" className="button hero-outline">Browse reports</a>
          </div>
          <div className="hero-decoration"><PackageOpen size={120} strokeWidth={1} /></div>
        </div>
      </section>

      <section className="page browse-page" id="browse">
        <div className="section-title-row">
          <div><span className="eyebrow">COMMUNITY LISTINGS</span><h2>Recent reports</h2><p>Search for an item or browse what's been reported.</p></div>
          <Link to="/report" className="button primary desktop-post"><Plus size={17} /> Create report</Link>
        </div>

        <div className="filters-card">
          <div className="search-box"><Search size={19} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search items, places, descriptions..." aria-label="Search reports" /></div>
          <div className="filter-select"><SlidersHorizontal size={17} /><select value={type} onChange={e => setType(e.target.value)} aria-label="Filter by report type"><option value="all">All reports</option><option value="lost">Lost items</option><option value="found">Found items</option></select></div>
          <div className="filter-select"><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter by category"><option value="all">All categories</option>{categories.map(c => <option key={c.id}>{c.name}</option>)}</select></div>
        </div>

        {error && <div className="error-message">{error}</div>}
        {loading ? <div className="empty-state"><div className="spinner" />Loading reports...</div> :
          filtered.length ? <div className="report-grid">{filtered.map(item => (
            <Link className="report-card" to={`/reports/${item.id}`} key={item.id}>
              <div className="report-image">
                {item.image ? <img src={item.image} alt={item.title} /> : <div className="image-placeholder"><PackageOpen size={36} /></div>}
                <span className={`status-pill ${item.type}`}>{item.type}</span>
              </div>
              <div className="report-content">
                <span className="category-label">{item.category}</span>
                <h3>{item.title}</h3>
                <p className="report-description">{item.description}</p>
                <div className="report-meta"><span><MapPin size={14} />{item.location}</span><span><CalendarDays size={14} />{formatDate(item.date)}</span></div>
              </div>
            </Link>
          ))}</div> : <div className="empty-state"><div className="empty-icon"><PackageOpen size={30} /></div><h3>No matching reports</h3><p>Try another search or filter, or create a new report.</p><Link to="/report" className="button primary">Report an item</Link></div>
        }
        <div className="privacy-note">Please verify ownership before handing over any found item.</div>
      </section>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "Date not given";
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
