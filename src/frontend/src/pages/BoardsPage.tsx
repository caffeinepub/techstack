import { CreateBoardModal } from "@/components/CreateBoardModal";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useApp, useAppActions } from "@/context/AppContext";
import { useRole } from "@/context/RoleContext";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { canCreateBoard } from "@/lib/permissions";
import { navigate } from "@/lib/router";
import { formatDistanceToNow } from "date-fns";
import { Clock, Layout, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const BOARD_BG: Record<string, string> = {
  blue: "from-blue-500 to-blue-600",
  sky: "from-sky-400 to-sky-500",
  violet: "from-violet-500 to-violet-600",
  rose: "from-rose-500 to-rose-600",
  emerald: "from-emerald-500 to-emerald-600",
  amber: "from-amber-500 to-amber-600",
  slate: "from-slate-500 to-slate-600",
  orange: "from-orange-500 to-orange-600",
};

export function BoardsPage() {
  const { data, userName, principal } = useApp();
  const actions = useAppActions();
  const { clear } = useInternetIdentity();
  const { role } = useRole();
  const [showCreate, setShowCreate] = useState(false);
  const registered = useRef(false);

  const canCreate = canCreateBoard(role);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally run once on mount
  useEffect(() => {
    if (principal && !registered.current) {
      registered.current = true;
      actions.registerUser({
        principal,
        name: userName || principal.slice(0, 8),
        role,
      });
    }
  }, []);

  const visibleBoards =
    role === "intern"
      ? data.boards.filter((b) => {
          const myTeams = data.teams.filter((t) =>
            t.members.some((m) => m.principal === principal),
          );
          return myTeams.some((t) => t.boardIds.includes(b.id));
        })
      : data.boards;

  const getBoardTaskCount = (boardId: string) =>
    data.tasks.filter((t) => t.boardId === boardId).length;

  const handleCreate = (title: string, description: string, color: string) => {
    const board = actions.createBoard(title, description, color, principal);
    navigate(`/board/${board.id}`);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar userName={userName} onLogout={clear} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-bold text-2xl text-foreground">
              My Boards
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {visibleBoards.length} board
              {visibleBoards.length !== 1 ? "s" : ""}
              {role === "intern" && " · Intern view — assigned boards only"}
            </p>
          </div>
          {canCreate && (
            <Button
              onClick={() => setShowCreate(true)}
              data-ocid="boards.primary_button"
            >
              <Plus className="w-4 h-4 mr-2" /> Create Board
            </Button>
          )}
        </div>

        {visibleBoards.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-24 text-center"
            data-ocid="boards.empty_state"
          >
            <Layout className="w-12 h-12 text-muted-foreground/40 mb-4" />
            <h3 className="font-semibold text-lg text-foreground mb-1">
              No boards yet
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              {canCreate
                ? "Create your first board to get started"
                : "You have not been assigned to any boards yet"}
            </p>
            {canCreate && (
              <Button
                onClick={() => setShowCreate(true)}
                data-ocid="boards.button"
              >
                <Plus className="w-4 h-4 mr-2" /> Create your first board
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {visibleBoards.map((board, i) => {
              const gradient = BOARD_BG[board.color] ?? BOARD_BG.blue;
              const taskCount = getBoardTaskCount(board.id);
              return (
                <motion.button
                  key={board.id}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                  onClick={() => navigate(`/board/${board.id}`)}
                  className="group text-left rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 border border-white/10"
                  data-ocid={`boards.item.${i + 1}`}
                >
                  <div
                    className={`bg-gradient-to-br ${gradient} h-28 p-4 flex flex-col justify-between`}
                  >
                    <h3 className="font-display font-bold text-white text-lg leading-tight">
                      {board.title}
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <Layout className="w-3.5 h-3.5 text-white/80" />
                      <span className="text-white/80 text-xs">
                        {taskCount} task{taskCount !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                  <div className="bg-card px-4 py-3">
                    {board.description ? (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {board.description}
                      </p>
                    ) : (
                      <p className="text-xs text-muted-foreground/50 italic">
                        No description
                      </p>
                    )}
                    <div className="flex items-center gap-1 mt-2 text-[11px] text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(board.createdAt), {
                        addSuffix: true,
                      })}
                    </div>
                  </div>
                </motion.button>
              );
            })}

            {canCreate && (
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="rounded-xl border-2 border-dashed border-border hover:border-primary/40 hover:bg-primary/5 h-[11.5rem] flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary transition-all"
                data-ocid="boards.button"
              >
                <div className="w-10 h-10 rounded-full border-2 border-current flex items-center justify-center">
                  <Plus className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium">New board</span>
              </button>
            )}
          </div>
        )}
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

      <CreateBoardModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onSubmit={handleCreate}
      />
    </div>
  );
}
