import { useEffect } from "react";
import { Toaster } from "./components/ui/sonner";
import { AppProvider } from "./context/AppContext";
import { RoleProvider, useRole } from "./context/RoleContext";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useRouter } from "./hooks/useRouter";
import { BoardPage } from "./pages/BoardPage";
import { BoardsPage } from "./pages/BoardsPage";
import { LoginPage } from "./pages/LoginPage";
import { TeamPage } from "./pages/TeamPage";
import type { AppRole } from "./types";

// ─── Invite Redemption ────────────────────────────────────────────────────────

function redeemInvite(principal: string, name: string, role: AppRole) {
  const token = new URLSearchParams(window.location.search).get("invite");
  if (!token) return;

  try {
    const raw = localStorage.getItem("taskflow_data");
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!Array.isArray(data.teams)) return;

    const teamIdx = data.teams.findIndex(
      (t: { inviteToken?: string }) => t.inviteToken === token,
    );
    if (teamIdx === -1) return;

    const team = data.teams[teamIdx];
    if (!Array.isArray(team.members)) team.members = [];

    const alreadyMember = team.members.some(
      (m: { principal: string }) => m.principal === principal,
    );
    if (!alreadyMember) {
      team.members.push({
        principal,
        name: name || principal.slice(0, 8),
        role,
      });
      data.teams[teamIdx] = team;
      localStorage.setItem("taskflow_data", JSON.stringify(data));
    }
  } catch {
    // ignore parse errors
  }

  // Clear invite param from URL without reloading
  window.history.replaceState(
    {},
    "",
    window.location.pathname + window.location.hash,
  );
}

// ─── Components ───────────────────────────────────────────────────────────────

function RoleGate({
  principal,
  children,
}: { principal: string; children: React.ReactNode }) {
  const { role } = useRole();
  if (!role) return null;
  return <AppProvider principal={principal}>{children}</AppProvider>;
}

function InnerApp() {
  const { role } = useRole();
  const route = useRouter();

  switch (route.page) {
    case "board":
      return <BoardPage boardId={route.id} />;
    case "team":
      return role === "admin" ? <TeamPage /> : <BoardsPage />;
    default:
      return <BoardsPage />;
  }
}

function AuthenticatedApp({
  principal,
  savedRole,
}: { principal: string; savedRole: AppRole }) {
  // Redeem invite on mount (handles users who already have a role and follow an invite link)
  useEffect(() => {
    const nameKey = `taskflow_name_${principal}`;
    const name = localStorage.getItem(nameKey) || principal.slice(0, 8);
    redeemInvite(principal, name, savedRole);
  }, [principal, savedRole]);

  return (
    <RoleProvider principal={principal}>
      <RoleGate principal={principal}>
        <Toaster />
        <InnerApp />
      </RoleGate>
    </RoleProvider>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">
            Loading TaskFlow Pro...
          </p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <Toaster />
        <LoginPage />
      </>
    );
  }

  const principal = identity.getPrincipal().toString();
  const roleKey = `taskflow_role_${principal}`;
  const savedRole = localStorage.getItem(roleKey) as AppRole | null;

  if (!savedRole) {
    const handleRoleSelected = (r: AppRole) => {
      localStorage.setItem(roleKey, r);
      // Redeem any pending invite before reloading
      const nameKey = `taskflow_name_${principal}`;
      const name = localStorage.getItem(nameKey) || principal.slice(0, 8);
      redeemInvite(principal, name, r);
      window.location.reload();
    };
    return (
      <>
        <Toaster />
        <LoginPage onRoleSelected={handleRoleSelected} />
      </>
    );
  }

  return <AuthenticatedApp principal={principal} savedRole={savedRole} />;
}
