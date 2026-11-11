import { useEffect, useState } from "react";
import { getMeetings, getExecutives, createMeeting, runMeeting, recordDecision } from "../api";

const roles = {
  CEO: ["Chief Executive Officer", "Realm strategy, mortals and growth"],
  CFO: ["Chief Financial Officer", "Tribute, coffers and unit economics"],
  CTO: ["Chief Technology Officer", "Temple architecture and craft"],
  CSO: ["Chief Scientific Officer", "Celestial omens and sacred validity"],
};

export default function Dashboard({ onExit }) {
  const [dashboardView, setDashboardView] = useState("chamber");
  const [meetings, setMeetings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [title, setTitle] = useState("");
  const [agenda, setAgenda] = useState("");
  const [context, setContext] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null);

  const openProfile = (role) => setProfile(roles[role]);
  const closeProfile = () => setProfile(null);

  const refresh = async (id = selected?.id) => {
    const [items] = await Promise.all([getMeetings(), getExecutives()]);
    setMeetings(items);
    if (id) setSelected(items.find((m) => m.id === id) || null);
  };

  useEffect(() => {
    refresh().catch((e) => setError(e.message));
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const m = await createMeeting({ title, agenda, founder_context: context });
      setTitle("");
      setAgenda("");
      setContext("");
      await refresh(m.id);
      setDashboardView("chamber");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      const m = await runMeeting(selected.id);
      setSelected(m);
      await refresh(m.id);
    } catch (e) {
      setError(e.message);
      await refresh(selected.id).catch(() => {});
    } finally {
      setBusy(false);
    }
  };

  const decide = async (action) => {
    const comments = window.prompt("Founder notes (optional):") || "";
    setBusy(true);
    try {
      const m = await recordDecision(selected.id, { action, comments, actor: "Founder" });
      setSelected(m);
      await refresh(m.id);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const contribution = (role, phase) => selected?.contributions?.find((c) => c.role === role && c.phase === phase);
  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">P</div>
          <div className="brand-text">THE PANTHEON</div>
        </div>
        <nav className="sidebar-nav">
          <button
            className={`sidebar-link ${dashboardView === "chamber" ? "active" : ""}`}
            onClick={() => setDashboardView("chamber")}
          >
            <span className="link-icon">🏛️</span>
            <span className="link-label">Council Chamber</span>
          </button>
          <button
            className={`sidebar-link ${dashboardView === "executives" ? "active" : ""}`}
            onClick={() => setDashboardView("executives")}
          >
            <span className="link-icon">🎭</span>
            <span className="link-label">Executives</span>
          </button>
          <button
            className={`sidebar-link ${dashboardView === "conclaves" ? "active" : ""}`}
            onClick={() => setDashboardView("conclaves")}
          >
            <span className="link-icon">📜</span>
            <span className="link-label">Conclaves</span>
          </button>
        </nav>
        <div className="sidebar-footer">
          <div className="status-pill">LOCAL INSTANCE</div>
          <div className="version-text">v0.1</div>
          <button className="sidebar-exit" onClick={onExit}>Return to Portal</button>
        </div>
      </aside>

      <main className="dashboard-main">
        {error && <div className="landing-error">{error}</div>}

        {dashboardView === "chamber" && (
          <>
            <section className="hero">
              <div>
                <div className="eyebrow">THE PANTHEON</div>
                <h1>Divine Council</h1>
                <p>Independent executive oracles. Structured challenge. Founder-controlled decrees.</p>
              </div>
              <div className="hero-chip">● MORTAL AUTHORITY ENABLED</div>
            </section>

            <section className="executive-grid">
              {Object.entries(roles).map(([role, d]) => (
                <article className="exec-card" key={role} onClick={() => openProfile(role)}>
                  <div className={`exec-avatar ${role.toLowerCase()}`}>{role[0]}</div>
                  <div>
                    <div className="exec-role">{role}</div>
                    <div className="exec-title">{d[0]}</div>
                    <div className="exec-desc">{d[1]}</div>
                  </div>
                  <div className="exec-state">READY</div>
                  <span className="view-hint">view profile</span>
                </article>
              ))}
            </section>
            <div className="columns">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <div className="eyebrow">NEW CONCLAVE</div>
                    <h2>Convene the Pantheon</h2>
                  </div>
                  <span className="step">01 / AGENDA</span>
                </div>
                <form onSubmit={create}>
                  <label>
                    Council title
                    <input
                      required
                      minLength="3"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Epilepsy POC — product scope"
                    />
                  </label>
                  <label>
                    Agenda / oracle question
                    <textarea
                      required
                      minLength="10"
                      rows="5"
                      value={agenda}
                      onChange={(e) => setAgenda(e.target.value)}
                      placeholder="What does the Pantheon need to evaluate or decree?"
                    />
                  </label>
                  <label>
                    Founder context <small>OPTIONAL</small>
                    <textarea
                      rows="3"
                      value={context}
                      onChange={(e) => setContext(e.target.value)}
                      placeholder="Constraints, known omens, previous decrees, tribute..."
                    />
                  </label>
                  <button className="primary" disabled={busy}>
                    Convene council <span>→</span>
                  </button>
                </form>
              </section>

              <section className="panel">
                <div className="panel-head">
                  <div>
                    <div className="eyebrow">ARCHIVE OF CONCLAVES</div>
                    <h2>Council history</h2>
                  </div>
                  <span className="count">{meetings.length} RECORDS</span>
                </div>
                <div className="meeting-list">
                  {!meetings.length && (
                    <div className="empty">No conclaves yet. Convene the first council.</div>
                  )}
                  {meetings.map((m) => (
                    <button
                      className={`meeting-row ${selected?.id === m.id ? "active" : ""}`}
                      key={m.id}
                      onClick={() => setSelected(m)}
                    >
                      <span className="meeting-icon">▤</span>
                      <span className="meeting-info">
                        <strong>{m.title}</strong>
                        <small>{new Date(m.created_at).toLocaleString()}</small>
                      </span>
                      <span className={`status ${m.status}`}>
                        {m.resolution?.decision_status || m.status}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
            {selected && (
              <section className="panel detail">
                <div className="panel-head detail-head">
                  <div>
                    <div className="eyebrow">COUNCIL RECORD #{selected.id}</div>
                    <h2>{selected.title}</h2>
                    <p>{selected.agenda}</p>
                  </div>
                  <div>
                    {selected.status !== "completed" && (
                      <button
                        className="primary"
                        onClick={run}
                        disabled={busy || selected.status === "running"}
                      >
                        {busy
                          ? "Working..."
                          : selected.status === "failed"
                            ? "Retry consecration"
                            : "Convene the Pantheon →"}
                      </button>
                    )}
                  </div>
                </div>
                {selected.status === "completed" && (
                  <>
                    <div className="section-label">01 / INDEPENDENT ORACLE ASSESSMENTS</div>
                    <div className="assessment-grid">
                      {Object.keys(roles).map((role) => (
                        <article className="assessment" key={role}>
                          <div className="assessment-top">
                            <strong>{role}</strong>
                            <span>
                              {contribution(role, "assessment")?.model_provider || "—"} /
                              {contribution(role, "assessment")?.model_name || "—"}
                            </span>
                          </div>
                          <pre>{contribution(role, "assessment")?.assessment || "No oracle spoke."}</pre>
                        </article>
                      ))}
                    </div>
                    <div className="section-label">02 / CHALLENGE ROUND</div>
                    <div className="assessment-grid">
                      {Object.keys(roles).map((role) => (
                        <article className="assessment challenge" key={role}>
                          <div className="assessment-top">
                            <strong>{role} — CHALLENGE</strong>
                          </div>
                          <pre>{contribution(role, "challenge")?.critique || "No challenge returned."}</pre>
                        </article>
                      ))}
                    </div>
                    <div className="section-label">03 / PANTHEON SYNTHESIS</div>
                    <article className="resolution">
                      <pre>{selected.resolution?.recommendation}</pre>
                    </article>
                    <div className="founder-decision">
                      <div>
                        <div className="eyebrow">FOUNDER DECREE</div>
                        <strong>{status.replaceAll("_", " ").toUpperCase()}</strong>
                        <p>{selected.resolution?.founder_notes || "No founder decree recorded."}</p>
                      </div>
                      {selected.resolution?.decision_status === "pending" && (
                        <div className="decision-buttons">
                          <button className="approve" onClick={() => decide("approve")}>
                            Issue Decree
                          </button>
                          <button onClick={() => decide("revise")}>Request Revision</button>
                          <button onClick={() => decide("defer")}>Defer</button>
                          <button className="reject" onClick={() => decide("reject")}>
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </section>
            )}
          </>
        )}
        {dashboardView === "executives" && (
          <section className="executives-page">
            <div className="page-head">
              <h2>Executive Oracles</h2>
              <p>The four independent oracles of the Pantheon.</p>
            </div>
            <div className="executive-grid-full">
              {Object.entries(roles).map(([role, d]) => (
                <article className="exec-profile-card" key={role} onClick={() => openProfile(role)}>
                  <div className={`exec-avatar ${role.toLowerCase()}`}>{role[0]}</div>
                  <div className="profile-info">
                    <div className="profile-role">{role}</div>
                    <div className="profile-title">{d[0]}</div>
                    <div className="profile-mandate">{d[1]}</div>
                  </div>
                  <span className="view-hint">view profile</span>
                </article>
              ))}
            </div>
          </section>
        )}

        {dashboardView === "conclaves" && (
          <section className="conclaves-page">
            <div className="page-head">
              <h2>Archive of Conclaves</h2>
              <p>All recorded council sessions and founder decrees.</p>
            </div>
            <div className="meeting-list">
              {!meetings.length && (
                <div className="empty">No conclaves yet. Convene the first council.</div>
              )}
              {meetings.map((m) => (
                <button
                  className={`meeting-row ${selected?.id === m.id ? "active" : ""}`}
                  key={m.id}
                  onClick={() => {
                    setSelected(m);
                    setDashboardView("chamber");
                  }}
                >
                  <span className="meeting-icon">▤</span>
                  <span className="meeting-info">
                    <strong>{m.title}</strong>
                    <small>{new Date(m.created_at).toLocaleString()}</small>
                  </span>
                  <span className={`status ${m.status}`}>
                    {m.resolution?.decision_status || m.status}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      {profile && (
        <div className="modal-overlay" onClick={closeProfile}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <div className={`modal-avatar ${profile[0].toLowerCase()}`}>{profile[0][0]}</div>
              <div className="modal-info">
                <h3>{profile[0]}</h3>
                <p>{profile[1]}</p>
              </div>
              <button className="modal-close" onClick={closeProfile}>✕</button>
            </div>
            <div className="modal-body">
              <div className="modal-section">
                <h4>Mandate</h4>
                <div className="modal-mandate">{profile[2]}</div>
              </div>
              <div className="modal-section">
                <h4>System Instruction</h4>
                <div className="modal-system">
                  You are the {profile[0]} of an early-stage neurotechnology company.{" "}
                  {profile[2].toLowerCase()}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
  const status = selected?.resolution?.decision_status || selected?.status || "draft";