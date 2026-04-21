/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  FileText, 
  Users, 
  LayoutDashboard, 
  Map, 
  PenTool, 
  Menu, 
  X, 
  LogOut,
  ChevronRight,
  TrendingUp,
  Brain,
  Search,
  Github,
  Award
} from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import StudentDashboard from "./pages/StudentDashboard";
import RecruiterDashboard from "./pages/RecruiterDashboard";

// Placeholder components - will be moved to separate files
const LandingPage = () => (
  <div className="flex flex-col items-center">
    <section className="py-20 px-6 max-w-7xl mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full mb-8">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="text-sm font-medium text-primary">Intelligence v3.1 is live</span>
        </div>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tighter mb-6 bg-gradient-to-br from-foreground to-foreground/50 bg-clip-text text-transparent">
          ResumeAI: The Future of <br /> <span className="text-primary">Intelligent Hiring</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
          Rank talent with precision. Navigate careers with AI-driven insights. 
          The bridge between corporate expectations and academic excellence.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/auth?role=student">
            <Button size="lg" className="rounded-xl px-8 py-6 text-lg cursor-pointer">
              For Students
            </Button>
          </Link>
          <Link to="/auth?role=recruiter">
            <Button size="lg" variant="outline" className="rounded-xl px-8 py-6 text-lg border-2 cursor-pointer">
              For Recruiters
            </Button>
          </Link>
        </div>
      </motion.div>
    </section>

    <section className="py-20 bg-muted/30 w-full border-y border-border/50">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">
        {[
          { icon: Brain, title: "AI-Powered Parsing", desc: "Extract skills and experience with 99% accuracy using advanced LLMs." },
          { icon: Map, title: "Career Roadmaps", desc: "Get personalized learning paths based on your specific skill gaps." },
          { icon: TrendingUp, title: "Bias-Free Ranking", desc: "Objective scoring system focusing purely on merit and performance." }
        ].map((feature, i) => (
          <div key={i} className="p-8 bg-background rounded-3xl border border-border/50 hover:border-primary/50 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform text-primary">
              <feature.icon className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
            <p className="text-muted-foreground">{feature.desc}</p>
          </div>
        ))}
      </div>
    </section>
  </div>
);

const AuthPage = () => {
  const query = new URLSearchParams(useLocation().search);
  const role = query.get("role") || "student";
  const navigate = useNavigate();

  const handleLogin = (provider: string) => {
    toast.info(`Attempting login with ${provider} (Role: ${role})`);
    // Simulated login
    setTimeout(() => {
      const mockUid = `user_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem("user", JSON.stringify({ uid: mockUid, role, name: "Demo User" }));
      toast.success("Login successful!");
      navigate(role === "recruiter" ? "/recruiter" : "/student");
    }, 1000);
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md p-8 bg-background rounded-3xl border border-border shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent" />
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2">Welcome Back</h2>
          <p className="text-muted-foreground">Access your {role} portal</p>
        </div>
        
        <div className="space-y-4">
          <Button variant="outline" className="w-full py-6 rounded-xl border-2 flex items-center gap-3" onClick={() => handleLogin("Google")}>
            <Search className="w-5 h-5 text-red-500" /> Continue with Google
          </Button>
          <Button variant="outline" className="w-full py-6 rounded-xl border-2 flex items-center gap-3" onClick={() => handleLogin("GitHub")}>
            <Github className="w-5 h-5" /> Continue with GitHub
          </Button>
          
          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or password</span>
            </div>
          </div>
          
          <div className="space-y-4">
            <Button className="w-full rounded-xl py-6" onClick={() => handleLogin("Email")}>
               Sign In with Email
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<{ role: string, name: string } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "/";
  };

  return (
    <Router>
      <div className="min-h-screen bg-background font-sans selection:bg-primary/20">
        <Toaster position="top-center" />
        
        {/* Navigation */}
        <nav className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center group-hover:rotate-12 transition-transform shadow-lg shadow-primary/20">
                <FileText className="text-primary-foreground w-6 h-6" />
              </div>
              <span className="text-xl font-bold tracking-tight">Resume<span className="text-primary">AI</span></span>
            </Link>

            <div className="hidden md:flex items-center gap-6">
              {!user ? (
                <>
                  <Link to="/auth?role=recruiter" className="text-sm font-medium hover:text-primary transition-colors">For Recruiters</Link>
                  <Link to="/auth?role=student">
                    <Button className="rounded-full px-6 cursor-pointer">
                      Sign In
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to={user.role === 'recruiter' ? '/recruiter' : '/student'} className="text-sm font-medium hover:text-primary transition-colors">Dashboard</Link>
                  <Button variant="ghost" size="icon" onClick={logout} className="rounded-xl">
                    <LogOut className="w-5 h-5" />
                  </Button>
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">
                    {user.name[0]}
                  </div>
                </>
              )}
            </div>

            <button className="md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-b border-border bg-background overflow-hidden"
            >
              <div className="p-6 flex flex-col gap-4">
                 <Link to="/auth?role=student" onClick={() => setIsMenuOpen(false)}>Student Portal</Link>
                 <Link to="/auth?role=recruiter" onClick={() => setIsMenuOpen(false)}>Recruiter Portal</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content */}
        <main className="min-h-[calc(100vh-64px)] overflow-hidden">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/student/*" element={<StudentDashboard />} />
            <Route path="/recruiter/*" element={<RecruiterDashboard />} />
          </Routes>
        </main>

        <footer className="py-10 border-t border-border/50 bg-muted/20">
          <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-sm text-muted-foreground">© 2026 ResumeAI. All rights reserved.</div>
            <div className="flex gap-8 text-sm font-medium">
              <a href="#" className="hover:text-primary">Policy</a>
              <a href="#" className="hover:text-primary">Security</a>
              <a href="#" className="hover:text-primary">API</a>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}
