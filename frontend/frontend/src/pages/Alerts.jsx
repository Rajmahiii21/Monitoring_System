import { useState } from "react";

const INITIAL_ALERTS = [
  { id: 1, severity: "critical", target: "133.4.5.14", message: "Host unreachable — Ping failed for 3 consecutive checks", time: "2025-05-05 12:15:32", read: false },
  { id: 2, severity: "critical", target: "172.16.5.108", message: "Mail server DOWN — Connection refused on port 25", time: "2025-05-05 12:15:54", read: false },
  { id: 3, severity: "warning", target: "8.8.8.8", message: "High latency detected — Average 280ms (threshold: 200ms)", time: "2025-05-05 11:50:10", read: false },
  { id: 4, severity: "info", target: "172.16.5.108", message: "Host recovered — Back online after 20m 25s downtime", time: "2025-05-05 11:30:00", read: true },
  { id: 5, severity: "warning", target: "133.4.5.14", message: "Packet loss at 15% — Intermittent connectivity issue", time: "2025-05-05 10:45:00", read: true },
  { id: 6, severity: "info", target: "8.8.8.8", message: "Monitoring resumed after scheduled maintenance window", time: "2025-05-05 09:00:00", read: true },
];

const SEV = {
  critical: { label: "Critical", color: "var(--red)", bg: "rgba(255,59,92,0.1)", border: "rgba(255,59,92,0.3)", icon: "⚠" },
  warning:  { label: "Warning",  color: "var(--yellow)", bg: "rgba(255,204,0,0.1)", border: "rgba(255,204,0,0.3)", icon: "◈" },
  info:     { label: "Info",     color: "var(--accent)", bg: "rgba(0,180,255,0.1)", border: "rgba(0,180,255,0.3)", icon: "◉" },
};

export default function Alerts() {
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [filter, setFilter] = useState("all");

  const markRead = (id) => setAlerts((a) => a.map((x) => x.id === id ? { ...x, read: true } : x));
  const dismiss = (id) => setAlerts((a) => a.filter((x) => x.id !== id));
  const markAll = () => setAlerts((a) => a.map((x) => ({ ...x, read: true })));

  const filtered = filter === "all" ? alerts : filter === "unread" ? alerts.filter(a => !a.read) : alerts.filter(a => a.severity === filter);
  const unread = alerts.filter(a => !a.read).length;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div className="page-title">⚑ Alerts {unread > 0 && <span className="alert-badge">{unread}</span>}</div>
            <div className="page-sub">Real-time notifications for your monitored targets</div>
          </div>
          <button className="add-btn" onClick={markAll} style={{ fontSize: "0.8rem", padding: "8px 18px" }}>Mark All Read</button>
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="alert-filters">
        {["all", "unread", "critical", "warning", "info"].map((f) => (
          <button key={f} className={`filter-tab ${filter === f ? "filter-active" : ""}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* ALERT LIST */}
      <div className="alert-list">
        {filtered.length === 0 && <div className="empty" style={{ padding: "40px" }}>No alerts in this category 🎉</div>}
        {filtered.map((alert) => {
          const s = SEV[alert.severity];
          return (
            <div key={alert.id} className={`alert-item ${alert.read ? "alert-read" : ""}`} style={{ borderLeft: `3px solid ${s.color}` }}>
              <div className="alert-icon" style={{ color: s.color }}>{s.icon}</div>
              <div className="alert-body">
                <div className="alert-top">
                  <span className="alert-sev" style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}>{s.label}</span>
                  <span className="alert-target">{alert.target}</span>
                  {!alert.read && <span className="unread-dot" />}
                </div>
                <div className="alert-msg">{alert.message}</div>
                <div className="alert-time">{alert.time}</div>
              </div>
              <div className="alert-actions">
                {!alert.read && <button className="alt-btn" onClick={() => markRead(alert.id)}>Mark Read</button>}
                <button className="del-btn" onClick={() => dismiss(alert.id)}>Dismiss</button>
              </div>
            </div>
          );
        })}
      </div>

      <style>{`
        .page-header { margin-bottom: 20px; }
        .page-title { font-family: var(--font-head); font-size: 1.6rem; font-weight: 700; letter-spacing: 2px; color: var(--accent); display: flex; align-items: center; gap: 10px; }
        .page-sub { font-family: var(--font-mono); font-size: 0.78rem; color: var(--muted); margin-top: 4px; }
        .alert-badge { background: var(--red); color: #fff; font-size: 0.7rem; padding: 2px 8px; border-radius: 20px; font-family: var(--font-mono); }
        .alert-filters { display: flex; gap: 8px; margin-bottom: 18px; flex-wrap: wrap; }
        .filter-tab {
          background: var(--panel); border: 1px solid var(--border);
          color: var(--muted); padding: 6px 16px; border-radius: 6px;
          font-family: var(--font-head); font-size: 0.78rem; letter-spacing: 1px;
          text-transform: uppercase; cursor: pointer; transition: all 0.2s;
        }
        .filter-tab:hover { color: var(--accent); border-color: var(--border-bright); }
        .filter-active { color: var(--accent) !important; border-color: var(--accent) !important; background: rgba(0,180,255,0.08) !important; }
        .alert-list { display: flex; flex-direction: column; gap: 10px; }
        .alert-item {
          background: var(--panel); border: 1px solid var(--border);
          border-radius: 10px; padding: 14px 18px;
          display: flex; align-items: flex-start; gap: 14px;
          transition: all 0.2s;
        }
        .alert-item:hover { border-color: var(--border-bright); }
        .alert-read { opacity: 0.5; }
        .alert-icon { font-size: 1.3rem; flex-shrink: 0; margin-top: 2px; }
        .alert-body { flex: 1; }
        .alert-top { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
        .alert-sev { font-family: var(--font-head); font-size: 0.72rem; font-weight: 700; letter-spacing: 1px; padding: 2px 10px; border-radius: 4px; text-transform: uppercase; }
        .alert-target { font-family: var(--font-mono); font-size: 0.82rem; color: var(--accent); }
        .unread-dot { width: 8px; height: 8px; background: var(--red); border-radius: 50%; flex-shrink: 0; }
        .alert-msg { font-family: var(--font-body); font-size: 0.85rem; color: var(--text); margin-bottom: 6px; }
        .alert-time { font-family: var(--font-mono); font-size: 0.7rem; color: var(--muted); }
        .alert-actions { display: flex; flex-direction: column; gap: 6px; flex-shrink: 0; }
        .alt-btn {
          background: rgba(0,180,255,0.1); border: 1px solid rgba(0,180,255,0.3);
          color: var(--accent); padding: 4px 12px; border-radius: 5px;
          font-family: var(--font-head); font-size: 0.75rem; letter-spacing: 1px;
          cursor: pointer; transition: all 0.2s; white-space: nowrap;
        }
        .alt-btn:hover { background: rgba(0,180,255,0.2); }
        .empty { text-align: center; color: var(--muted); font-family: var(--font-mono); }
      `}</style>
    </div>
  );
}