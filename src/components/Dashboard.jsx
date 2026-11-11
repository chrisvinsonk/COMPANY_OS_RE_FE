import { useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Crown,
  Landmark,
  LoaderCircle,
  ScrollText,
  Shield,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { createMeeting, getMeetings, recordDecision, runMeeting } from "../api";
import Sidebar from "./Sidebar";
import SpotlightCard from "./SpotlightCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Textarea } from "@/components/ui/textarea";

const roles = {
  CEO: [
    "Chief Executive Officer",
    "Realm strategy, mortals and growth",
    "Set strategic priorities and growth goals, align the executive team, and ensure the company advances its mission responsibly.",
  ],
  CFO: [
    "Chief Financial Officer",
    "Tribute, coffers and unit economics",
    "Guide financial planning, cash flow, budgets, and unit economics; assess financial risks and allocate capital responsibly.",
  ],
  CTO: [
    "Chief Technology Officer",
    "Temple architecture and craft",
    "Guide technical architecture, engineering execution, security, and scalability while aligning product decisions with technical constraints.",
  ],
  CSO: [
    "Chief Scientific Officer",
    "Celestial omens and sacred validity",
    "Lead scientific rigor, evidence quality, research priorities, and ethical standards; distinguish validated findings from hypotheses.",
  ],
};

const roleIcons = { CEO: Crown, CFO: Landmark, CTO: Shield, CSO: Sparkles };
const viewTitles = {
  chamber: ["Divine Council", "Independent executive oracles. Structured challenge. Founder-controlled decrees."],
  executives: ["Executive Oracles", "Four independent perspectives, aligned to the Pantheon's mission."],
  conclaves: ["Archive of Conclaves", "Recorded council sessions and founder decrees."],
};

const statusClass = (status) => {
  if (["completed", "approved"].includes(status)) return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  if (["failed", "rejected"].includes(status)) return "border-destructive/40 bg-destructive/10 text-destructive";
  if (["running", "pending", "revision_requested"].includes(status)) return "border-primary/30 bg-primary/10 text-primary";
  return "border-border bg-muted/50 text-muted-foreground";
};

const formatStatus = (status) => (status || "draft").replaceAll("_", " ");

function StatusBadge({ status }) {
  return (
    <Badge variant="outline" className={`shrink-0 capitalize ${statusClass(status)}`}>
      {formatStatus(status)}
    </Badge>
  );
}

export default function Dashboard({ onExit }) {
  const { getToken } = useAuth();
  const [dashboardView, setDashboardView] = useState("chamber");
  const [meetings, setMeetings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [title, setTitle] = useState("");
  const [agenda, setAgenda] = useState("");
  const [context, setContext] = useState("");
  const [decisionComments, setDecisionComments] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(null);

  const getAccessToken = async () => {
    const token = await getToken();
    if (!token) throw new Error("Your session has expired. Sign in again.");
    return token;
  };

  const refresh = async (id = selected?.id) => {
    const token = await getAccessToken();
    const items = await getMeetings(token);
    setMeetings(items);
    if (id) setSelected(items.find((meeting) => meeting.id === id) || null);
  };

  useEffect(() => {
    refresh()
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  const create = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const token = await getAccessToken();
      const meeting = await createMeeting(
        { title, agenda, founder_context: context },
        token,
      );
      setTitle("");
      setAgenda("");
      setContext("");
      await refresh(meeting.id);
      setDashboardView("chamber");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const run = async () => {
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      const token = await getAccessToken();
      const meeting = await runMeeting(selected.id, token);
      setSelected(meeting);
      await refresh(meeting.id);
    } catch (requestError) {
      setError(requestError.message);
      try {
        await refresh(selected.id);
      } catch (refreshError) {
        setError(`${requestError.message} Refresh failed: ${refreshError.message}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const decide = async (action) => {
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      const token = await getAccessToken();
      const meeting = await recordDecision(
        selected.id,
        { action, comments: decisionComments, actor: "Founder" },
        token,
      );
      setSelected(meeting);
      setDecisionComments("");
      await refresh(meeting.id);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const contribution = (role, phase) =>
    selected?.contributions?.find((item) => item.role === role && item.phase === phase);
  const status =
    selected?.resolution?.decision_status || selected?.status || "draft";
  const pageTitle = viewTitles[dashboardView] || viewTitles.chamber;
  const openProfile = (role) => setProfile(roles[role]);

  const meetingRows = meetings.map((meeting) => (
    <button
      type="button"
      key={meeting.id}
      onClick={() => {
        setSelected(meeting);
        setDashboardView("chamber");
      }}
      className={`group flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:border-primary/35 hover:bg-accent/40 ${
        selected?.id === meeting.id ? "border-primary/40 bg-primary/5" : "border-transparent"
      }`}
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-md border border-border bg-background text-muted-foreground transition-colors group-hover:text-primary">
        <ScrollText className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-foreground">{meeting.title}</span>
        <span className="mt-1 block text-xs text-muted-foreground">
          {new Date(meeting.created_at).toLocaleString()}
        </span>
      </span>
      <StatusBadge status={meeting.resolution?.decision_status || meeting.status} />
    </button>
  ));

  return (
    <SidebarProvider defaultOpen>
      <Sidebar
        activeView={dashboardView}
        onNavigate={setDashboardView}
        onExit={onExit}
      />
      <SidebarInset className="min-w-0 bg-background">
        <header className="sticky top-0 z-10 flex min-h-16 items-center gap-4 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <SidebarTrigger aria-label="Toggle navigation" className="text-muted-foreground" />
          <Separator orientation="vertical" className="!h-7" />
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[9px] tracking-[0.2em] text-primary/80">THE PANTHEON</p>
            <h1 className="truncate text-sm font-semibold text-foreground sm:text-base">{pageTitle[0]}</h1>
          </div>
          <Badge variant="outline" className="hidden gap-2 border-primary/25 font-mono text-[9px] tracking-[0.1em] text-primary sm:flex">
            <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
            FOUNDER AUTHORITY
          </Badge>
        </header>

        <main className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
          {error && (
            <Alert variant="destructive">
              <AlertTitle>Council request failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {dashboardView === "chamber" && (
            <>
              <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="space-y-2">
                  <Badge variant="outline" className="border-primary/25 font-mono text-[9px] tracking-[0.16em] text-primary">
                    COUNCIL CHAMBER
                  </Badge>
                  <h2 className="font-heading text-2xl tracking-wide sm:text-3xl">{pageTitle[0]}</h2>
                  <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{pageTitle[1]}</p>
                </div>
                <Badge variant="secondary" className="w-fit gap-2 py-1.5 text-xs">
                  <span className="size-1.5 rounded-full bg-primary" />
                  Mortal authority enabled
                </Badge>
              </section>

              <section aria-label="Executive council" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Object.entries(roles).map(([role, details]) => {
                  const Icon = roleIcons[role];
                  return (
                    <SpotlightCard
                      key={role}
                      spotlightColor="#d4af37"
                      intensity={0.16}
                      className="rounded-xl p-0 transition-transform hover:-translate-y-0.5"
                      style={{
                        padding: 0,
                        background: "var(--card)",
                        border: "1px solid color-mix(in oklab, var(--border) 80%, transparent)",
                        borderRadius: "var(--radius)",
                      }}
                    >
                      <Card className="h-full border-0 bg-transparent shadow-none">
                        <CardContent className="p-4">
                          <button
                            type="button"
                            onClick={() => openProfile(role)}
                            className="flex min-h-40 w-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <span className="flex w-full items-center justify-between">
                              <span className="grid size-10 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                                <Icon className="size-5" />
                              </span>
                              <Badge variant="outline" className="border-emerald-500/25 bg-emerald-500/5 font-mono text-[9px] tracking-[0.12em] text-emerald-300">
                                READY
                              </Badge>
                            </span>
                            <span className="mt-4 font-heading text-lg tracking-wide">{role}</span>
                            <span className="mt-1 text-xs text-muted-foreground">{details[0]}</span>
                            <span className="mt-4 flex items-center gap-1 font-mono text-[9px] tracking-[0.12em] text-primary/70">
                              VIEW MANDATE <ArrowUpRight className="size-3" />
                            </span>
                          </button>
                        </CardContent>
                      </Card>
                    </SpotlightCard>
                  );
                })}
              </section>

              <section className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
                <Card className="border-border/70 bg-card/85 shadow-lg shadow-black/10">
                  <CardHeader className="gap-3 border-b border-border/60 px-5 pb-5 sm:px-6">
                    <div className="flex items-center justify-between gap-3">
                      <Badge variant="outline" className="border-primary/25 font-mono text-[9px] tracking-[0.14em] text-primary">
                        NEW CONCLAVE
                      </Badge>
                      <span className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground">01 / AGENDA</span>
                    </div>
                    <div>
                      <CardTitle className="font-heading text-xl tracking-wide">Convene the Pantheon</CardTitle>
                      <CardDescription className="mt-2">
                        Define the decision and give each oracle the context it needs.
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="p-5 sm:p-6">
                    <form onSubmit={create} className="grid gap-5">
                      <div className="grid gap-2">
                        <Label htmlFor="meeting-title">Council title</Label>
                        <Input
                          id="meeting-title"
                          required
                          minLength={3}
                          value={title}
                          onChange={(event) => setTitle(event.target.value)}
                          placeholder="e.g. Product scope and launch readiness"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="meeting-agenda">Agenda / oracle question</Label>
                        <Textarea
                          id="meeting-agenda"
                          required
                          minLength={10}
                          rows={5}
                          value={agenda}
                          onChange={(event) => setAgenda(event.target.value)}
                          placeholder="What does the Pantheon need to evaluate or decree?"
                        />
                      </div>
                      <div className="grid gap-2">
                        <div className="flex items-center gap-2">
                          <Label htmlFor="meeting-context">Founder context</Label>
                          <span className="font-mono text-[9px] tracking-[0.1em] text-muted-foreground">OPTIONAL</span>
                        </div>
                        <Textarea
                          id="meeting-context"
                          rows={3}
                          value={context}
                          onChange={(event) => setContext(event.target.value)}
                          placeholder="Constraints, known omens, previous decrees, tribute..."
                        />
                      </div>
                      <Button type="submit" disabled={busy} className="h-11 gap-2">
                        {busy ? <LoaderCircle className="size-4 animate-spin" /> : <ChevronRight className="size-4" />}
                        Convene council
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                <Card className="border-border/70 bg-card/85 shadow-lg shadow-black/10">
                  <CardHeader className="gap-3 border-b border-border/60 px-5 pb-5 sm:px-6">
                    <div className="flex items-center justify-between gap-3">
                      <Badge variant="outline" className="border-border font-mono text-[9px] tracking-[0.14em] text-muted-foreground">
                        ARCHIVE OF CONCLAVES
                      </Badge>
                      <span className="font-mono text-[9px] tracking-[0.12em] text-muted-foreground">
                        {meetings.length} RECORDS
                      </span>
                    </div>
                    <div>
                      <CardTitle className="font-heading text-xl tracking-wide">Council history</CardTitle>
                      <CardDescription className="mt-2">Review a session or return to an open decree.</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="p-3 sm:p-4">
                    {loading ? (
                      <div className="grid gap-3 p-2" aria-label="Loading council history">
                        {[0, 1, 2].map((item) => (
                          <div key={item} className="h-[68px] animate-pulse rounded-lg bg-muted/70" />
                        ))}
                      </div>
                    ) : meetings.length ? (
                      <ScrollArea className="h-[360px] pr-3">
                        <div className="grid gap-1">{meetingRows}</div>
                      </ScrollArea>
                    ) : (
                      <div className="grid min-h-48 place-items-center rounded-lg border border-dashed border-border/80 p-6 text-center">
                        <div className="space-y-3">
                          <span className="mx-auto grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
                            <ScrollText className="size-4" />
                          </span>
                          <p className="text-sm font-medium">No conclaves yet</p>
                          <p className="text-xs text-muted-foreground">Convene the first council to begin your archive.</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </section>

              {selected && (
                <Card className="overflow-hidden border-border/70 bg-card/85">
                  <CardHeader className="gap-4 border-b border-border/60 bg-muted/10 p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 space-y-3">
                        <Badge variant="outline" className="max-w-full truncate border-primary/25 font-mono text-[9px] tracking-[0.12em] text-primary">
                          COUNCIL RECORD #{selected.id}
                        </Badge>
                        <div>
                          <CardTitle className="font-heading text-xl tracking-wide">{selected.title}</CardTitle>
                          <CardDescription className="mt-2 max-w-3xl whitespace-pre-wrap leading-6">
                            {selected.agenda}
                          </CardDescription>
                        </div>
                        <StatusBadge status={status} />
                      </div>
                      {selected.status !== "completed" && (
                        <Button
                          onClick={run}
                          disabled={busy || selected.status === "running"}
                          className="shrink-0 gap-2"
                        >
                          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                          {selected.status === "failed" ? "Retry consecration" : "Convene the Pantheon"}
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-7 p-5 sm:p-6">
                    {selected.status === "completed" ? (
                      <>
                        <section className="space-y-3">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="font-mono text-[9px] tracking-[0.12em]">01</Badge>
                            <h3 className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground">
                              INDEPENDENT ORACLE ASSESSMENTS
                            </h3>
                          </div>
                          <div className="grid gap-3 md:grid-cols-2">
                            {Object.keys(roles).map((role) => {
                              const item = contribution(role, "assessment");
                              return (
                                <Card key={role} className="border-border/70 bg-background/60 shadow-none">
                                  <CardHeader className="flex-row items-center justify-between gap-3 space-y-0 p-4">
                                    <CardTitle className="font-heading text-base">{role}</CardTitle>
                                    <span className="max-w-[65%] truncate font-mono text-[9px] text-muted-foreground">
                                      {item?.model_provider || "—"} / {item?.model_name || "—"}
                                    </span>
                                  </CardHeader>
                                  <CardContent className="px-4 pb-4">
                                    <ScrollArea className="max-h-64">
                                      <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-6 text-muted-foreground">
                                        {item?.assessment || "No oracle spoke."}
                                      </pre>
                                    </ScrollArea>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        </section>

                        <section className="space-y-3">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="font-mono text-[9px] tracking-[0.12em]">02</Badge>
                            <h3 className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground">
                              CHALLENGE ROUND
                            </h3>
                          </div>
                          <div className="grid gap-3 md:grid-cols-2">
                            {Object.keys(roles).map((role) => (
                              <Card key={role} className="border-border/70 bg-background/60 shadow-none">
                                <CardHeader className="p-4">
                                  <CardTitle className="font-heading text-base">{role} · Challenge</CardTitle>
                                </CardHeader>
                                <CardContent className="px-4 pb-4">
                                  <ScrollArea className="max-h-64">
                                    <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-6 text-muted-foreground">
                                      {contribution(role, "challenge")?.critique || "No challenge returned."}
                                    </pre>
                                  </ScrollArea>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </section>

                        <section className="space-y-3">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline" className="font-mono text-[9px] tracking-[0.12em]">03</Badge>
                            <h3 className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground">
                              PANTHEON SYNTHESIS
                            </h3>
                          </div>
                          <Card className="border-primary/20 bg-primary/[0.035] shadow-none">
                            <CardContent className="p-5">
                              <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-7 text-foreground">
                                {selected.resolution?.recommendation || "No synthesis was returned."}
                              </pre>
                            </CardContent>
                          </Card>
                        </section>

                        <section className="space-y-4 rounded-xl border border-border/70 bg-muted/15 p-4 sm:p-5">
                          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                            <div className="space-y-2">
                              <p className="font-mono text-[10px] tracking-[0.16em] text-primary">FOUNDER DECREE</p>
                              <StatusBadge status={status} />
                              <p className="max-w-2xl whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                                {selected.resolution?.founder_notes || "No founder decree recorded."}
                              </p>
                            </div>
                          </div>
                          {selected.resolution?.decision_status === "pending" && (
                            <div className="grid gap-4 border-t border-border/60 pt-4">
                              <div className="grid gap-2">
                                <Label htmlFor="founder-comments">Founder notes <span className="font-normal text-muted-foreground">(optional)</span></Label>
                                <Textarea
                                  id="founder-comments"
                                  rows={3}
                                  value={decisionComments}
                                  onChange={(event) => setDecisionComments(event.target.value)}
                                  placeholder="Add context to your decree..."
                                />
                              </div>
                              <div className="flex flex-wrap gap-2">
                                <Button disabled={busy} onClick={() => decide("approve")} className="gap-2">
                                  <Check className="size-4" /> Issue Decree
                                </Button>
                                <Button disabled={busy} variant="outline" onClick={() => decide("revise")}>
                                  Request Revision
                                </Button>
                                <Button disabled={busy} variant="outline" onClick={() => decide("defer")}>
                                  Defer
                                </Button>
                                <Button disabled={busy} variant="destructive" onClick={() => decide("reject")}>
                                  Reject
                                </Button>
                              </div>
                            </div>
                          )}
                        </section>
                      </>
                    ) : (
                      <div className="flex items-start gap-3 rounded-lg border border-border/70 bg-background/50 p-4">
                        <LoaderCircle className={`mt-0.5 size-4 shrink-0 text-primary ${selected.status === "running" ? "animate-spin" : ""}`} />
                        <div className="space-y-1">
                          <p className="text-sm font-medium">
                            {selected.status === "running" ? "The council is deliberating" : "Ready for deliberation"}
                          </p>
                          <p className="text-sm leading-6 text-muted-foreground">
                            {selected.status === "running"
                              ? "The executive oracles are working through their assessments and challenge round."
                              : "Start the session to collect independent assessments and a Pantheon synthesis."}
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {dashboardView === "executives" && (
            <section className="space-y-6">
              <div className="space-y-2">
                <Badge variant="outline" className="border-primary/25 font-mono text-[9px] tracking-[0.16em] text-primary">
                  THE COUNCIL
                </Badge>
                <h2 className="font-heading text-2xl tracking-wide sm:text-3xl">{pageTitle[0]}</h2>
                <p className="text-sm text-muted-foreground">{pageTitle[1]}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.entries(roles).map(([role, details]) => {
                  const Icon = roleIcons[role];
                  return (
                    <Card key={role} className="border-border/70 bg-card/80 transition-colors hover:border-primary/30">
                      <CardHeader className="flex-row items-start gap-4 space-y-0 p-5">
                        <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                          <Icon className="size-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-3">
                            <CardTitle className="font-heading text-lg tracking-wide">{role}</CardTitle>
                            <StatusBadge status="ready" />
                          </div>
                          <CardDescription className="mt-1">{details[0]}</CardDescription>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4 px-5 pb-5">
                        <Separator />
                        <p className="text-sm leading-6 text-muted-foreground">{details[1]}</p>
                        <Button variant="outline" size="sm" onClick={() => openProfile(role)} className="gap-2">
                          View mandate <ArrowUpRight className="size-3.5" />
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </section>
          )}

          {dashboardView === "conclaves" && (
            <section className="space-y-6">
              <div className="space-y-2">
                <Badge variant="outline" className="border-primary/25 font-mono text-[9px] tracking-[0.16em] text-primary">
                  SESSION ARCHIVE
                </Badge>
                <h2 className="font-heading text-2xl tracking-wide sm:text-3xl">{pageTitle[0]}</h2>
                <p className="text-sm text-muted-foreground">{pageTitle[1]}</p>
              </div>
              <Card className="border-border/70 bg-card/80">
                <CardHeader className="border-b border-border/60">
                  <CardTitle className="font-heading text-xl">Council history</CardTitle>
                  <CardDescription>{meetings.length} recorded sessions</CardDescription>
                </CardHeader>
                <CardContent className="p-3 sm:p-4">
                  {loading ? (
                    <div className="grid gap-3 p-2" aria-label="Loading council history">
                      {[0, 1, 2].map((item) => (
                        <div key={item} className="h-[68px] animate-pulse rounded-lg bg-muted/70" />
                      ))}
                    </div>
                  ) : meetings.length ? (
                    <ScrollArea className="max-h-[65vh] pr-3">
                      <div className="grid gap-1">{meetingRows}</div>
                    </ScrollArea>
                  ) : (
                    <div className="grid min-h-48 place-items-center rounded-lg border border-dashed border-border/80 p-6 text-center">
                      <div className="space-y-3">
                        <span className="mx-auto grid size-10 place-items-center rounded-full bg-muted text-muted-foreground">
                          <ScrollText className="size-4" />
                        </span>
                        <p className="text-sm font-medium">No conclaves yet</p>
                        <p className="text-xs text-muted-foreground">Convene a council to create the first archive record.</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}
        </main>
      </SidebarInset>

      <Dialog open={Boolean(profile)} onOpenChange={(open) => !open && setProfile(null)}>
        {profile && (
          <DialogContent className="max-h-[85vh] max-w-2xl overflow-hidden border-border/80 bg-card p-0">
            <DialogHeader className="border-b border-border/70 bg-muted/10 p-6 pr-12">
              <div className="flex items-center gap-4">
                <div className="grid size-12 shrink-0 place-items-center rounded-xl border border-primary/25 bg-primary/10 font-heading text-lg text-primary">
                  {profile[0][0]}
                </div>
                <div className="min-w-0">
                  <Badge variant="outline" className="mb-2 border-primary/25 font-mono text-[9px] tracking-[0.14em] text-primary">
                    EXECUTIVE ORACLE
                  </Badge>
                  <DialogTitle className="font-heading text-xl tracking-wide">{profile[0]}</DialogTitle>
                  <DialogDescription className="mt-1">{profile[1]}</DialogDescription>
                </div>
              </div>
            </DialogHeader>
            <ScrollArea className="max-h-[calc(85vh-120px)]">
              <div className="grid gap-5 p-6">
                <Card className="border-border/70 bg-background/60 shadow-none">
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="font-mono text-[10px] tracking-[0.14em] text-primary">MANDATE</CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <p className="text-sm leading-7 text-foreground">{profile[2]}</p>
                  </CardContent>
                </Card>
                <Card className="border-border/70 bg-background/60 shadow-none">
                  <CardHeader className="p-4 pb-2">
                    <CardTitle className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground">
                      SYSTEM INSTRUCTION
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <p className="text-sm leading-7 text-muted-foreground">
                      You are the {profile[0]} of an early-stage neurotechnology company.{" "}
                      {profile[2].toLowerCase()}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </ScrollArea>
          </DialogContent>
        )}
      </Dialog>
    </SidebarProvider>
  );
}
