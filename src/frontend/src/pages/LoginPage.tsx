import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { Briefcase, GraduationCap, Shield, Trello } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { AppRole } from "../types";

interface LoginPageProps {
  onRoleSelected?: (role: AppRole) => void;
}

const ROLES: {
  role: AppRole;
  label: string;
  desc: string;
  icon: React.ElementType;
  color: string;
}[] = [
  {
    role: "admin",
    label: "Admin",
    desc: "Create teams, assign projects, manage members",
    icon: Shield,
    color: "border-red-200 hover:border-red-400 hover:bg-red-50",
  },
  {
    role: "member",
    label: "Member",
    desc: "Create tasks, assign work to interns",
    icon: Briefcase,
    color: "border-blue-200 hover:border-blue-400 hover:bg-blue-50",
  },
  {
    role: "intern",
    label: "Intern",
    desc: "View assigned tasks, complete checklists",
    icon: GraduationCap,
    color: "border-gray-200 hover:border-gray-400 hover:bg-gray-50",
  },
];

export function LoginPage({ onRoleSelected }: LoginPageProps) {
  const { login, isLoggingIn, identity } = useInternetIdentity();
  const [step, setStep] = useState<"auth" | "role">("auth");

  const handleLogin = async () => {
    await login();
    setStep("role");
  };

  // If already authenticated, show role selection
  const showRolePicker = identity && (step === "role" || step === "auth");

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="bg-card border border-border rounded-2xl shadow-xl p-8 space-y-6">
          {/* Logo */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 mb-2">
              <Trello className="w-7 h-7 text-primary" />
            </div>
            <h1 className="font-display font-bold text-2xl text-foreground">
              TaskFlow Pro
            </h1>
            <p className="text-sm text-muted-foreground">
              {showRolePicker
                ? "Choose your role to continue"
                : "Organize work with role-based Kanban boards"}
            </p>
          </div>

          {!showRolePicker ? (
            <>
              <div className="space-y-3">
                {ROLES.map(({ label, desc, icon: Icon, color }) => (
                  <div
                    key={label}
                    className={`flex items-center gap-3 rounded-xl border p-3 ${color} transition-colors`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                className="w-full h-11 text-sm font-semibold"
                onClick={handleLogin}
                disabled={isLoggingIn}
                data-ocid="login.primary_button"
              >
                {isLoggingIn
                  ? "Connecting..."
                  : "Sign in with Internet Identity"}
              </Button>

              <p className="text-center text-[11px] text-muted-foreground">
                Secure, decentralized authentication
              </p>
            </>
          ) : (
            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground mb-1">
                Select your role:
              </p>
              {ROLES.map(({ role, label, desc, icon: Icon, color }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => onRoleSelected?.(role)}
                  className={`w-full flex items-center gap-3 rounded-xl border-2 p-4 text-left ${color} transition-all`}
                  data-ocid={`login.role_${role}`}
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
