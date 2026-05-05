// routes/report.js
// Add this file to your backend

const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");

// ─────────────────────────────────────────────
// CONFIGURE YOUR EMAIL HERE
// For Gmail: enable "App Passwords" in Google Account → Security
// Then replace the values below
// ─────────────────────────────────────────────
const MAIL_CONFIG = {
  service: "gmail",         // or "outlook", "yahoo", etc.
  user: "rajm93415@gmail.com",       // ← CHANGE THIS
  pass: "dzfohdbnzjjmnakx",     // ← CHANGE THIS (Gmail App Password, NOT your login password)
  fromName: "NetWatch IP Monitor",
};

const transporter = nodemailer.createTransport({
  service: MAIL_CONFIG.service,
  auth: {
    user: MAIL_CONFIG.user,
    pass: MAIL_CONFIG.pass,
  },
});

// POST /api/report/email
router.post("/email", async (req, res) => {
  const { to, reportType, period, pdfBase64, filename } = req.body;

  if (!to || !pdfBase64) {
    return res.status(400).json({ error: "Missing recipient or PDF data" });
  }

  try {
    await transporter.sendMail({
      from: `"${MAIL_CONFIG.fromName}" <${MAIL_CONFIG.user}>`,
      to,
      subject: `NetWatch Report — ${reportType} (${period})`,
      html: `
        <div style="background:#080d14;color:#c8d8e8;padding:32px;font-family:Arial,sans-serif;border-radius:10px;">
          <h2 style="color:#00b4ff;letter-spacing:2px;">🌐 NetWatch IP Monitor</h2>
          <p style="color:#c8d8e8;">Your <strong style="color:#00ffaa">${reportType}</strong> report for <strong>${period}</strong> is attached.</p>
          <p style="color:#4a6070;font-size:12px;">Generated automatically by NetWatch Dashboard.</p>
        </div>
      `,
      attachments: [
        {
          filename: filename || `NetWatch_Report.pdf`,
          content: Buffer.from(pdfBase64, "base64"),
          contentType: "application/pdf",
        },
      ],
    });

    res.json({ success: true, message: "Report sent successfully" });
  } catch (err) {
    console.error("Email error:", err.message);
    res.status(500).json({ error: "Failed to send email", details: err.message });
  }
});

module.exports = router;