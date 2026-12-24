import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuthContext } from "@/context/AuthContext";
import { useEffect } from "react";
import api, { getApiError } from "@/lib/api";
import { Chrome, Github, Facebook } from "lucide-react";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotPassword, setForgotPassword] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user, login, register } = useAuthContext();

  useEffect(() => {
    if (user) navigate("/profile");
  }, [user, navigate]);

  // Handle OAuth callback token in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      const { setAccessToken } = require("@/lib/api");
      setAccessToken(token);
      navigate("/profile");
    }
    const error = params.get("error");
    if (error) toast({ title: "OAuth failed", description: "Please try again.", variant: "destructive" });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (forgotPassword) {
        await api.post("/auth/forgot-password", { email });
        toast({ title: "Check your email", description: "If registered, a reset link has been sent." });
        setForgotPassword(false);
        return;
      }
      if (isLogin) {
        await login(email, password);
        navigate("/profile");
      } else {
        await register(firstName, lastName, email, password);
        toast({ title: "Account created!", description: "Please check your email to verify your account." });
        setIsLogin(true);
      }
    } catch (err) {
      toast({ title: isLogin ? "Login failed" : "Sign up failed", description: getApiError(err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-display text-foreground">
            {forgotPassword ? "Reset Password" : isLogin ? "Sign In" : "Create Account"}
          </CardTitle>
          <CardDescription>
            {forgotPassword
              ? "Enter your email to receive a reset link"
              : isLogin
              ? "Welcome back to RAISE Summit"
              : "Join RAISE Summit"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && !forgotPassword && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            {!forgotPassword && (
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Loading..." : forgotPassword ? "Send Reset Link" : isLogin ? "Sign In" : "Sign Up"}
            </Button>
          </form>

          {!forgotPassword && (
            <>
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or continue with</span></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <a href={`${apiBase}/auth/google`}>
                  <Button variant="outline" className="w-full" type="button"><Chrome className="h-4 w-4" /></Button>
                </a>
                <a href={`${apiBase}/auth/github`}>
                  <Button variant="outline" className="w-full" type="button"><Github className="h-4 w-4" /></Button>
                </a>
                <a href={`${apiBase}/auth/facebook`}>
                  <Button variant="outline" className="w-full" type="button"><Facebook className="h-4 w-4" /></Button>
                </a>
              </div>
            </>
          )}

          <div className="mt-4 text-center text-sm space-y-2">
            {!forgotPassword && (
              <button onClick={() => setForgotPassword(true)} className="text-muted-foreground hover:text-foreground underline block w-full">
                Forgot password?
              </button>
            )}
            <button
              onClick={() => { setForgotPassword(false); setIsLogin(!isLogin); }}
              className="text-muted-foreground hover:text-foreground underline"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
