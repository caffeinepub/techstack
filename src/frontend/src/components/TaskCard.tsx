import type { Task } from "@/context/AppContext";
import { format } from "date-fns";
import { Calendar, CheckSquare, MessageSquare, User } from "lucide-react";

const LABEL_COLORS: Record<string, string> = {
  blue: "bg-blue-500",
  green: "bg-emerald-500",
  yellow: "bg-amber-400",
  red: "bg-rose-500",
  purple: "bg-violet-500",
};

interface TaskCardProps {
  task: Task;
  onClick: () => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  index: number;
}

export function TaskCard({
  task,
  onClick,
  onDragStart,
  onDragEnd,
  index,
}: TaskCardProps) {
  const overdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "completed";
  const doneItems = task.checklist?.filter((c) => c.done).length ?? 0;
  const totalItems = task.checklist?.length ?? 0;

  return (
    <button
      type="button"
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      onClick={onClick}
      className="w-full text-left bg-card border border-border rounded-lg p-3 cursor-pointer hover:shadow-md hover:border-primary/30 transition-all select-none"
      data-ocid={`task.item.${index + 1}`}
    >
      {task.labels.length > 0 && (
        <div className="flex gap-1 mb-2 flex-wrap">
          {task.labels.map((l) => (
            <span
              key={l}
              className={`h-1.5 w-8 rounded-full ${LABEL_COLORS[l] ?? "bg-gray-400"}`}
            />
          ))}
        </div>
      )}

      <p className="text-sm font-medium text-foreground leading-snug">
        {task.title}
      </p>

      <div className="flex items-center gap-3 mt-2 flex-wrap">
        {task.dueDate && (
          <span
            className={`flex items-center gap-1 text-[11px] font-medium ${
              overdue ? "text-rose-600" : "text-muted-foreground"
            }`}
          >
            <Calendar className="w-3 h-3" />
            {format(new Date(task.dueDate), "MMM d")}
          </span>
        )}
        {task.comments.length > 0 && (
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <MessageSquare className="w-3 h-3" />
            {task.comments.length}
          </span>
        )}
        {totalItems > 0 && (
          <span
            className={`flex items-center gap-1 text-[11px] font-medium ${
              doneItems === totalItems
                ? "text-emerald-600"
                : "text-muted-foreground"
            }`}
          >
            <CheckSquare className="w-3 h-3" />
            {doneItems}/{totalItems}
          </span>
        )}
        {task.assignedToName && (
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground ml-auto">
            <User className="w-3 h-3" />
            <span className="truncate max-w-[80px]">{task.assignedToName}</span>
          </span>
        )}
      </div>
    </button>
  );
}
