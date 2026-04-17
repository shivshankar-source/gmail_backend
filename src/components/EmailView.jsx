import API from "../services/api";

const COLORS = ["#1a73e8","#ea4335","#34a853","#fbbc04","#ff6d00","#46bdc6","#9334e6","#e52592"];
function avatarColor(email = "") { return COLORS[email.charCodeAt(0) % COLORS.length]; }
function avatarLetter(email = "") { return email[0]?.toUpperCase() || "?"; }

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString("en-US", {
    weekday: "short", year: "numeric", month: "short",
    day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

export default function EmailView({ email, onBack, onDeleted, showToast }) {
  if (!email) {
    return (
      <div className="email-view-wrap">
        <div className="view-placeholder">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="#5f6368">
            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
          </svg>
          <p>Select a message to read</p>
        </div>
      </div>
    );
  }

  const handleDelete = async () => {
    try {
      await API.delete(`/api/mail/${email._id}`);
      onDeleted?.();
    } catch {
      showToast?.("Failed to delete");
    }
  };

  const color = avatarColor(email.sender);
  const letter = avatarLetter(email.sender);

  return (
    <div className="email-view-wrap">
      {/* Header row */}
      <div className="view-header">
        <button className="icon-btn" onClick={onBack} title="Back to list">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
          </svg>
        </button>

        <h1 className="view-subject">{email.subject}</h1>

        <button className="icon-btn" onClick={handleDelete} title="Move to Trash">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
          </svg>
        </button>
      </div>

      {/* Sender meta */}
      <div className="view-meta">
        <div className="view-avatar" style={{ background: color }}>{letter}</div>
        <div className="view-meta-info">
          <div className="view-from">{email.sender}</div>
          <div className="view-to">to {email.receiver}</div>
        </div>
        <div className="view-time">{formatDate(email.createdAt)}</div>
      </div>

      {/* Body */}
      <div className="view-body">{email.body}</div>
    </div>
  );
}
