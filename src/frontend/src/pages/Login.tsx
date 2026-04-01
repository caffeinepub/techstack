import { BarChart3, Shield, Users, Zap } from "lucide-react";
import { Button } from "../components/ui/button";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function Login() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-sidebar flex flex-col md:flex-row">
      {/* Left panel */}
      <div className="flex-1 flex flex-col justify-center px-8 py-12 md:px-16">
        <div className="max-w-md">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-2xl font-bold text-sidebar-foreground">
              TechStack
            </span>
          </div>
          <h1 className="font-display text-4xl font-bold text-sidebar-foreground mb-4 leading-tight">
            Manage projects.
            <br />
            Lead teams.
            <br />
            Ship faster.
          </h1>
          <p className="text-sidebar-foreground/60 text-lg mb-8">
            A role-based project management platform built for modern
            engineering teams.
          </p>
          <div className="space-y-4">
            {[
              {
                icon: Shield,
                label: "Role-Based Access",
                desc: "5 roles with enforced permissions",
              },
              {
                icon: BarChart3,
                label: "AI-Powered Insights",
                desc: "Smart suggestions from your data",
              },
              {
                icon: Users,
                label: "Team Collaboration",
                desc: "Kanban boards and workload tracking",
              },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-sidebar-accent flex items-center justify-center">
                  <Icon className="w-4 h-4 text-sidebar-foreground/80" />
                </div>
                <div>
                  <p className="text-sidebar-foreground text-sm font-medium">
                    {label}
                  </p>
                  <p className="text-sidebar-foreground/50 text-xs">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center bg-background px-8 py-12">
        <div className="w-full max-w-sm">
          <h2 className="font-display text-2xl font-bold text-foreground mb-2">
            Welcome back
          </h2>
          <p className="text-muted-foreground text-sm mb-8">
            Sign in with Internet Identity to continue.
          </p>
          <Button
            size="lg"
            className="w-full"
            onClick={login}
            disabled={isLoggingIn}
          >
            {isLoggingIn ? "Connecting..." : "Sign in with Internet Identity"}
          </Button>
          <p className="text-center text-xs text-muted-foreground mt-4">
            No account needed — Internet Identity is your secure, passwordless
            login.
          </p>
        </div>
      </div>
    </div>
  );
}
