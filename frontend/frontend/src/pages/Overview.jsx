import { useEffect, useState } from "react";
import axios from "axios";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";

const generateLatencyData = () =>
  Array.from({ length: 48 }, (_, i) => ({
    time: `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 === 0 ? "00" : "30"}`,
    "8.8.8.8": Math.floor(Math.random() * 120 + 20),
    "133.4.5.14": Math.floor(Math.random() * 150 + 30),
    "172.16.5.108": Math.floor(Math.random() * 200 + 40),
  }));

const FLAG = { US: "🇺🇸", UK: "🇬🇧", JP: "🇯🇵" };
const ipMeta = {
  "8.8.8.8": { label: "Google Public DNS", flag: FLAG.US },
  "133.4.5.14": { label: "Internal Test Server", flag: FLAG.UK },
  "172.16.5.108": { label: "Mail Server", flag: FLAG.JP },
};

const getStatusBadge = (status) => {
  if (status === "up") return <span className="status-badge status-up"><span className="dot dot-green" /> Active</span>;
  if (status === "warning") return <span className="status-badge status-warn"><span className="dot dot-yellow" /> Warning</span>;
  return <span className="status-badge status-down"><span className="dot dot-red" /> Down</span>;
};

const DEMO_IPS = [
  { ip: "8.8.8.8", status: "up", flag: FLAG.US, label: "Google Public DNS" },
  { ip: "133.4.5.14", status: "down", flag: FLAG.UK, label: "Internal Test Server" },
  { ip: "172.16.5.108", status: "up", flag: FLAG.JP, label: "Mail Server" },
  { ip: "8.8.8.8", status: "up", flag: FLAG.US, label: "Google Public DNS" },
  { ip: "133.4.5.14", status: "up", flag: FLAG.UK, label: "Internal Test Server" },
  { ip: "133.4.5.14", status: "down", flag: FLAG.UK, label: "Internal Test Server" },
  { ip: "172.16.5.108", status: "warning", flag: FLAG.JP, label: "Mail Server" },
  { ip: "172.16.5.108", status: "up", flag: FLAG.JP, label: "Mail Server" },
  { ip: "172.16.5.108", status: "up", flag: FLAG.US, label: "Mail Server" },
];

const DEMO_LOGS = [
  { time: "12:15:45", target: "8.8.8.8", change: "UP → DOWN", detail: "Ping Failed", dur: "20m 10s" },
  { time: "12:15:32", target: "133.4.5.14", change: "UP → DOWN", detail: "Ping Failed", dur: "20m 45s" },
  { time: "12:15:50", target: "133.4.5.14", change: "UP → DOWN", detail: "Ping Failed", dur: "20m 49s" },
  { time: "12:15:33", target: "172.16.5.108", change: "UP → DOWN", detail: "Ping Failed", dur: "20m 32s" },
  { time: "12:15:54", target: "172.16.5.108", change: "UP → DOWN", detail: "Ping Failed", dur: "20m 25s" },
];

export default function Overview() {
  const [ips, setIps] = useState([]);
  const [newIp, setNewIp] = useState("");
  const [latencyData] = useState(generateLatencyData());
  const [logs] = useState(DEMO_LOGS);

  const fetchIps = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/ip");
      setIps(res.data);
    } catch {}
  };

  const deleteIp = async (id) => {
    if (!window.confirm("Delete this IP?")) return;
    await axios.delete(`http://localhost:5000/api/ip/${id}`);
    fetchIps();
  };

  const addIp = async () => {
    if (!newIp.trim()) return;
    await axios.post("http://localhost:5000/api/ip/add", { ip: newIp });
    setNewIp("");
    fetchIps();
  };

  useEffect(() => {
    fetchIps();
    const interval = setInterval(fetchIps, 5000);
    return () => clearInterval(interval);
  }, []);

  const displayIps = ips.length > 0 ? ips : null;
  const online = ips.filter((i) => i.status === "up").length;
  const offline = ips.filter((i) => i.status !== "up").length;
  const health = ips.length ? Math.round((online / ips.length) * 100) : 98;

  return (
    <>
      {/* STAT CARDS */}
      <div className="stat-row">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Targets</div>
            <div className="stat-value" style={{ color: "var(--text)" }}>{ips.length || 128}</div>
          </div>
          <div className="stat-icon">↑</div>
        </div>
        <div className="stat-card stat-online">
          <div>
            <div className="stat-label">Online Targets</div>
            <div className="stat-value">{online || 112}</div>
          </div>
          <div className="stat-icon">✅</div>
        </div>
        <div className="stat-card stat-offline">
          <div>
            <div className="stat-label">Offline Targets</div>
            <div className="stat-value">{offline || 0}</div>
          </div>
          <div className="stat-icon">❌</div>
        </div>
        <div className="stat-card stat-health">
          <div style={{ width: "100%" }}>
            <div className="stat-label">System Health</div>
            <div className="stat-value">{health}%</div>
            <div className="health-bar-wrap">
              <div className="health-bar" style={{ width: `${health}%` }} />
            </div>
            <div className="health-ok">✦ All Systems Operational</div>
          </div>
        </div>
      </div>

      {/* ADD IP */}
      <div className="add-card">
        <h2>Add IP / Hostname</h2>
        <div className="add-row">
          <input
            className="add-input" value={newIp}
            onChange={(e) => setNewIp(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addIp()}
            placeholder="Enter IP (8.8.8.8) or hostname (google.com)"
          />
          <button className="add-btn" onClick={addIp}>Add</button>
        </div>
      </div>

      {/* IP GRID */}
      <div className="ip-grid">
        {(displayIps || DEMO_IPS).map((item, i) => {
          const meta = displayIps ? (ipMeta[item.ip] || { label: "Unknown Host", flag: "🌐" }) : { label: item.label, flag: item.flag };
          return (
            <div className="ip-card" key={displayIps ? item._id : i}>
              <div className="ip-card-top">
                <span className="ip-addr">{item.ip}</span>
                <span className="ip-flag">{meta.flag}</span>
              </div>
              <div className="ip-meta">{meta.flag} {meta.label}</div>
              <div className="ip-bottom">
                <div className="last-check">
                  Last Check:<br />
                  {item.lastChecked ? new Date(item.lastChecked).toLocaleTimeString() : "12:00:17 pm"}
                </div>
                <div className="btn-row">
                  {getStatusBadge(item.status)}
                  {displayIps && <button className="del-btn" onClick={() => deleteIp(item._id)}>Delete</button>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* BOTTOM ROW */}
      <div className="bottom-row">
        <div className="chart-card">
          <div className="card-title">Latency over Time Chart</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={latencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fill: "#4a6070", fontSize: 9, fontFamily: "Share Tech Mono" }} interval={7} />
              <YAxis tick={{ fill: "#4a6070", fontSize: 9, fontFamily: "Share Tech Mono" }} />
              <Tooltip
                content={({ active, payload, label }) =>
                  active && payload?.length ? (
                    <div className="chart-tooltip">
                      <div style={{ color: "var(--muted)", marginBottom: 4 }}>{label}</div>
                      {payload.map((p) => <div key={p.name} style={{ color: p.color }}>{p.name}: {p.value}ms</div>)}
                    </div>
                  ) : null
                }
              />
              <Line type="monotone" dataKey="8.8.8.8" stroke="#00b4ff" dot={false} strokeWidth={1.5} />
              <Line type="monotone" dataKey="133.4.5.14" stroke="#ff3b5c" dot={false} strokeWidth={1.5} />
              <Line type="monotone" dataKey="172.16.5.108" stroke="#00ffaa" dot={false} strokeWidth={1.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="card-title">Detailed Status Log</div>
          <table className="log-table">
            <thead>
              <tr>
                <th>Time</th><th>Target</th><th>Status Change</th><th>Details</th><th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={i}>
                  <td>{log.time}</td>
                  <td style={{ color: "var(--accent)" }}>{log.target}</td>
                  <td className="change-down">{log.change}</td>
                  <td style={{ color: "var(--muted)" }}>{log.detail}</td>
                  <td>{log.dur}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}