import { useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import axios from "axios";

const REPORT_TYPES = [
  { id: "summary", icon: "▦", label: "Summary Report", desc: "Overview of all monitored IPs, uptime %, and current status" },
  { id: "incident", icon: "⚠", label: "Incident Report", desc: "Detailed log of all DOWN events, durations and alerts" },
  { id: "latency", icon: "◎", label: "Latency Report", desc: "Average, min, max latency per host over selected period" },
  { id: "full", icon: "⊞", label: "Full Report", desc: "Complete data dump — all targets, logs, alerts and graphs" },
];

const PERIODS = ["Last 24 Hours", "Last 7 Days", "Last 30 Days", "Custom Range"];

const DEMO_DATA = {
  targets: [
    { ip: "8.8.8.8", label: "Google Public DNS", status: "up", uptime: "99.8%", avgLatency: "34ms", checks: 288 },
    { ip: "133.4.5.14", label: "Internal Test Server", status: "down", uptime: "78.2%", avgLatency: "112ms", checks: 288 },
    { ip: "172.16.5.108", label: "Mail Server", status: "up", uptime: "94.5%", avgLatency: "67ms", checks: 288 },
  ],
  incidents: [
    { time: "2026-04-05 12:15:32", target: "133.4.5.14", event: "DOWN", duration: "20m 45s", reason: "Ping Failed" },
    { time: "2026-05-05 12:15:54", target: "172.16.5.108", event: "DOWN", duration: "20m 25s", reason: "Ping Failed" },
    { time: "2026-05-04 08:10:11", target: "133.4.5.14", event: "DOWN", duration: "5m 10s", reason: "Timeout" },
  ],
};

function buildPDF(reportType, period) {
  const doc = new jsPDF();
  const now = new Date().toLocaleString();

  // Header
  doc.setFillColor(8, 13, 20);
  doc.rect(0, 0, 210, 40, "F");
  doc.setTextColor(0, 180, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("IP Monitoring Dashboard", 14, 20);
  doc.setFontSize(10);
  doc.setTextColor(150, 170, 190);
  doc.text(`${REPORT_TYPES.find(r => r.id === reportType)?.label} — ${period}`, 14, 30);
  doc.text(`Generated: ${now}`, 14, 37);

  // Summary stats
  doc.setTextColor(200, 216, 232);
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("Target Status Overview", 14, 55);

  autoTable(doc, {
    startY: 60,
    head: [["IP / Host", "Label", "Status", "Uptime", "Avg Latency", "Checks"]],
    body: DEMO_DATA.targets.map(t => [t.ip, t.label, t.status.toUpperCase(), t.uptime, t.avgLatency, t.checks]),
    styles: { fontSize: 9, cellPadding: 4, textColor: [200, 216, 232], fillColor: [13, 21, 32] },
    headStyles: { fillColor: [0, 80, 140], textColor: [255, 255, 255], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [18, 28, 42] },
    tableLineColor: [30, 50, 70],
    tableLineWidth: 0.2,
  });

  if (reportType === "incident" || reportType === "full") {
    const y = doc.lastAutoTable.finalY + 14;
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(200, 216, 232);
    doc.text("Incident Log", 14, y);

    autoTable(doc, {
      startY: y + 5,
      head: [["Time", "Target", "Event", "Duration", "Reason"]],
      body: DEMO_DATA.incidents.map(i => [i.time, i.target, i.event, i.duration, i.reason]),
      styles: { fontSize: 9, cellPadding: 4, textColor: [200, 216, 232], fillColor: [13, 21, 32] },
      headStyles: { fillColor: [120, 30, 50], textColor: [255, 255, 255], fontStyle: "bold" },
      alternateRowStyles: { fillColor: [18, 28, 42] },
      tableLineColor: [30, 50, 70],
      tableLineWidth: 0.2,
    });
  }

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(80, 100, 120);
    doc.text(`NetWatch IP Monitor — Page ${i} of ${pageCount}`, 14, 290);
    doc.text("Confidential", 160, 290);
  }

  return doc;
}

export default function Reports() {
  const [reportType, setReportType] = useState("summary");
  const [period, setPeriod] = useState("Last 24 Hours");
  const [email, setEmail] = useState("");
  const [sendStatus, setSendStatus] = useState(null); // null | "sending" | "sent" | "error"
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const downloadPDF = () => {
    const doc = buildPDF(reportType, period);
    doc.save(`NetWatch_${reportType}_${period.replace(/ /g, "_")}.pdf`);
  };

  const sendEmail = async () => {
    if (!email.trim()) return;
    setSendStatus("sending");

    try {
      const doc = buildPDF(reportType, period);
      const pdfBase64 = doc.output("datauristring").split(",")[1];

      await axios.post("http://localhost:5000/api/report/email", {
        to: email,
        reportType,
        period,
        pdfBase64,
        filename: `NetWatch_${reportType}_${period.replace(/ /g, "_")}.pdf`,
      });

      setSendStatus("sent");
      setTimeout(() => { setSendStatus(null); setShowEmailModal(false); setEmail(""); }, 3000);
    } catch {
      setSendStatus("error");
      setTimeout(() => setSendStatus(null), 3000);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">▦ Reports</div>
        <div className="page-sub">Generate, download or email PDF reports for your monitored infrastructure</div>
      </div>

      {/* REPORT TYPE */}
      <div className="r-section-label">Report Type</div>
      <div className="scan-types" style={{ marginBottom: 22 }}>
        {REPORT_TYPES.map((r) => (
          <div
            key={r.id}
            className={`scan-type-card ${reportType === r.id ? "scan-type-active" : ""}`}
            onClick={() => setReportType(r.id)}
          >
            <div className="scan-type-icon">{r.icon}</div>
            <div className="scan-type-label">{r.label}</div>
            <div className="scan-type-desc">{r.desc}</div>
          </div>
        ))}
      </div>

      {/* PERIOD */}
      <div className="r-section-label">Time Period</div>
      <div className="period-row" style={{ marginBottom: 24 }}>
        {PERIODS.map((p) => (
          <button
            key={p}
            className={`filter-tab ${period === p ? "filter-active" : ""}`}
            onClick={() => setPeriod(p)}
          >{p}</button>
        ))}
      </div>

      {/* PREVIEW CARD */}
      <div className="report-preview">
        <div className="rp-header">
          <div>
            <div className="rp-title">
              {REPORT_TYPES.find(r => r.id === reportType)?.icon}{" "}
              {REPORT_TYPES.find(r => r.id === reportType)?.label}
            </div>
            <div className="rp-meta">Period: {period} &nbsp;·&nbsp; Format: PDF &nbsp;·&nbsp; Generated on demand</div>
          </div>
          <div className="rp-badge">Ready</div>
        </div>

        {/* PREVIEW DATA TABLE */}
        <table className="log-table" style={{ marginBottom: 0 }}>
          <thead>
            <tr><th>IP / Host</th><th>Label</th><th>Status</th><th>Uptime</th><th>Avg Latency</th></tr>
          </thead>
          <tbody>
            {DEMO_DATA.targets.map((t, i) => (
              <tr key={i}>
                <td style={{ color: "var(--accent)" }}>{t.ip}</td>
                <td>{t.label}</td>
                <td>
                  <span className={`status-badge ${t.status === "up" ? "status-up" : "status-down"}`}>
                    <span className={`dot ${t.status === "up" ? "dot-green" : "dot-red"}`} />
                    {t.status === "up" ? "Active" : "Down"}
                  </span>
                </td>
                <td style={{ color: t.uptime.startsWith("9") ? "var(--accent2)" : "var(--yellow)" }}>{t.uptime}</td>
                <td>{t.avgLatency}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* ACTION BUTTONS */}
        <div className="rp-actions">
          <button className="rp-btn rp-download" onClick={() => setShowConfirm(true)}>
            ⬇ Download PDF
          </button>
          <button className="rp-btn rp-email" onClick={() => setShowEmailModal(true)}>
            ✉ Email Report
          </button>
        </div>
      </div>

      {/* ── DOWNLOAD CONFIRM MODAL ── */}
      {showConfirm && (
        <div className="modal-overlay" onClick={() => setShowConfirm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">⬇ Confirm Download</div>
            <div className="modal-body">
              You are about to download:<br /><br />
              <span style={{ color: "var(--accent)", fontFamily: "var(--font-mono)" }}>
                NetWatch_{reportType}_{period.replace(/ /g, "_")}.pdf
              </span>
              <br /><br />
              <span style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
                Includes: {REPORT_TYPES.find(r => r.id === reportType)?.desc}
              </span>
            </div>
            <div className="modal-actions">
              <button className="rp-btn rp-download" onClick={() => { downloadPDF(); setShowConfirm(false); }}>
                ✅ Yes, Download
              </button>
              <button className="del-btn" style={{ padding: "10px 22px" }} onClick={() => setShowConfirm(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── EMAIL MODAL ── */}
      {showEmailModal && (
        <div className="modal-overlay" onClick={() => setShowEmailModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">✉ Email Report</div>
            <div className="modal-body">
              The PDF report will be generated and sent directly to the email address below.
              <br /><br />
              <input
                className="add-input"
                style={{ width: "100%" }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="recipient@example.com"
                type="email"
              />
            </div>
            {sendStatus === "sent" && <div className="send-ok">✅ Report sent successfully!</div>}
            {sendStatus === "error" && <div className="send-err">❌ Failed to send. Check backend config.</div>}
            <div className="modal-actions">
              <button
                className="rp-btn rp-email"
                onClick={sendEmail}
                disabled={sendStatus === "sending"}
              >
                {sendStatus === "sending" ? "Sending…" : "✉ Send Now"}
              </button>
              <button className="del-btn" style={{ padding: "10px 22px" }} onClick={() => setShowEmailModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .page-header { margin-bottom: 24px; }
        .page-title { font-family: var(--font-head); font-size: 1.6rem; font-weight: 700; letter-spacing: 2px; color: var(--accent); }
        .page-sub { font-family: var(--font-mono); font-size: 0.78rem; color: var(--muted); margin-top: 4px; }
        .r-section-label { font-family: var(--font-head); font-size: 0.78rem; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); margin-bottom: 10px; }
        .scan-types { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; }
        .scan-type-card {
          background: var(--panel); border: 1px solid var(--border);
          border-radius: 10px; padding: 18px 16px; cursor: pointer; transition: all 0.2s;
        }
        .scan-type-card:hover { border-color: var(--border-bright); }
        .scan-type-active { border-color: var(--accent) !important; background: rgba(0,180,255,0.07) !important; }
        .scan-type-icon { font-size: 1.5rem; margin-bottom: 8px; }
        .scan-type-label { font-family: var(--font-head); font-size: 0.95rem; font-weight: 700; letter-spacing: 1px; color: #fff; margin-bottom: 4px; }
        .scan-type-desc { font-family: var(--font-mono); font-size: 0.7rem; color: var(--muted); }
        .period-row { display: flex; gap: 8px; flex-wrap: wrap; }
        .filter-tab {
          background: var(--panel); border: 1px solid var(--border);
          color: var(--muted); padding: 7px 18px; border-radius: 6px;
          font-family: var(--font-head); font-size: 0.78rem; letter-spacing: 1px;
          text-transform: uppercase; cursor: pointer; transition: all 0.2s;
        }
        .filter-tab:hover { color: var(--accent); border-color: var(--border-bright); }
        .filter-active { color: var(--accent) !important; border-color: var(--accent) !important; background: rgba(0,180,255,0.08) !important; }
        .report-preview {
          background: var(--panel); border: 1px solid var(--border-bright);
          border-radius: 12px; padding: 22px 24px;
        }
        .rp-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
        .rp-title { font-family: var(--font-head); font-size: 1.2rem; font-weight: 700; letter-spacing: 1px; color: #fff; }
        .rp-meta { font-family: var(--font-mono); font-size: 0.72rem; color: var(--muted); margin-top: 4px; }
        .rp-badge { background: rgba(0,255,170,0.1); border: 1px solid rgba(0,255,170,0.3); color: var(--accent2); padding: 4px 14px; border-radius: 20px; font-family: var(--font-head); font-size: 0.78rem; letter-spacing: 1px; }
        .rp-actions { display: flex; gap: 14px; margin-top: 22px; }
        .rp-btn { padding: 11px 26px; border-radius: 8px; font-family: var(--font-head); font-size: 0.9rem; font-weight: 700; letter-spacing: 1px; cursor: pointer; transition: all 0.2s; border: none; }
        .rp-download { background: linear-gradient(135deg, #005fa3, #0080cc); color: #fff; }
        .rp-download:hover { background: linear-gradient(135deg, #007acc, #00aaff); transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,180,255,0.3); }
        .rp-email { background: linear-gradient(135deg, #1a4a1a, #1f6b1f); color: var(--accent2); border: 1px solid rgba(0,255,170,0.3) !important; }
        .rp-email:hover { background: linear-gradient(135deg, #1f6b1f, #28a028); transform: translateY(-1px); box-shadow: 0 4px 16px rgba(0,255,170,0.2); }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 100; }
        .modal { background: #0d1520; border: 1px solid var(--border-bright); border-radius: 14px; padding: 30px 32px; min-width: 380px; max-width: 480px; }
        .modal-title { font-family: var(--font-head); font-size: 1.2rem; font-weight: 700; letter-spacing: 2px; color: var(--accent); margin-bottom: 16px; }
        .modal-body { font-family: var(--font-body); font-size: 0.88rem; color: var(--text); line-height: 1.6; margin-bottom: 20px; }
        .modal-actions { display: flex; gap: 12px; }
        .send-ok { color: var(--accent2); font-family: var(--font-mono); font-size: 0.82rem; margin-bottom: 12px; }
        .send-err { color: var(--red); font-family: var(--font-mono); font-size: 0.82rem; margin-bottom: 12px; }
      `}</style>
    </div>
  );
}