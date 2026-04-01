import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import type { Task } from "@/context/AppContext";
import { useApp } from "@/context/AppContext";
import { useRole } from "@/context/RoleContext";
import { canAssignTask, canEditTaskDetails } from "@/lib/permissions";
import { format } from "date-fns";
import { Calendar, Plus, Send, Tag, Trash2, User, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { ChecklistItem } from "../types";

const LABELS = [
  { name: "blue", color: "bg-blue-500" },
  { name: "green", color: "bg-emerald-500" },
  { name: "yellow", color: "bg-amber-400" },
  { name: "red", color: "bg-rose-500" },
  { name: "purple", color: "bg-violet-500" },
];

const LABEL_CHIP: Record<string, string> = {
  blue: "bg-blue-100 text-blue-700 border-blue-200",
  green: "bg-emerald-100 text-emerald-700 border-emerald-200",
  yellow: "bg-amber-100 text-amber-700 border-amber-200",
  red: "bg-rose-100 text-rose-700 border-rose-200",
  purple: "bg-violet-100 text-violet-700 border-violet-200",
};

interface TaskDetailModalProps {
  task: Task | null;
  listTitle: string;
  onClose: () => void;
  onUpdate: (task: Task) => void;
  onDelete: (task: Task) => void;
  onAddComment: (taskId: string, boardId: string, content: string) => void;
}

export function TaskDetailModal({
  task,
  listTitle,
  onClose,
  onUpdate,
  onDelete,
  onAddComment,
}: TaskDetailModalProps) {
  const { role } = useRole();
  const { data, principal } = useApp();
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editDue, setEditDue] = useState("");
  const [editLabels, setEditLabels] = useState<string[]>([]);
  const [editChecklist, setEditChecklist] = useState<ChecklistItem[]>([]);
  const [editAssignedTo, setEditAssignedTo] = useState<string>("");
  const [editAssignedToName, setEditAssignedToName] = useState<string>("");
  const [newCheckItem, setNewCheckItem] = useState("");
  const [comment, setComment] = useState("");
  const [initialized, setInitialized] = useState(false);

  if (task && !initialized) {
    setEditTitle(task.title);
    setEditDesc(task.description);
    setEditDue(task.dueDate ?? "");
    setEditLabels([...task.labels]);
    setEditChecklist(task.checklist ? [...task.checklist] : []);
    setEditAssignedTo(task.assignedTo ?? "");
    setEditAssignedToName(task.assignedToName ?? "");
    setInitialized(true);
  }
  if (!task && initialized) setInitialized(false);

  if (!task) return null;

  const canEdit = canEditTaskDetails(role);
  const canAssign = canAssignTask(role);
  const isIntern = role === "intern";
  const isMyTask = task.assignedTo === principal;

  // Interns in known users for assignment
  const interns = data.knownUsers.filter((u) => u.role === "intern");

  const handleSave = () => {
    // Capacity check when assigning
    if (editAssignedTo && editAssignedTo !== task.assignedTo) {
      const activeTasks = data.tasks.filter(
        (t) =>
          t.assignedTo === editAssignedTo &&
          t.status !== "completed" &&
          t.id !== task.id,
      );
      if (activeTasks.length >= 4) {
        toast.error("Intern has reached max 4 active tasks");
        return;
      }
    }
    onUpdate({
      ...task,
      title: editTitle.trim() || task.title,
      description: editDesc,
      dueDate: editDue || null,
      labels: editLabels,
      checklist: editChecklist,
      assignedTo: editAssignedTo || null,
      assignedToName: editAssignedToName || null,
    });
  };

  const toggleLabel = (label: string) => {
    setEditLabels((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label],
    );
  };

  const addCheckItem = () => {
    if (!newCheckItem.trim()) return;
    setEditChecklist((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text: newCheckItem.trim(), done: false },
    ]);
    setNewCheckItem("");
  };

  const toggleCheckItem = (id: string) => {
    setEditChecklist((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item,
      ),
    );
  };

  const removeCheckItem = (id: string) => {
    setEditChecklist((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddComment = () => {
    if (!comment.trim()) return;
    onAddComment(task.id, task.boardId, comment.trim());
    setComment("");
  };

  const doneItems = editChecklist.filter((c) => c.done).length;
  const overdue = task.dueDate && new Date(task.dueDate) < new Date();

  return (
    <Dialog open={!!task} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="sm:max-w-lg max-h-[90vh] overflow-y-auto"
        data-ocid="task.dialog"
      >
        <DialogHeader>
          <div className="flex items-start gap-2 pr-6">
            <div className="flex-1 min-w-0">
              {canEdit ? (
                <Input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="font-semibold text-base border-transparent shadow-none px-0 focus-visible:border-input focus-visible:shadow-sm h-auto py-1"
                  data-ocid="task.input"
                />
              ) : (
                <h2 className="font-semibold text-base text-foreground py-1">
                  {task.title}
                </h2>
              )}
              <p className="text-xs text-muted-foreground mt-0.5">
                in <span className="font-medium">{listTitle}</span>
                {task.status && (
                  <span
                    className={`ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      task.status === "completed"
                        ? "bg-green-100 text-green-700"
                        : task.status === "inProgress"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-pink-100 text-pink-700"
                    }`}
                  >
                    {task.status === "planned"
                      ? "Planned"
                      : task.status === "inProgress"
                        ? "In Progress"
                        : "Completed"}
                  </span>
                )}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 pt-2">
          {/* Description */}
          {canEdit && (
            <div className="space-y-1.5">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Description
              </Label>
              <Textarea
                placeholder="Add a description..."
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                rows={3}
                className="text-sm resize-none"
                data-ocid="task.textarea"
              />
            </div>
          )}

          {/* Labels */}
          {canEdit && (
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                <Tag className="w-3 h-3" /> Labels
              </Label>
              <div className="flex gap-2 flex-wrap">
                {LABELS.map(({ name, color }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleLabel(name)}
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                      editLabels.includes(name)
                        ? `${LABEL_CHIP[name]} border-current`
                        : "bg-muted border-transparent text-muted-foreground hover:border-border"
                    }`}
                    data-ocid="task.toggle"
                  >
                    <span className={`w-2 h-2 rounded-full ${color}`} />
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Due date */}
          {canEdit && (
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                <Calendar className="w-3 h-3" /> Due date
              </Label>
              <Input
                type="date"
                value={editDue}
                onChange={(e) => setEditDue(e.target.value)}
                className={`text-sm w-44 ${overdue ? "border-rose-400 text-rose-600" : ""}`}
                data-ocid="task.input"
              />
            </div>
          )}

          {/* Assign to */}
          {canAssign && (
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                <User className="w-3 h-3" /> Assign to Intern
              </Label>
              {interns.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No interns registered yet. Interns appear here after they log
                  in.
                </p>
              ) : (
                <select
                  value={editAssignedTo}
                  onChange={(e) => {
                    const intern = interns.find(
                      (u) => u.principal === e.target.value,
                    );
                    setEditAssignedTo(e.target.value);
                    setEditAssignedToName(
                      intern?.name ?? e.target.value.slice(0, 8),
                    );
                  }}
                  className="w-full text-sm border border-input rounded-md px-3 py-1.5 bg-background"
                >
                  <option value="">Unassigned</option>
                  {interns.map((u) => {
                    const active = data.tasks.filter(
                      (t) =>
                        t.assignedTo === u.principal &&
                        t.status !== "completed",
                    ).length;
                    return (
                      <option key={u.principal} value={u.principal}>
                        {u.name || u.principal.slice(0, 12)} ({active}/4 active)
                      </option>
                    );
                  })}
                </select>
              )}
            </div>
          )}

          {/* Checklist */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Checklist{" "}
              {editChecklist.length > 0 &&
                `(${doneItems}/${editChecklist.length})`}
            </Label>
            {editChecklist.length > 0 && (
              <div className="w-full bg-muted rounded-full h-1.5 mb-2">
                <div
                  className="bg-primary h-1.5 rounded-full transition-all"
                  style={{
                    width: `${editChecklist.length ? (doneItems / editChecklist.length) * 100 : 0}%`,
                  }}
                />
              </div>
            )}
            <div className="space-y-1.5">
              {editChecklist.map((item) => (
                <div key={item.id} className="flex items-center gap-2 group">
                  <Checkbox
                    id={item.id}
                    checked={item.done}
                    onCheckedChange={() => {
                      // Interns can only check items on their assigned tasks
                      if (isIntern && !isMyTask) return;
                      toggleCheckItem(item.id);
                    }}
                    disabled={isIntern && !isMyTask}
                  />
                  <label
                    htmlFor={item.id}
                    className={`text-sm flex-1 cursor-pointer ${
                      item.done
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    }`}
                  >
                    {item.text}
                  </label>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => removeCheckItem(item.id)}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            {canEdit && (
              <div className="flex gap-1.5">
                <Input
                  placeholder="Add checklist item..."
                  value={newCheckItem}
                  onChange={(e) => setNewCheckItem(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addCheckItem();
                  }}
                  className="text-sm h-7"
                />
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 px-2"
                  onClick={addCheckItem}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            )}
          </div>

          {/* Save / Delete */}
          {canEdit && (
            <div className="flex justify-between items-center">
              <Button
                onClick={handleSave}
                size="sm"
                data-ocid="task.save_button"
              >
                Save changes
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => {
                  onDelete(task);
                  onClose();
                }}
                data-ocid="task.delete_button"
              >
                <Trash2 className="w-4 h-4 mr-1.5" /> Delete task
              </Button>
            </div>
          )}
          {isIntern && (
            <Button onClick={handleSave} size="sm" className="w-full">
              Save checklist
            </Button>
          )}

          <Separator />

          {/* Comments */}
          <div className="space-y-3">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">
              Comments ({task.comments.length})
            </Label>
            <div className="space-y-1">
              <Textarea
                placeholder="Write a comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey))
                    handleAddComment();
                }}
                rows={2}
                className="text-sm resize-none"
                data-ocid="task.textarea"
              />
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleAddComment}
                  disabled={!comment.trim()}
                  data-ocid="task.submit_button"
                >
                  <Send className="w-3 h-3 mr-1.5" /> Post
                </Button>
              </div>
            </div>
            {task.comments.length === 0 && (
              <p className="text-sm text-muted-foreground italic">
                No comments yet.
              </p>
            )}
            <div className="space-y-3">
              {[...task.comments].reverse().map((c) => (
                <div key={c.id} className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold shrink-0">
                    {c.authorName[0]?.toUpperCase() ?? "U"}
                  </div>
                  <div className="flex-1 bg-muted rounded-lg px-3 py-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-semibold">
                        {c.authorName}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {format(new Date(c.createdAt), "MMM d, h:mm a")}
                      </span>
                    </div>
                    <p className="text-sm mt-0.5 whitespace-pre-wrap">
                      {c.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
