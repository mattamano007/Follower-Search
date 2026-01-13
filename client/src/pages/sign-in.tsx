import { useState } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Mail, Lock } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import muditaLogo from "@assets/mudita-logo-Dc1-cjiV_1768330743357.jpeg";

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
    <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{ backgroundColor: '#0f0f0f' }}>
      {/* Logo */}
      <img 
        src={muditaLogo} 
        alt="Mudita Venture Studios" 
        className="w-20 h-20 object-contain mb-5"
        data-testid="img-logo"
      />
      
      {/* App Title */}
      <h1 className="text-3xl font-bold mb-3 text-center" data-testid="text-app-title">
        <span className="text-white">Competitor Follower </span>
        <span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">Search</span>
      </h1>
      
      {/* Subtitle */}
      <p className="text-base mb-10 text-center max-w-md" style={{ color: '#9ca3af' }} data-testid="text-subtitle">
        Import follower lists, extract companies, and export clean data
      </p>

      {/* Sign-In Card */}
      <div 
        className={`w-full max-w-md rounded-xl p-10 transition-transform ${shake ? 'animate-shake' : ''}`}
        style={{ 
          backgroundColor: '#1f2937',
          boxShadow: '0 10px 40px rgba(0,0,0,0.3)'
        }}
      >
        <h2 className="text-2xl font-semibold text-white mb-2" data-testid="text-welcome">
          Welcome back
        </h2>
        <p className="text-sm mb-6" style={{ color: '#9ca3af' }}>
          Enter your credentials to access your account
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm" style={{ color: '#d1d5db' }}>
              Email
            </Label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#6b7280' }} />
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-11 h-12 border text-white placeholder:text-gray-500 focus:ring-1 focus:ring-purple-500"
                style={{ 
                  backgroundColor: '#111827',
                  borderColor: '#374151',
                  borderRadius: '8px'
                }}
                required
                aria-label="Email address"
                data-testid="input-email"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm" style={{ color: '#d1d5db' }}>
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#6b7280' }} />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-11 h-12 border text-white placeholder:text-gray-500 focus:ring-1 focus:ring-purple-500"
                style={{ 
                  backgroundColor: '#111827',
                  borderColor: '#374151',
                  borderRadius: '8px'
                }}
                required
                aria-label="Password"
                data-testid="input-password"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-center" style={{ color: '#ef4444' }} data-testid="text-error">
              {error}
            </p>
          )}

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98]"
            style={{ 
              background: 'linear-gradient(to right, #a855f7, #ec4899)',
              borderRadius: '8px'
            }}
            disabled={isLoading}
            data-testid="button-sign-in"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>

          <p className="text-center text-sm" style={{ color: '#9ca3af' }}>
            Don't have an account?{" "}
            <span 
              className="cursor-not-allowed opacity-50" 
              style={{ color: '#3b82f6' }}
            >
              Sign up
            </span>
          </p>
        </form>
      </div>
    </div>
  );
}
