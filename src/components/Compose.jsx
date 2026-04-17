import { useState } from "react";
import API from "../services/api";

export default function Compose({ setShowCompose, onSent, showToast }) {
  const [form, setForm] = useState({ receiver: "", subject: "", body: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.receiver) e.receiver = true;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.receiver)) e.receiver = true;
    if (!form.subject) e.subject = true;
    if (!form.body) e.body = true;
    return e;
  };

  const handleSend = async () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      showToast?.("Please fill in all required fields");
      return;
    }
    setSending(true);
    try {
      await API.post("/api/mail/send", form);
      onSent?.();
      setShowCompose(false);
    } catch (err) {
      const msg = err.response?.data?.msg || err.response?.data?.message || "Failed to send";
      showToast?.(msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="compose-overlay">
      {/* Header */}
      <div className="compose-header">
        <span>New Message</span>
        <button className="compose-header-btn" onClick={() => setShowCompose(false)} title="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      {/* To */}
      <div className="compose-field" style={{ borderColor: errors.receiver ? "#ea4335" : undefined }}>
        <label>To</label>
        <input
          placeholder="recipient@email.com"
          value={form.receiver}
          onChange={(e) => { setForm({ ...form, receiver: e.target.value }); setErrors((p) => ({ ...p, receiver: false })); }}
          autoFocus
        />
      </div>

      {/* Subject */}
      <div className="compose-field" style={{ borderColor: errors.subject ? "#ea4335" : undefined }}>
        <label>Subject</label>
        <input
          placeholder="Add a subject"
          value={form.subject}
          onChange={(e) => { setForm({ ...form, subject: e.target.value }); setErrors((p) => ({ ...p, subject: false })); }}
        />
      </div>

      {/* Body */}
      <div className="compose-body">
        <textarea
          placeholder="Write your message here..."
          value={form.body}
          onChange={(e) => { setForm({ ...form, body: e.target.value }); setErrors((p) => ({ ...p, body: false })); }}
          style={{ borderBottom: errors.body ? "1px solid #ea4335" : undefined }}
        />
      </div>

      {/* Footer */}
      <div className="compose-footer">
        <button className="send-btn" onClick={handleSend} disabled={sending}>
          {sending ? "Sending..." : "Send"}
        </button>

        <button
          className="icon-btn"
          onClick={() => setShowCompose(false)}
          title="Discard"
          style={{ marginLeft: "auto" }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
          </svg>
        </button>
      </div>
    </div>
  );
}
