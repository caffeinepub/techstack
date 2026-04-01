import { ROLE_COLORS, ROLE_LABELS } from "../lib/permissions";
import type { DisplayRole } from "../types";

interface Props {
  role: DisplayRole;
  size?: "sm" | "md";
}

export function RoleBadge({ role, size = "md" }: Props) {
  const colorClass = ROLE_COLORS[role];
  const label = ROLE_LABELS[role];
  const sizeClass =
    size === "sm" ? "text-xs px-1.5 py-0.5" : "text-xs px-2 py-1";
  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${colorClass} ${sizeClass}`}
    >
      {label}
    </span>
  );
}
