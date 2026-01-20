import { useState } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [, setLocation] = useLocation();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    await new Promise(resolve => setTimeout(resolve, 300));

    if (email === "gtm@muditastudios.com" && password === "Mudita") {
      login(email);
      setLocation("/");
    } else {
      setError("Invalid email or password");
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      {/* App Title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-semibold tracking-tight mb-2" data-testid="text-app-title">
          Competitor Scraper
        </h1>
        <p className="text-muted-foreground" data-testid="text-subtitle">
          Scrape LinkedIn followers and enrich with contact info
        </p>
      </div>

      {/* Sign-In Card */}
      <Card 
        className={`w-full max-w-md p-8 ${shake ? 'animate-shake' : ''}`}
      >
        <h2 className="text-xl font-semibold mb-1" data-testid="text-welcome">
          Welcome back
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
          Enter your credentials to continue
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
                aria-label="Email address"
                data-testid="input-email"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10"
                required
                aria-label="Password"
                data-testid="input-password"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive text-center" data-testid="text-error">
              {error}
            </p>
          )}

          <Button 
            type="submit" 
            className="w-full"
            disabled={isLoading}
            data-testid="button-sign-in"
          >
            {isLoading ? "Signing in..." : (
              <>
                Sign In
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </form>
      </Card>

      <p className="mt-6 text-sm text-muted-foreground">
        Powered by browser automation
      </p>
    </div>
  );
}
