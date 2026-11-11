import { useState } from "react";
import { SignInButton, SignUpButton, useAuth } from "@clerk/react";
import { ArrowRight, LoaderCircle, LockKeyhole } from "lucide-react";
import Aurora from "./components/Aurora";
import BlurText from "./components/BlurText";
import Landing from "./components/Landing";
import Dashboard from "./components/Dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import "./styles.css";

export default function App() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <main className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-background px-6 py-10">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-35" aria-hidden="true">
          <Aurora
            colorStops={["#7e6120", "#d4af37", "#f3df86"]}
            amplitude={0.45}
            blend={0.65}
            speed={0.25}
            brightness={0.5}
            layers={1}
            mouseInteraction={false}
          />
        </div>
        <Card className="w-full max-w-md border-border/70 bg-card/90 shadow-2xl shadow-black/40 backdrop-blur-xl">
          <CardHeader className="items-center gap-4 py-10 text-center">
            <Badge variant="outline" className="gap-2 border-primary/30 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-primary">
              <LoaderCircle className="size-3 animate-spin" />
              AUTHENTICATING
            </Badge>
            <CardTitle className="font-heading text-2xl tracking-wide">Opening the council</CardTitle>
            <CardDescription aria-live="polite">Verifying your session with the Pantheon.</CardDescription>
          </CardHeader>
        </Card>
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-background px-6 py-10">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-35" aria-hidden="true">
          <Aurora
            colorStops={["#7e6120", "#d4af37", "#f3df86"]}
            amplitude={0.55}
            blend={0.7}
            speed={0.3}
            brightness={0.55}
            layers={1}
            mouseInteraction={false}
          />
        </div>
        <Card className="w-full max-w-md border-border/70 bg-card/90 shadow-2xl shadow-black/50 backdrop-blur-xl">
          <CardHeader className="items-center gap-5 px-7 pt-10 text-center sm:px-10">
            <div className="grid size-12 place-items-center rounded-xl border border-primary/30 bg-primary/10 font-heading text-xl text-primary shadow-lg shadow-primary/5">
              P
            </div>
            <Badge variant="outline" className="gap-2 border-primary/30 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-primary">
              <LockKeyhole className="size-3" />
              PRIVATE COUNCIL ACCESS
            </Badge>
            <div
              role="heading"
              aria-level={1}
              className="font-heading text-3xl tracking-[0.12em] text-primary sm:text-4xl"
            >
              <BlurText
                text="THE PANTHEON"
                animateBy="words"
                direction="top"
                trigger="load"
                delay={90}
                stepDuration={0.45}
                className="justify-center gap-x-3"
              />
            </div>
            <CardDescription className="max-w-sm text-sm leading-6">
              Sign in to enter the council and access your conclaves.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 px-7 pb-10 pt-2 sm:px-10">
            <SignInButton mode="modal">
              <Button className="h-11 w-full gap-2 font-semibold">
                Sign in <ArrowRight className="size-4" />
              </Button>
            </SignInButton>
            <SignUpButton mode="modal">
              <Button variant="outline" className="h-11 w-full border-border/80">
                Create an account
              </Button>
            </SignUpButton>
          </CardContent>
        </Card>
      </main>
    );
  }

  return <AuthenticatedApp />;
}

function AuthenticatedApp() {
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
