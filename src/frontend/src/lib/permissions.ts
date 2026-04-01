import type { AppRole } from "../types";

export const canCreateBoard = (role: AppRole) => role !== "intern";
export const canDeleteBoard = (role: AppRole) => role === "admin";
export const canManageMembers = (role: AppRole) => role === "admin";
export const canCreateList = (role: AppRole) => role !== "intern";
export const canDeleteList = (role: AppRole) => role !== "intern";
export const canCreateBoardTask = (role: AppRole) => role !== "intern";
export const canDeleteBoardTask = (role: AppRole) => role !== "intern";
export const canAssignTask = (role: AppRole) =>
  role === "admin" || role === "member";
export const canEditTaskDetails = (role: AppRole) => role !== "intern";

export const ROLE_COLORS: Record<AppRole, string> = {
  admin: "bg-red-100 text-red-700 border-red-200",
  member: "bg-blue-100 text-blue-700 border-blue-200",
  intern: "bg-gray-100 text-gray-600 border-gray-200",
};

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Admin",
  member: "Member",
  intern: "Intern",
};

// Legacy permisions kept for old pages
export type DisplayRole =
  | "Admin"
  | "ProjectManager"
  | "TeamLeader"
  | "TeamMember"
  | "Intern";
export const canCreateProject = (role: DisplayRole) =>
  ["Admin", "ProjectManager"].includes(role);
export const canEditProject = (role: DisplayRole) =>
  ["Admin", "ProjectManager"].includes(role);
export const canDeleteProject = (role: DisplayRole) => role === "Admin";
export const canEditTask = (role: DisplayRole) =>
  ["Admin", "ProjectManager", "TeamLeader", "TeamMember"].includes(role);
export const canManageUsers = (role: DisplayRole) => role === "Admin";
export const canViewAllProjects = (role: DisplayRole) =>
  ["Admin", "ProjectManager"].includes(role);
export const canCreateTask = (role: DisplayRole) =>
  ["Admin", "ProjectManager", "TeamLeader"].includes(role);
export const canDeleteTask = (role: DisplayRole) =>
  ["Admin", "ProjectManager"].includes(role);

export const STATUS_COLORS = {
  Active: "bg-green-100 text-green-700",
  Completed: "bg-blue-100 text-blue-700",
  OnHold: "bg-yellow-100 text-yellow-700",
};

export const TASK_STATUS_COLORS = {
  Todo: "bg-gray-100 text-gray-600",
  InProgress: "bg-blue-100 text-blue-700",
  Done: "bg-green-100 text-green-700",
  Blocked: "bg-red-100 text-red-700",
};

export const PRIORITY_COLORS = {
  Low: "bg-gray-100 text-gray-600",
  Medium: "bg-yellow-100 text-yellow-700",
  High: "bg-orange-100 text-orange-700",
  Critical: "bg-red-100 text-red-700",
};
