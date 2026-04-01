export type AppRole = "admin" | "member" | "intern";

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TeamMember {
  principal: string;
  name: string;
  role: AppRole;
}

export interface Team {
  id: string;
  name: string;
  adminId: string;
  members: TeamMember[];
  boardIds: string[];
  inviteToken: string;
}

// Legacy types kept for backward compat
export type DisplayRole =
  | "Admin"
  | "ProjectManager"
  | "TeamLeader"
  | "TeamMember"
  | "Intern";
export type ProjectStatus = "Active" | "Completed" | "OnHold";
export type TaskStatus = "Todo" | "InProgress" | "Done" | "Blocked";
export type TaskPriority = "Low" | "Medium" | "High" | "Critical";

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
