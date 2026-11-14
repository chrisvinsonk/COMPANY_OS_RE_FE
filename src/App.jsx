import { useAuth } from "@clerk/react";
import Landing from "./components/Landing";
import Dashboard from "./components/Dashboard";
import "./styles.css";

export default function App() {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) return <Dashboard />;

  return (
    <div className="app-shell">
      <Landing />
    </div>
  );
}
