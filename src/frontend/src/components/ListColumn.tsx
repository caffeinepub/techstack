import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import type { BoardList, Task } from "@/context/AppContext";
import { Check, MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRef, useState } from "react";
import { TaskCard } from "./TaskCard";

interface ListColumnProps {
  list: BoardList;
  tasks: Task[];
  onAddTask: (listId: string, title: string) => void;
  onTaskClick: (task: Task) => void;
  onRenameList: (list: BoardList, newTitle: string) => void;
  onDeleteList: (list: BoardList) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, listId: string) => void;
  index: number;
  canEdit?: boolean;
  canAddTask?: boolean;
}

export function ListColumn({
  list,
  tasks,
  onAddTask,
  onTaskClick,
  onRenameList,
  onDeleteList,
  onDragStart,
  onDragEnd,
  onDrop,
  index,
  canEdit = true,
  canAddTask = true,
}: ListColumnProps) {
  const [addingTask, setAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(list.title);
  const [isDragOver, setIsDragOver] = useState(false);
  const addInputRef = useRef<HTMLInputElement>(null);

  const handleAddTask = () => {
    if (!newTaskTitle.trim()) {
      setAddingTask(false);
      return;
    }
    onAddTask(list.id, newTaskTitle.trim());
    setNewTaskTitle("");
    setAddingTask(false);
  };

  const handleRename = () => {
    if (editTitle.trim() && editTitle.trim() !== list.title) {
      onRenameList(list, editTitle.trim());
    }
    setIsEditing(false);
  };

  const sortedTasks = [...tasks].sort((a, b) => a.position - b.position);
  const accent = list.accentColor;

  return (
    <div
      className={`flex flex-col w-72 shrink-0 rounded-xl transition-all bg-card border border-border ${
        isDragOver ? "ring-2 ring-primary/50" : ""
      }`}
      style={accent ? { borderLeft: `4px solid ${accent}` } : undefined}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node))
          setIsDragOver(false);
      }}
      onDrop={(e) => {
        setIsDragOver(false);
        onDrop(e, list.id);
      }}
      data-ocid={`list.item.${index + 1}`}
    >
      {/* Column header */}
      <div className="flex items-center gap-2 px-3 py-2.5">
        {accent && (
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: accent }}
          />
        )}
        {isEditing ? (
          <div className="flex items-center gap-1 flex-1">
            <Input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRename();
                if (e.key === "Escape") {
                  setEditTitle(list.title);
                  setIsEditing(false);
                }
              }}
              className="h-7 text-sm font-semibold py-0"
              autoFocus
              data-ocid="list.input"
            />
            <button
              type="button"
              onClick={handleRename}
              className="text-green-600 hover:text-green-700"
              data-ocid="list.save_button"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setEditTitle(list.title);
                setIsEditing(false);
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <>
            <span className="font-semibold text-sm text-foreground flex-1 truncate">
              {list.title}
            </span>
            <span className="text-xs text-muted-foreground font-medium px-1.5 py-0.5 bg-border/50 rounded-full">
              {tasks.length}
            </span>
          </>
        )}

        {!isEditing && canEdit && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                data-ocid="list.open_modal_button"
              >
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => setIsEditing(true)}
                data-ocid="list.edit_button"
              >
                <Pencil className="w-3.5 h-3.5 mr-2" /> Rename
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onDeleteList(list)}
                className="text-destructive"
                data-ocid="list.delete_button"
              >
                <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete list
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Tasks */}
      <div className="flex-1 overflow-y-auto px-2 space-y-2 min-h-[40px] max-h-[calc(100vh-14rem)] group">
        {sortedTasks.map((task, i) => (
          <TaskCard
            key={task.id}
            task={task}
            onClick={() => onTaskClick(task)}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            index={i}
          />
        ))}
      </div>

      {/* Add task */}
      {canAddTask && (
        <div className="px-2 py-2">
          {addingTask ? (
            <div className="space-y-2">
              <Input
                ref={addInputRef}
                placeholder="Task title..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddTask();
                  if (e.key === "Escape") {
                    setAddingTask(false);
                    setNewTaskTitle("");
                  }
                }}
                className="text-sm h-8"
                autoFocus
                data-ocid="task.input"
              />
              <div className="flex gap-1">
                <Button
                  size="sm"
                  onClick={handleAddTask}
                  className="h-7 text-xs"
                  data-ocid="task.submit_button"
                >
                  Add task
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setAddingTask(false);
                    setNewTaskTitle("");
                  }}
                  className="h-7 text-xs"
                  data-ocid="task.cancel_button"
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddingTask(true)}
              className="w-full flex items-center gap-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/60 rounded-lg px-2 py-1.5 text-sm transition-colors"
              data-ocid="task.button"
            >
              <Plus className="w-4 h-4" /> Add task
            </button>
          )}
        </div>
      )}
    </div>
  );
}
