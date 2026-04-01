import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRole } from "@/context/RoleContext";
import { ROLE_COLORS, ROLE_LABELS } from "@/lib/permissions";
import { navigate } from "@/lib/router";
import { ChevronDown, LogOut, Settings, Users } from "lucide-react";

interface NavbarProps {
  userName: string;
  onLogout: () => void;
  boardTitle?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}

export function Navbar({
  userName,
  onLogout,
  boardTitle,
  onBack,
  rightSlot,
}: NavbarProps) {
  const { role } = useRole();
  const displayName = userName || "User";
  const roleLabel = ROLE_LABELS[role];
  const roleColor = ROLE_COLORS[role];

  return (
    <header className="sticky top-0 z-40 w-full bg-card/90 backdrop-blur-sm border-b border-border">
      <div className="flex items-center gap-3 px-4 h-14">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="text-muted-foreground">←</span>
            <span className="font-display font-bold text-foreground">
              TaskFlow Pro
            </span>
          </button>
        ) : (
          <span className="font-display font-bold text-foreground text-lg">
            TaskFlow Pro
          </span>
        )}

        {boardTitle && (
          <>
            <span className="text-muted-foreground">/</span>
            <span className="font-semibold text-foreground text-sm truncate max-w-[200px]">
              {boardTitle}
            </span>
          </>
        )}

        <div className="flex-1" />

        {rightSlot}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2 h-8">
              <div className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">
                {(displayName[0] ?? "U").toUpperCase()}
              </div>
              <span className="text-sm font-medium max-w-[100px] truncate hidden sm:block">
                {displayName}
              </span>
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${roleColor}`}
              >
                {roleLabel}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {role === "admin" && (
              <DropdownMenuItem onClick={() => navigate("/team")}>
                <Users className="w-3.5 h-3.5 mr-2" /> Team Management
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => navigate("/")}>
              <Settings className="w-3.5 h-3.5 mr-2" /> My Boards
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                for (const k of Object.keys(localStorage).filter((key) =>
                  key.startsWith("taskflow_role_"),
                )) {
                  localStorage.removeItem(k);
                }
                onLogout();
              }}
              className="text-destructive"
            >
              <LogOut className="w-3.5 h-3.5 mr-2" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
