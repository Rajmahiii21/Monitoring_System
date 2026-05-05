import { useState } from "react";
import Overview from "./pages/Overview";
import AdvancedScans from "./pages/AdvancedScans";
import Alerts from "./pages/Alerts";
import Reports from "./pages/Reports";

const NAV = [
  { id: "overview",  icon: "⊞", label: "Overview" },
  { id: "scans",     icon: "◎", label: "Advanced Scans" },
  { id: "alerts",    icon: "⚑", label: "Alerts" },
  { id: "reports",   icon: "▦", label: "Reports" },
];

const PAGE_MAP = {
  overview: Overview,
  scans:    AdvancedScans,
  alerts:   Alerts,
  reports:  Reports,
};

export default function App() {
  const [page, setPage] = useState("overview");
  const PageComponent = PAGE_MAP[page];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=Share+Tech+Mono&family=Exo+2:wght@300;400;600&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #080d14;
          --panel: #0d1520;
          --border: rgba(0,180,255,0.12);
          --border-bright: rgba(0,180,255,0.35);
          --accent: #00b4ff;
          --accent2: #00ffaa;
          --red: #ff3b5c;
          --yellow: #ffcc00;
          --text: #c8d8e8;
          --muted: #4a6070;
          --font-head: 'Rajdhani', sans-serif;
          --font-mono: 'Share Tech Mono', monospace;
          --font-body: 'Exo 2', sans-serif;
        }

        body { background: var(--bg); color: var(--text); font-family: var(--font-body); }

        .shell { display: flex; min-height: 100vh; }

        /* ── Sidebar ── */
        .sidebar {
          width: 200px; flex-shrink: 0;
          background: linear-gradient(180deg, #0b1623 0%, #080d14 100%);
          border-right: 1px solid var(--border);
          display: flex; flex-direction: column;
          padding: 24px 0;
          position: fixed; top: 0; left: 0; height: 100vh; z-index: 20;
        }
        .sidebar-logo {
          font-family: var(--font-head); font-size: 1.1rem; font-weight: 700;
          color: var(--accent); letter-spacing: 2px; text-transform: uppercase;
          padding: 0 20px 24px; border-bottom: 1px solid var(--border);
        }
        .nav-item {
          display: flex; align-items: center; gap: 10px;
          padding: 12px 20px; font-size: 0.88rem; font-family: var(--font-head);
          font-weight: 600; letter-spacing: 1px; cursor: pointer;
          color: var(--muted); transition: all 0.2s; text-transform: uppercase;
          border-left: 3px solid transparent; user-select: none;
        }
        .nav-item:hover { color: var(--accent); background: rgba(0,180,255,0.05); }
        .nav-item.active { color: var(--accent); border-left-color: var(--accent); background: rgba(0,180,255,0.07); }
        .nav-icon { font-size: 1rem; }

        /* ── Main ── */
        .main { flex: 1; display: flex; flex-direction: column; margin-left: 200px; }

        /* ── Topbar ── */
        .topbar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 28px;
          background: rgba(13,21,32,0.95); backdrop-filter: blur(10px);
          border-bottom: 1px solid var(--border);
          position: sticky; top: 0; z-index: 10;
        }
        .topbar-title { font-family: var(--font-head); font-size: 1.6rem; font-weight: 700; letter-spacing: 2px; }
        .topbar-subtitle { font-size: 0.78rem; color: var(--muted); margin-top: 2px; font-family: var(--font-mono); }
        .topbar-actions { display: flex; gap: 18px; align-items: center; }
        .topbar-btn {
          background: rgba(0,180,255,0.08); border: 1px solid var(--border-bright);
          color: var(--text); padding: 7px 14px; border-radius: 6px;
          font-family: var(--font-head); font-size: 0.82rem; letter-spacing: 1px;
          cursor: pointer; transition: all 0.2s; text-transform: uppercase;
        }
        .topbar-btn:hover { background: rgba(0,180,255,0.18); color: var(--accent); }

        /* ── Content ── */
        .content { padding: 22px 28px; overflow-y: auto; flex: 1; }

        /* ── Stat Cards ── */
        .stat-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 22px; }
        .stat-card {
          background: var(--panel); border: 1px solid var(--border);
          border-radius: 10px; padding: 18px 20px;
          display: flex; align-items: center; justify-content: space-between;
          position: relative; overflow: hidden;
        }
        .stat-card::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, transparent, var(--accent), transparent); opacity: 0.5;
        }
        .stat-label { font-family: var(--font-head); font-size: 0.78rem; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
        .stat-value { font-family: var(--font-head); font-size: 2.4rem; font-weight: 700; line-height: 1; }
        .stat-icon { font-size: 2rem; opacity: 0.7; }
        .stat-online .stat-value { color: var(--accent2); }
        .stat-offline .stat-value { color: var(--red); }
        .stat-health .stat-value { color: var(--accent); }
        .health-bar-wrap { margin-top: 6px; background: rgba(0,0,0,0.4); border-radius: 4px; height: 6px; width: 100%; }
        .health-bar { height: 100%; border-radius: 4px; background: linear-gradient(90deg, var(--accent2), var(--accent)); transition: width 0.6s; }
        .health-ok { font-family: var(--font-mono); font-size: 0.7rem; color: var(--accent2); margin-top: 5px; }

        /* ── Add IP ── */
        .add-card {
          background: var(--panel); border: 1px solid var(--border);
          border-radius: 10px; padding: 18px 22px; margin-bottom: 22px;
        }
        .add-card h2 { font-family: var(--font-head); font-size: 1rem; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 12px; }
        .add-row { display: flex; gap: 10px; }
        .add-input {
          flex: 1; background: rgba(0,0,0,0.4); border: 1px solid var(--border-bright);
          color: var(--text); padding: 10px 16px; border-radius: 7px;
          font-family: var(--font-mono); font-size: 0.9rem; outline: none; transition: border 0.2s;
        }
        .add-input:focus { border-color: var(--accent); box-shadow: 0 0 0 2px rgba(0,180,255,0.15); }
        .add-input::placeholder { color: var(--muted); }
        .add-btn {
          background: linear-gradient(135deg, #005fa3, #0080cc);
          border: 1px solid rgba(0,180,255,0.4); color: #fff;
          padding: 10px 28px; border-radius: 7px;
          font-family: var(--font-head); font-size: 0.95rem; font-weight: 700;
          letter-spacing: 2px; text-transform: uppercase; cursor: pointer; transition: all 0.2s;
        }
        .add-btn:hover { background: linear-gradient(135deg, #007acc, #00aaff); transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,180,255,0.3); }
        .add-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

        /* ── IP Grid ── */
        .ip-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 24px; }
        .ip-card {
          background: var(--panel); border: 1px solid var(--border);
          border-radius: 10px; padding: 14px 16px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .ip-card:hover { border-color: var(--border-bright); box-shadow: 0 0 20px rgba(0,180,255,0.08); }
        .ip-card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
        .ip-addr { font-family: var(--font-mono); font-size: 0.95rem; color: #fff; }
        .ip-flag { font-size: 1.2rem; }
        .ip-meta { font-size: 0.72rem; color: var(--muted); margin-bottom: 10px; font-family: var(--font-mono); }
        .ip-bottom { display: flex; align-items: center; justify-content: space-between; }
        .last-check { font-size: 0.7rem; color: var(--muted); font-family: var(--font-mono); line-height: 1.4; }
        .btn-row { display: flex; gap: 8px; align-items: center; }

        /* ── Badges ── */
        .status-badge {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px; border-radius: 5px;
          font-family: var(--font-head); font-size: 0.78rem; font-weight: 600; letter-spacing: 1px;
        }
        .status-up   { background: rgba(0,255,170,0.1); color: var(--accent2); border: 1px solid rgba(0,255,170,0.25); }
        .status-down { background: rgba(255,59,92,0.1);  color: var(--red);     border: 1px solid rgba(255,59,92,0.25); }
        .status-warn { background: rgba(255,204,0,0.1);  color: var(--yellow);  border: 1px solid rgba(255,204,0,0.25); }
        .dot { width: 7px; height: 7px; border-radius: 50%; display: inline-block; }
        .dot-green  { background: var(--accent2); box-shadow: 0 0 6px var(--accent2); }
        .dot-red    { background: var(--red);     box-shadow: 0 0 6px var(--red); }
        .dot-yellow { background: var(--yellow);  box-shadow: 0 0 6px var(--yellow); }

        /* ── Delete Btn ── */
        .del-btn {
          background: rgba(255,59,92,0.15); border: 1px solid rgba(255,59,92,0.35);
          color: var(--red); padding: 4px 10px; border-radius: 5px;
          font-family: var(--font-head); font-size: 0.78rem; font-weight: 600;
          letter-spacing: 1px; cursor: pointer; transition: all 0.2s;
        }
        .del-btn:hover { background: rgba(255,59,92,0.3); }

        /* ── Bottom Row ── */
        .bottom-row { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .chart-card { background: var(--panel); border: 1px solid var(--border); border-radius: 10px; padding: 18px 20px; }
        .card-title { font-family: var(--font-head); font-size: 0.9rem; letter-spacing: 2px; text-transform: uppercase; color: var(--accent); margin-bottom: 14px; }

        /* ── Log Table ── */
        .log-table { width: 100%; border-collapse: collapse; font-family: var(--font-mono); font-size: 0.72rem; }
        .log-table th { color: var(--muted); text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--border); letter-spacing: 1px; text-transform: uppercase; font-family: var(--font-head); }
        .log-table td { padding: 7px 8px; border-bottom: 1px solid rgba(255,255,255,0.03); }
        .log-table tr:hover td { background: rgba(0,180,255,0.04); }
        .change-down { color: var(--red); }
        .change-up   { color: var(--accent2); }
        .chart-tooltip { background: #0d1a26; border: 1px solid var(--border-bright); border-radius: 6px; padding: 8px 12px; font-family: var(--font-mono); font-size: 0.75rem; }

        /* ── Scrollbar ── */
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: var(--bg); }
        ::-webkit-scrollbar-thumb { background: var(--border-bright); border-radius: 4px; }
      `}</style>

      <div className="shell">
        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-logo">⬡ NetWatch</div>
          <nav style={{ marginTop: 20 }}>
            {NAV.map(({ id, icon, label }) => (
              <div
                key={id}
                className={`nav-item${page === id ? " active" : ""}`}
                onClick={() => setPage(id)}
              >
                <span className="nav-icon">{icon}</span>
                {label}
              </div>
            ))}
          </nav>
        </aside>

        {/* MAIN */}
        <div className="main">
          <header className="topbar">
            <div>
              <div className="topbar-title">🌐 IP Monitoring Dashboard</div>
              <div className="topbar-subtitle">Monitor servers, IPs & hostnames in real-time</div>
            </div>
            <div className="topbar-actions">
              <button className="topbar-btn">👤 User Profile</button>
              <button className="topbar-btn">⚙ Settings</button>
            </div>
          </header>

          <div className="content">
            <PageComponent />
          </div>
        </div>
      </div>
    </>
  );
}