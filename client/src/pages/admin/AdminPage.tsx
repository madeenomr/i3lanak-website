import { brand } from "@shared/brand.config";
import { ArrowUpRight, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import CallsPanel from "./CallsPanel";
import ProjectsPanel from "./ProjectsPanel";
import StatusPanel from "./StatusPanel";

type Tab = "calls" | "projects" | "status";

export default function AdminPage() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const state = trpc.owner.state.useQuery(undefined, { enabled: isAuthenticated, retry: false });

  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);
    document.title = `Owner — ${brand.name}`;
    return () => robots.remove();
  }, []);

  const busy = loading || (isAuthenticated && state.isLoading);

  return (
    <div className="min-h-screen bg-paper text-navy">
      <header className="cobalt-field grain">
        <div className="page-x relative z-10 flex items-center justify-between gap-3 py-2">
          <Link href="/" className="-ml-2 flex min-h-[56px] items-center gap-3 px-2" aria-label={`${brand.name} site`}>
            <img src={brand.logo.wordmarkOnDark} alt={brand.name} className="h-[20px] w-auto md:h-[24px]" />
          </Link>
          <div className="flex items-center gap-1 md:gap-2">
            <Link href="/" className="flex min-h-[56px] items-center gap-1.5 rounded-lg px-3 font-medium text-white hover:bg-white/10">
              Site <ArrowUpRight className="size-5" aria-hidden="true" />
            </Link>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => logout()}
                className="flex min-h-[56px] items-center gap-2 rounded-lg px-3 font-medium text-white hover:bg-white/10"
              >
                <LogOut className="size-5" aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="page-x py-8 md:py-12">
        {busy ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            <div className="h-[56px] w-72 animate-pulse rounded-xl bg-navy/10" />
            <div className="h-[320px] animate-pulse rounded-[20px] bg-navy/5" />
          </div>
        ) : !isAuthenticated ? (
          <Gate title="Owner sign-in">
            <button type="button" onClick={() => startLogin()} className="btn btn-cobalt w-full sm:w-auto">
              Sign in with Manus
            </button>
          </Gate>
        ) : state.data?.isAdmin ? (
          <Dashboard name={user?.name ?? ""} />
        ) : state.data?.canClaim ? (
          <ClaimPanel codeSent={state.data.codeSent} />
        ) : (
          <Gate title="This dashboard belongs to the site owner.">
            <p className="text-navy/80">Signed in as {user?.email || user?.name || "a Manus user"}.</p>
            <button type="button" onClick={() => logout()} className="btn btn-outline mt-6 w-full sm:w-auto">
              Sign out
            </button>
          </Gate>
        )}
      </main>
    </div>
  );
}

function Gate({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="paper-card on-paper mx-auto mt-6 max-w-[560px] p-6 md:mt-12 md:p-10">
      <h1 className="display text-[28px] md:text-[36px]">{title}</h1>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function ClaimPanel({ codeSent }: { codeSent: boolean }) {
  const utils = trpc.useUtils();
  const [sent, setSent] = useState(codeSent);
  const [code, setCode] = useState("");
  const send = trpc.owner.sendCode.useMutation({
    onSuccess: () => setSent(true),
    onError: e => toast.error(e.message),
  });
  const claim = trpc.owner.claim.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      await utils.owner.state.invalidate();
    },
    onError: e => toast.error(e.message),
  });

  return (
    <Gate title="Open the owner dashboard">
      <p className="text-navy/80">The code goes to the site owner's Manus notifications.</p>
      <button
        type="button"
        onClick={() => send.mutate()}
        disabled={send.isPending}
        className={`btn mt-6 w-full ${sent ? "btn-outline" : "btn-cobalt"}`}
      >
        {send.isPending ? "Sending…" : sent ? "Send a new code" : "Send owner code"}
      </button>
      {sent && (
        <form
          className="mt-6 flex flex-col gap-3"
          onSubmit={e => {
            e.preventDefault();
            if (code.length === 6) claim.mutate({ code });
          }}
        >
          <label htmlFor="owner-code" className="field-label mb-0">
            6-digit code
          </label>
          <input
            id="owner-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={e => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            className="field text-center font-display text-[28px] tracking-[0.4em]"
          />
          <button type="submit" disabled={code.length !== 6 || claim.isPending} className="btn btn-mustard w-full">
            {claim.isPending ? "Checking…" : "Open dashboard"}
          </button>
        </form>
      )}
    </Gate>
  );
}

function Dashboard({ name }: { name: string }) {
  const [tab, setTab] = useState<Tab>("calls");
  const calls = trpc.calls.adminList.useQuery(undefined, { refetchInterval: 30_000 });
  const projects = trpc.projects.adminList.useQuery();
  const waiting = calls.data?.filter(c => c.status === "requested").length ?? 0;
  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: "calls", label: "Calls", count: waiting },
    { id: "projects", label: "Projects", count: projects.data?.length },
    { id: "status", label: "Status" },
  ];
  return (
    <div>
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <h1 className="display text-[30px] md:text-[44px]">{name ? `Hi, ${name.split(" ")[0]}` : "Dashboard"}</h1>
        <div role="tablist" aria-label="Sections" className="flex gap-2 overflow-x-auto pb-1">
          {tabs.map(t => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-pressed={tab === t.id}
              onClick={() => setTab(t.id)}
              className="chip chip-paper shrink-0"
            >
              {t.label}
              {t.count ? (
                <span
                  className={`min-w-[28px] rounded-full px-2 text-center text-[16px] leading-[28px] ${
                    t.id === "calls" ? "bg-tomato text-white" : "bg-navy/10"
                  }`}
                >
                  {t.count}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-8">
        {tab === "calls" && <CallsPanel />}
        {tab === "projects" && <ProjectsPanel />}
        {tab === "status" && <StatusPanel />}
      </div>
    </div>
  );
}
