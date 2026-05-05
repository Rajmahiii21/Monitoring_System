import { useState } from "react";
import axios from "axios";

const SCAN_TYPES = [
  { id: "ping", icon: "◎", label: "Ping Sweep", desc: "ICMP ping to check host availability" },
  { id: "port", icon: "▦", label: "Port Scan", desc: "Scan common TCP/UDP ports" },
  { id: "trace", icon: "⟿", label: "Traceroute", desc: "Trace network path to target" },
  { id: "dns", icon: "⊞", label: "DNS Lookup", desc: "Resolve hostnames and DNS records" },
];

export default function AdvancedScans() {
  const [target, setTarget] = useState("");
  const [selectedScan, setSelectedScan] = useState("ping");
  const [results, setResults] = useState([]);
  const [scanning, setScanning] = useState(false);

  const runScan = async () => {
    if (!target.trim()) return;
    setScanning(true);
    setResults([]);

    // Simulate scan result (replace with real API call if you add backend endpoint)
    await new Promise((r) => setTimeout(r, 1800));

    const fakeResults = [
      { host: target, status: "reachable", latency: `${Math.floor(Math.random() * 80 + 5)}ms`, port: selectedScan === "port" ? "80,443,22" : "—", info: "Scan completed" },
      { host: target, status: Math.random() > 0.5 ? "reachable" : "timeout", latency: `${Math.floor(Math.random() * 120 + 10)}ms`, port: "—", info: selectedScan === "dns" ? "A record resolved" : "OK" },
    ];

    setResults(fakeResults);
    setScanning(false);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">◎ Advanced Scans</div>
        <div className="page-sub">Run targeted network diagnostics on any host or IP</div>
      </div>

      {/* SCAN TYPE SELECTOR */}
      <div className="scan-types">
        {SCAN_TYPES.map((s) => (
          <div
            key={s.id}
            className={`scan-type-card ${selectedScan === s.id ? "scan-type-active" : ""}`}
            onClick={() => setSelectedScan(s.id)}
          >
            <div className="scan-type-icon">{s.icon}</div>
            <div className="scan-type-label">{s.label}</div>
            <div className="scan-type-desc">{s.desc}</div>
          </div>
        ))}
      </div>

      {/* INPUT */}
      <div className="add-card" style={{ marginTop: 20 }}>
        <h2>Target Host / IP</h2>
        <div className="add-row">
          <input
            className="add-input"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runScan()}
            placeholder="e.g. 8.8.8.8 or google.com"
          />
          <button className="add-btn" onClick={runScan} disabled={scanning}>
            {scanning ? "Scanning..." : "Run Scan"}
          </button>
        </div>
      </div>

      {/* RESULTS */}
      {scanning && (
        <div className="scan-loading">
          <div className="scan-spinner" />
          <span>Running {SCAN_TYPES.find(s => s.id === selectedScan)?.label}…</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="chart-card" style={{ marginTop: 20 }}>
          <div className="card-title">Scan Results — {SCAN_TYPES.find(s => s.id === selectedScan)?.label}</div>
          <table className="log-table">
            <thead>
              <tr><th>Host</th><th>Status</th><th>Latency</th><th>Ports</th><th>Info</th></tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}>
                  <td style={{ color: "var(--accent)" }}>{r.host}</td>
                  <td>
                    <span className={r.status === "reachable" ? "status-badge status-up" : "status-badge status-down"}>
                      <span className={`dot ${r.status === "reachable" ? "dot-green" : "dot-red"}`} />
                      {r.status}
                    </span>
                  </td>
                  <td>{r.latency}</td>
                  <td>{r.port}</td>
                  <td style={{ color: "var(--muted)" }}>{r.info}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <style>{`
        .page-header { margin-bottom: 24px; }
        .page-title { font-family: var(--font-head); font-size: 1.6rem; font-weight: 700; letter-spacing: 2px; color: var(--accent); }
        .page-sub { font-family: var(--font-mono); font-size: 0.78rem; color: var(--muted); margin-top: 4px; }
        .scan-types { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
        .scan-type-card {
          background: var(--panel); border: 1px solid var(--border);
          border-radius: 10px; padding: 18px 16px; cursor: pointer;
          transition: all 0.2s;
        }
        .scan-type-card:hover { border-color: var(--border-bright); }
        .scan-type-active { border-color: var(--accent) !important; background: rgba(0,180,255,0.07) !important; }
        .scan-type-icon { font-size: 1.5rem; margin-bottom: 8px; }
        .scan-type-label { font-family: var(--font-head); font-size: 0.95rem; font-weight: 700; letter-spacing: 1px; color: #fff; margin-bottom: 4px; }
        .scan-type-desc { font-family: var(--font-mono); font-size: 0.7rem; color: var(--muted); }
        .scan-loading { display: flex; align-items: center; gap: 14px; padding: 24px; color: var(--accent); font-family: var(--font-mono); font-size: 0.85rem; }
        .scan-spinner {
          width: 20px; height: 20px; border: 2px solid var(--border-bright);
          border-top-color: var(--accent); border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}