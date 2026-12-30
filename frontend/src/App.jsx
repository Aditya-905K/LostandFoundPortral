import { NavLink, Route, Routes, Link } from "react-router-dom";
import { Search, PlusCircle, PackageSearch, MapPin } from "lucide-react";
import ReportForm from "./pages/ReportForm";
import BrowseReports from "./pages/BrowseReports";
import ReportDetails from "./pages/ReportDetails";

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark"><PackageSearch size={22} /></span>
          <span>FindIt<span className="brand-light"> Portal</span></span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end>Browse items</NavLink>
          <NavLink to="/report">Report an item</NavLink>
        </nav>
        <Link className="nav-cta" to="/report"><PlusCircle size={17} /> Post a report</Link>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<BrowseReports />} />
          <Route path="/report" element={<ReportForm />} />
          <Route path="/reports/:id" element={<ReportDetails />} />
          <Route path="*" element={
            <section className="empty-state">
              <h2>Page not found</h2>
              <p>The page you're looking for doesn't exist.</p>
              <Link className="button primary" to="/">Browse reports</Link>
            </section>
          } />
        </Routes>
      </main>

      <footer className="footer">
        <div><span className="footer-brand">FindIt Portal</span><span> · Helping belongings find their way home.</span></div>
        <div className="footer-location"><MapPin size={14} /> Your campus community</div>
      </footer>
    </div>
  );
}
