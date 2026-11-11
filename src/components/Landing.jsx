export default function Landing({ onEnter }) {
  return (
    <div className="landing">
      <div className="landing-bg"></div>
      <div className="landing-content">
        <div className="landing-badge">DIVINE COUNCIL • DECISION SUPPORT PROTOTYPE</div>
        <h1 className="landing-title">THE<span className="gold"> PANTHEON</span></h1>
        <p className="landing-sub">
          A local-first, hybrid-LLM divine council. Four executive oracles — CEO, CFO,
          CTO, and CSO — deliberate independently on your agenda, challenge one another,
          and the Pantheon Chair synthesizes a recommendation. The Founder alone records
          the final decree.
        </p>
        <div className="landing-features">
          <div className="feature">
            <span className="feature-icon">🎯</span>
            <span className="feature-text">Independent executive assessments</span>
          </div>
          <div className="feature">
            <span className="feature-icon">⚔️</span>
            <span className="feature-text">Structured challenge round</span>
          </div>
          <div className="feature">
            <span className="feature-icon">👑</span>
            <span className="feature-text">Pantheon Chair synthesis</span>
          </div>
          <div className="feature">
            <span className="feature-icon">📜</span>
            <span className="feature-text">Founder-controlled decrees</span>
          </div>
        </div>
        <button className="landing-cta" onClick={onEnter}>
          Enter the Council<span className="cta-arrow"> →</span>
        </button>
      </div>
    </div>
  );
}