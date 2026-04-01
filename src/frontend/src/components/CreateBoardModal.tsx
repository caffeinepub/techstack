import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

const BOARD_COLORS = [
  { name: "Blue", value: "blue", bg: "bg-blue-500" },
  { name: "Sky", value: "sky", bg: "bg-sky-400" },
  { name: "Violet", value: "violet", bg: "bg-violet-500" },
  { name: "Rose", value: "rose", bg: "bg-rose-500" },
  { name: "Emerald", value: "emerald", bg: "bg-emerald-500" },
  { name: "Amber", value: "amber", bg: "bg-amber-500" },
  { name: "Slate", value: "slate", bg: "bg-slate-600" },
  { name: "Orange", value: "orange", bg: "bg-orange-500" },
];

interface CreateBoardModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (title: string, description: string, color: string) => void;
  initialBoard?: { title: string; description: string; color: string };
  mode?: "create" | "edit";
}

export function CreateBoardModal({
  open,
  onClose,
  onSubmit,
  initialBoard,
  mode = "create",
}: CreateBoardModalProps) {
  const [title, setTitle] = useState(initialBoard?.title ?? "");
  const [description, setDescription] = useState(
    initialBoard?.description ?? "",
  );
  const [color, setColor] = useState(initialBoard?.color ?? "blue");

  // Reset when opened
  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      onClose();
    } else {
      setTitle(initialBoard?.title ?? "");
      setDescription(initialBoard?.description ?? "");
      setColor(initialBoard?.color ?? "blue");
    }
  };

  const handleSubmit = () => {
    if (!title.trim()) return;
    onSubmit(title.trim(), description.trim(), color);
    setTitle("");
    setDescription("");
    setColor("blue");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" data-ocid="board.dialog">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? "Edit Board" : "Create Board"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="board-title">Board title</Label>
            <Input
              id="board-title"
              placeholder="e.g. Product Roadmap"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              data-ocid="board.input"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="board-desc">Description (optional)</Label>
            <Textarea
              id="board-desc"
              placeholder="What's this board about?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              data-ocid="board.textarea"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Background color</Label>
            <div className="flex gap-2 flex-wrap">
              {BOARD_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.name}
                  onClick={() => setColor(c.value)}
                  className={`w-8 h-8 rounded-lg ${c.bg} ring-offset-2 transition-all ${
                    color === c.value
                      ? "ring-2 ring-foreground"
                      : "hover:scale-110"
                  }`}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              onClick={onClose}
              data-ocid="board.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!title.trim()}
              data-ocid="board.submit_button"
            >
              {mode === "edit" ? "Save changes" : "Create board"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
