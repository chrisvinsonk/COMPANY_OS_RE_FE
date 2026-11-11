import { useState } from "react";

export default function Sidebar({ activeView, onNavigate }) {
  const links = [
    { key: "chamber", label: "Council Chamber", icon: "🏛️" },
    { key: "executives", label: "Executives", icon: "🎭" },
    { key: "conclaves", label: "Conclaves", icon: "📜" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">P</div>
        <div className="brand-text">THE PANTHEON</div>
      </div>
      <nav className="sidebar-nav">
        {links.map((link) => (
          <button
            key={link.key}
            className={`sidebar-link ${activeView === link.key ? "active" : ""}`}
            onClick={() => onNavigate(link.key)}
          >
            <span className="link-icon">{link.icon}</span>
            <span className="link-label">{link.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="status-pill">LOCAL INSTANCE</div>
        <div className="version-text">v0.1</div>
      </div>
    </aside>
  );
}