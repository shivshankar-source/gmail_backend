import { useState, useCallback } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import EmailList from "../components/EmailList";
import EmailView from "../components/EmailView";
import Compose from "../components/Compose";
import Toast from "../components/Toast";

export default function Dashboard() {
  const [folder, setFolder] = useState("inbox");
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [showCompose, setShowCompose] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleFolderChange = (f) => {
    setFolder(f);
    setSelectedEmail(null);
  };

  const handleMailSent = () => {
    setRefreshKey((k) => k + 1);
    showToast("Message sent ✓");
  };

  const handleDeleted = () => {
    setSelectedEmail(null);
    setRefreshKey((k) => k + 1);
    showToast("Moved to Trash");
  };

  return (
    <div className="app-shell">
      <Navbar
        onMenuClick={() => setSidebarCollapsed((v) => !v)}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />

      <div className="body-row">
        <Sidebar
          folder={folder}
          setFolder={handleFolderChange}
          setShowCompose={setShowCompose}
          collapsed={sidebarCollapsed}
        />

        <main className="main-panel">
          {selectedEmail ? (
            <EmailView
              email={selectedEmail}
              onBack={() => setSelectedEmail(null)}
              onDeleted={handleDeleted}
              showToast={showToast}
            />
          ) : (
            <EmailList
              folder={folder}
              searchQuery={searchQuery}
              setSelectedEmail={setSelectedEmail}
              refreshKey={refreshKey}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {showCompose && (
        <Compose
          setShowCompose={setShowCompose}
          onSent={handleMailSent}
          showToast={showToast}
        />
      )}

      {toast && <Toast message={toast} />}
    </div>
  );
}
