import { useState } from "react";
import Landing from "./components/Landing";
import Dashboard from "./components/Dashboard";
import "./styles.css";

export default function App() {
  const [view, setView] = useState("landing");

  return (
    <div className="app-shell">
      {view === "landing" ? (
        <Landing onEnter={() => setView("dashboard")} />
      ) : (
        <Dashboard onExit={() => setView("landing")} />
      )}
    </div>
  );
}
