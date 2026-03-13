import React, { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/use-auth";
import { Button, Input } from "@/components/ui-elements";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login, isAuthenticated } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  React.useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    login.mutate(
      { data: { username, password } },
      {
        onError: (err: any) => {
          setError(err.message || "Invalid credentials");
        },
      }
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden px-4">
      {/* Background Image */}
      <img 
        src={`${import.meta.env.BASE_URL}images/login-bg.png`} 
        alt="Background" 
        className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-multiply"
      />
      
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md glass-panel rounded-[2rem] p-8 sm:p-12 relative z-10"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-white to-orange-50 shadow-xl shadow-orange-100 mb-6 border border-white">
            <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-12 h-12" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Log in to manage your kitchen duties.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Username"
            placeholder="e.g. alice"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <Input
            type="password"
            label="Password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            error={error}
          />

          <Button 
            type="submit" 
            className="w-full mt-2" 
            size="lg"
            isLoading={login.isPending}
          >
            Sign In
          </Button>
        </form>

        <div className="mt-10 pt-6 border-t border-black/5 text-center">
          <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-3">Demo Credentials</p>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="px-3 py-1 bg-black/5 rounded-full text-xs font-mono text-foreground/80">admin / admin123</span>
            <span className="px-3 py-1 bg-black/5 rounded-full text-xs font-mono text-foreground/80">alice / password</span>
            <span className="px-3 py-1 bg-black/5 rounded-full text-xs font-mono text-foreground/80">bob / password</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
