import { useEffect, useState, useCallback } from "react";
import API from "../services/api";

const COLORS = ["#1a73e8","#ea4335","#34a853","#fbbc04","#ff6d00","#46bdc6","#9334e6","#e52592"];
function avatarColor(email = "") { return COLORS[email.charCodeAt(0) % COLORS.length]; }
function avatarLetter(email = "") { return email[0]?.toUpperCase() || "?"; }

function timeAgo(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
  if (diff < 86400000) {
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const ENDPOINT = { inbox: "inbox", sent: "sent", trash: "trash", starred: "inbox" };

export default function EmailList({ folder, searchQuery, setSelectedEmail, refreshKey, showToast }) {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starred, setStarred] = useState(() => {
    try { return JSON.parse(localStorage.getItem("starred") || "{}"); } catch { return {}; }
  });
  const [readIds, setReadIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("readIds") || "[]"); } catch { return []; }
  });

  const fetchEmails = useCallback(async () => {
    setLoading(true);
    try {
      const ep = ENDPOINT[folder] || folder;
      const res = await API.get(`/api/mail/${ep}`);
      const data = res.data.data || res.data || [];
      setEmails(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast?.("Failed to load emails");
      setEmails([]);
    } finally {
      setLoading(false);
    }
  }, [folder]);

  useEffect(() => { fetchEmails(); }, [fetchEmails, refreshKey]);

  const toggleStar = (e, id) => {
    e.stopPropagation();
    setStarred((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      localStorage.setItem("starred", JSON.stringify(next));
      return next;
    });
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    try {
      await API.delete(`/api/mail/${id}`);
      setEmails((prev) => prev.filter((m) => m._id !== id));
      showToast?.("Moved to Trash");
    } catch {
      showToast?.("Failed to delete");
    }
  };

  const handleOpen = (email) => {
    setSelectedEmail(email);
    setReadIds((prev) => {
      if (prev.includes(email._id)) return prev;
      const next = [...prev, email._id];
      localStorage.setItem("readIds", JSON.stringify(next));
      return next;
    });
  };

  // Filter
  let displayed = folder === "starred"
    ? emails.filter((e) => starred[e._id])
    : emails;

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    displayed = displayed.filter(
      (e) =>
        e.subject?.toLowerCase().includes(q) ||
        e.sender?.toLowerCase().includes(q) ||
        e.body?.toLowerCase().includes(q)
    );
  }

  const folderLabel = folder.charAt(0).toUpperCase() + folder.slice(1);
  const unread = (id) => !readIds.includes(id);

  return (
    <div className="email-list-wrap">
      {/* Folder header */}
      <div className="folder-bar">
        <h2>{folderLabel}</h2>
        {searchQuery && (
          <span style={{ fontSize: 13, color: "var(--text-2)" }}>
            — searching "{searchQuery}"
          </span>
        )}
        <button className="icon-btn refresh-btn" onClick={fetchEmails} title="Refresh">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
          </svg>
        </button>
      </div>

      {/* List */}
      <div className="email-list">
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /></div>
        ) : displayed.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-icon" width="72" height="72" viewBox="0 0 24 24" fill="#5f6368">
              <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
            </svg>
            <h3>No messages here</h3>
            <p>{folder === "starred" ? "Star messages to find them here" : `Your ${folder} is empty`}</p>
          </div>
        ) : (
          displayed.map((email) => {
            const color = avatarColor(email.sender);
            const letter = avatarLetter(email.sender);
            const isUnread = unread(email._id);
            const isStarred = starred[email._id];

            return (
              <div
                key={email._id}
                className={`email-row ${isUnread ? "unread" : ""}`}
                onClick={() => handleOpen(email)}
              >
                {/* Avatar */}
                <div className="email-avatar" style={{ background: color }}>{letter}</div>

                {/* Content */}
                <div className="email-meta">
                  <div className="email-top">
                    <span className="email-sender">{email.sender}</span>
                    {isUnread && <div className="unread-dot" />}
                  </div>
                  <div className="email-subject">{email.subject}</div>
                  <div className="email-preview">{email.body?.slice(0, 90)}</div>
                </div>

                {/* Right */}
                <div className="email-right">
                  {/* Hover quick actions */}
                  <div className="hover-actions">
                    <button
                      className="tiny-btn"
                      title="Delete"
                      onClick={(e) => handleDelete(e, email._id)}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                      </svg>
                    </button>
                  </div>

                  {/* Star */}
                  <button className="star-btn" onClick={(e) => toggleStar(e, email._id)} title="Star">
                    <svg
                      width="18" height="18" viewBox="0 0 24 24"
                      fill={isStarred ? "#f4b400" : "none"}
                      stroke={isStarred ? "#f4b400" : "#999"}
                      strokeWidth="1.5"
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                    </svg>
                  </button>

                  <span className="email-time">{timeAgo(email.createdAt)}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
