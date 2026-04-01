import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useApp, useAppActions } from "@/context/AppContext";
import { useRole } from "@/context/RoleContext";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { navigate } from "@/lib/router";
import { Check, Copy, Plus, ShieldAlert, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Team } from "../types";

function generateToken() {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase();
}

export function TeamPage() {
  const { data, userName, principal } = useApp();
  const actions = useAppActions();
  const { clear } = useInternetIdentity();
  const { role } = useRole();

  const [newTeamName, setNewTeamName] = useState("");
  const [showNewTeam, setShowNewTeam] = useState(false);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  if (role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar userName={userName} onLogout={clear} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-sm px-6">
            <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-4 opacity-60" />
            <h2 className="font-display font-semibold text-xl mb-2">
              Access Denied
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Only admins can manage teams.
            </p>
            <Button variant="outline" onClick={() => navigate("/")}>
              Back to Boards
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const myTeams = data.teams.filter((t) => t.adminId === principal);

  const handleCreateTeam = () => {
    if (!newTeamName.trim()) return;
    const team: Team = {
      id: crypto.randomUUID(),
      name: newTeamName.trim(),
      adminId: principal,
      members: [],
      boardIds: [],
      inviteToken: generateToken(),
    };
    actions.upsertTeam(team);
    setNewTeamName("");
    setShowNewTeam(false);
    toast.success(`Team "${team.name}" created`);
  };

  const handleCopyInvite = (token: string) => {
    const link = `${window.location.origin}?invite=${token}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopiedToken(token);
      toast.success("Invite link copied to clipboard");
      setTimeout(() => setCopiedToken(null), 2000);
    });
  };

  const handleRegenerateToken = (team: Team) => {
    actions.upsertTeam({ ...team, inviteToken: generateToken() });
    toast.success("Invite link regenerated");
  };

  const handleAssignBoard = (team: Team, boardId: string, checked: boolean) => {
    const boardIds = checked
      ? [...team.boardIds, boardId]
      : team.boardIds.filter((id) => id !== boardId);
    actions.upsertTeam({ ...team, boardIds });
  };

  const handleRemoveMember = (team: Team, memberPrincipal: string) => {
    actions.upsertTeam({
      ...team,
      members: team.members.filter((m) => m.principal !== memberPrincipal),
    });
    toast.success("Member removed from team");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar userName={userName} onLogout={clear} />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl">
                Team Management
              </h1>
              <p className="text-sm text-muted-foreground">
                Create teams, invite members, assign boards
              </p>
            </div>
          </div>
          <Button onClick={() => setShowNewTeam(true)} size="sm">
            <Plus className="w-4 h-4 mr-1.5" /> New Team
          </Button>
        </div>

        {showNewTeam && (
          <div className="bg-card border border-border rounded-xl p-4 mb-6 space-y-3">
            <Label>Team name</Label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g. Frontend Team"
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateTeam();
                }}
                autoFocus
              />
              <Button onClick={handleCreateTeam} disabled={!newTeamName.trim()}>
                Create
              </Button>
              <Button variant="ghost" onClick={() => setShowNewTeam(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {myTeams.length === 0 ? (
          <div className="text-center py-20">
            <Users className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground">
              No teams yet. Create your first team.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {myTeams.map((team) => (
              <div
                key={team.id}
                className="bg-card border border-border rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-lg">{team.name}</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    onClick={() => {
                      actions.deleteTeam(team.id);
                      toast.success("Team deleted");
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                {/* Invite link */}
                <div className="space-y-1.5">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                    Invite Link
                  </Label>
                  <div className="flex gap-2">
                    <div className="flex-1 bg-muted rounded-lg px-3 py-1.5 text-sm text-muted-foreground truncate font-mono">
                      {`${window.location.origin}?invite=${team.inviteToken}`}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCopyInvite(team.inviteToken)}
                    >
                      {copiedToken === team.inviteToken ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleRegenerateToken(team)}
                    >
                      Regenerate
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Share this link. New members select Intern or Member role on
                    login, then join with this token.
                  </p>
                </div>

                <Separator />

                {/* Members */}
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                    Members ({team.members.length})
                  </Label>
                  {team.members.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No members yet.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {team.members.map((m) => (
                        <div
                          key={m.principal}
                          className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2"
                        >
                          <div>
                            <p className="text-sm font-medium">
                              {m.name || m.principal.slice(0, 12)}
                            </p>
                            <p className="text-xs text-muted-foreground capitalize">
                              {m.role}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive"
                            onClick={() =>
                              handleRemoveMember(team, m.principal)
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Separator />

                {/* Assign boards */}
                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                    Assigned Boards
                  </Label>
                  {data.boards.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No boards created yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {data.boards.map((board) => {
                        const assigned = team.boardIds.includes(board.id);
                        return (
                          <label
                            key={board.id}
                            className={`flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer transition-colors ${
                              assigned
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/40"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={assigned}
                              onChange={(e) =>
                                handleAssignBoard(
                                  team,
                                  board.id,
                                  e.target.checked,
                                )
                              }
                              className="rounded"
                            />
                            <span className="text-sm font-medium truncate">
                              {board.title}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")}>
            ← Back to Boards
          </Button>
        </div>
      </main>

      <footer className="text-center py-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
