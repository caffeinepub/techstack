import { CreateBoardModal } from "@/components/CreateBoardModal";
import { ListColumn } from "@/components/ListColumn";
import { Navbar } from "@/components/Navbar";
import { TaskDetailModal } from "@/components/TaskDetailModal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  type BoardList,
  type Task,
  useApp,
  useAppActions,
} from "@/context/AppContext";
import { useRole } from "@/context/RoleContext";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import {
  canCreateBoardTask,
  canCreateList,
  canDeleteBoard,
  canDeleteList,
} from "@/lib/permissions";
import { navigate } from "@/lib/router";
import { format } from "date-fns";
import { Activity, Pencil, Plus, Settings, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

const BOARD_BG: Record<string, string> = {
  blue: "bg-blue-50",
  sky: "bg-sky-50",
  violet: "bg-violet-50",
  rose: "bg-rose-50",
  emerald: "bg-emerald-50",
  amber: "bg-amber-50",
  slate: "bg-slate-100",
  orange: "bg-orange-50",
};

interface BoardPageProps {
  boardId: string;
}

export function BoardPage({ boardId }: BoardPageProps) {
  const { data, userName } = useApp();
  const actions = useAppActions();
  const { clear } = useInternetIdentity();
  const { role } = useRole();

  const board = data.boards.find((b) => b.id === boardId);
  const lists = data.lists
    .filter((l) => l.boardId === boardId)
    .sort((a, b) => a.position - b.position);

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showEditBoard, setShowEditBoard] = useState(false);
  const [showDeleteBoard, setShowDeleteBoard] = useState(false);
  const [showActivity, setShowActivity] = useState(false);
  const [addingList, setAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const dragTaskId = useRef<string | null>(null);

  if (!board) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-semibold text-lg">Board not found</h2>
          <Button onClick={() => navigate("/")} className="mt-4">
            Back to boards
          </Button>
        </div>
      </div>
    );
  }

  const boardBg = BOARD_BG[board.color] ?? "bg-background";
  const boardActivity = data.activity
    .filter((a) => a.boardId === boardId)
    .slice(0, 30);
  const getListTasks = (listId: string) =>
    data.tasks.filter((t) => t.listId === listId);
  const getListTitle = (listId: string) =>
    lists.find((l) => l.id === listId)?.title ?? "Unknown";

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    dragTaskId.current = taskId;
    e.dataTransfer.effectAllowed = "move";
  };
  const handleDragEnd = () => {
    dragTaskId.current = null;
  };
  const handleDrop = (e: React.DragEvent, targetListId: string) => {
    e.preventDefault();
    const taskId = dragTaskId.current;
    if (!taskId) return;
    const task = data.tasks.find((t) => t.id === taskId);
    if (!task || task.listId === targetListId) return;
    const targetList = lists.find((l) => l.id === targetListId);
    if (!targetList) return;
    const newPosition = getListTasks(targetListId).length;
    actions.moveTask(task, targetListId, targetList, newPosition);
  };

  const handleAddList = () => {
    if (!newListTitle.trim()) {
      setAddingList(false);
      return;
    }
    actions.createList(boardId, newListTitle.trim(), lists.length);
    setNewListTitle("");
    setAddingList(false);
  };

  const handleAddTask = (listId: string, title: string) => {
    const list = lists.find((l) => l.id === listId);
    actions.createTask(
      listId,
      boardId,
      title,
      getListTasks(listId).length,
      list?.statusKey,
    );
  };

  const handleUpdateTask = (task: Task) => {
    actions.updateTask(task);
    setSelectedTask(task);
  };

  const handleDeleteTask = (task: Task) => {
    actions.deleteTask(task);
    setSelectedTask(null);
  };

  const handleEditBoard = (
    title: string,
    description: string,
    color: string,
  ) => {
    actions.updateBoard({ ...board, title, description, color });
  };

  const handleDeleteBoard = () => {
    actions.deleteBoard(boardId, board.title);
    navigate("/");
  };

  const latestSelectedTask = selectedTask
    ? (data.tasks.find((t) => t.id === selectedTask.id) ?? null)
    : null;

  const rightSlot = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5"
          data-ocid="board.open_modal_button"
        >
          <Settings className="w-4 h-4" /> Settings
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onClick={() => setShowEditBoard(true)}
          data-ocid="board.edit_button"
        >
          <Pencil className="w-3.5 h-3.5 mr-2" /> Edit board
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setShowActivity(true)}>
          <Activity className="w-3.5 h-3.5 mr-2" /> Activity log
        </DropdownMenuItem>
        {canDeleteBoard(role) && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setShowDeleteBoard(true)}
              className="text-destructive"
              data-ocid="board.delete_button"
            >
              <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete board
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className={`min-h-screen flex flex-col ${boardBg}`}>
      <Navbar
        userName={userName}
        onLogout={clear}
        boardTitle={board.title}
        onBack={() => navigate("/")}
        rightSlot={rightSlot}
      />

      <div className="flex-1 overflow-x-auto px-4 py-4">
        <div
          className="flex gap-3 items-start min-h-full pb-4"
          style={{ minWidth: "max-content" }}
        >
          {lists.map((list, i) => (
            <ListColumn
              key={list.id}
              list={list}
              tasks={getListTasks(list.id)}
              onAddTask={handleAddTask}
              onTaskClick={setSelectedTask}
              onRenameList={(l, t) => actions.updateList({ ...l, title: t })}
              onDeleteList={(l) => actions.deleteList(l)}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDrop={handleDrop}
              index={i}
              canEdit={canCreateList(role) && canDeleteList(role)}
              canAddTask={canCreateBoardTask(role)}
            />
          ))}

          {canCreateList(role) && (
            <div className="w-72 shrink-0">
              {addingList ? (
                <div className="bg-card rounded-xl border border-border p-3 space-y-2 shadow-sm">
                  <Input
                    placeholder="List name..."
                    value={newListTitle}
                    onChange={(e) => setNewListTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddList();
                      if (e.key === "Escape") {
                        setAddingList(false);
                        setNewListTitle("");
                      }
                    }}
                    autoFocus
                    className="text-sm h-8"
                  />
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      onClick={handleAddList}
                      className="h-7 text-xs"
                    >
                      Add list
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setAddingList(false);
                        setNewListTitle("");
                      }}
                      className="h-7 text-xs"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingList(true)}
                  className="w-full flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-foreground/60 hover:text-foreground bg-black/5 hover:bg-black/10 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add list
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <TaskDetailModal
        task={latestSelectedTask}
        listTitle={
          latestSelectedTask ? getListTitle(latestSelectedTask.listId) : ""
        }
        onClose={() => setSelectedTask(null)}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
        onAddComment={(taskId, bid, content) =>
          actions.addComment(taskId, bid, content)
        }
      />

      <CreateBoardModal
        open={showEditBoard}
        onClose={() => setShowEditBoard(false)}
        onSubmit={handleEditBoard}
        initialBoard={{
          title: board.title,
          description: board.description,
          color: board.color,
        }}
        mode="edit"
      />

      <AlertDialog open={showDeleteBoard} onOpenChange={setShowDeleteBoard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete "{board.title}"?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the board and all its lists and
              tasks.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteBoard}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete board
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet open={showActivity} onOpenChange={setShowActivity}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Activity Log</SheetTitle>
          </SheetHeader>
          <div className="mt-4">
            {boardActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <ScrollArea className="h-[calc(100vh-8rem)]">
                <div className="space-y-2 pr-4">
                  {boardActivity.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex gap-2.5 py-2 border-b border-border last:border-0"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                      <div>
                        <p className="text-sm text-foreground">
                          {entry.action}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {format(new Date(entry.timestamp), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
