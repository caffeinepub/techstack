import {
  PRIORITY_COLORS,
  STATUS_COLORS,
  TASK_STATUS_COLORS,
} from "../lib/permissions";
import type { ProjectStatus, TaskPriority, TaskStatus } from "../types";

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${TASK_STATUS_COLORS[status]}`}
    >
      {status === "InProgress" ? "In Progress" : status}
    </span>
  );
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[status]}`}
    >
      {status === "OnHold" ? "On Hold" : status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${PRIORITY_COLORS[priority]}`}
    >
      {priority}
    </span>
  );
}
