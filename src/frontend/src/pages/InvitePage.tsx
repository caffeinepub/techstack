import { Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function InvitePage({ code }: { code: string }) {
  const { actor } = useActor();
  const { login } = useInternetIdentity();
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || !code) return;
    setSubmitting(true);
    try {
      if (actor) {
        await actor.submitRSVP(name.trim(), true, code);
      }
      setSubmitted(true);
      toast.success("You have successfully joined TechStack!");
    } catch {
      toast.error(
        "Failed to redeem invite. The code may be invalid or expired.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-2xl font-bold text-foreground">
            TechStack
          </span>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-xl">
              You've been invited!
            </CardTitle>
            <p className="text-muted-foreground text-sm">
              Enter your name to join the team.
            </p>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div className="text-center py-4">
                <p className="text-foreground font-medium mb-2">
                  Welcome to TechStack, {name}!
                </p>
                <p className="text-muted-foreground text-sm mb-4">
                  Log in to access your workspace.
                </p>
                <Button onClick={login} className="w-full">
                  Log In with Internet Identity
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Your Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={handleSubmit}
                  disabled={!name.trim() || submitting}
                >
                  {submitting ? "Joining..." : "Join Team"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
        <p className="text-center text-xs text-muted-foreground mt-4">
          Invite code: {code}
        </p>
      </div>
    </div>
  );
}
