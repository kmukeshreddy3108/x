import { useState } from "react";
import { motion } from "motion/react";
import { 
  Users, 
  Briefcase, 
  Plus, 
  Search, 
  ChevronRight,
  Filter,
  BarChart3,
  CheckCircle2,
  Clock,
  MoreVertical,
  Mail,
  ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const MOCK_JOBS = [
  { id: "job1", title: "Senior Software Engineer", applicants: 45, date: "2 days ago", status: "Active" },
  { id: "job2", title: "Product Marketing Manager", applicants: 12, date: "5 days ago", status: "Active" },
  { id: "job3", title: "Junior UX Designer", applicants: 89, date: "1 week ago", status: "Paused" },
];

const MOCK_CANDIDATES = [
  { 
    name: "Aarav Sharma", 
    role: "Fullstack Developer", 
    score: 94, 
    match: "High", 
    skills: ["React", "TypeScript", "Node.js", "MongoDB"],
    institution: "IIT Bombay"
  },
  { 
    name: "Elena Rodriguez", 
    role: "Frontend Engineer", 
    score: 88, 
    match: "High", 
    skills: ["Vue", "Tailwind", "D3.js"],
    institution: "Stanford University"
  },
  { 
    name: "James Chen", 
    role: "Backend Engineer", 
    score: 72, 
    match: "Medium", 
    skills: ["Python", "AWS", "Docker"],
    institution: "MIT"
  },
  { 
    name: "Sophia Muller", 
    role: "Data Specialist", 
    score: 65, 
    match: "Fair", 
    skills: ["SQL", "Tableau", "Python"],
    institution: "Oxford University"
  }
];

export default function RecruiterDashboard() {
  const [activeJob, setActiveJob] = useState(MOCK_JOBS[0]);
  const [jobs, setJobs] = useState(MOCK_JOBS);

  const handlePostJob = async () => {
    const title = prompt("Enter Job Title:", "Software Engineer");
    if (!title) return;

    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: "A professional role requirement...",
          postedBy: user.uid || "rec_demo",
          skillsRequired: ["React", "Node.js"]
        })
      });
      const newJob = await res.json();
      setJobs([...jobs, newJob]);
      toast.success("Job posted successfully!");
    } catch (err) {
      toast.error("Failed to post job");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col gap-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">Talent Acquisition</h1>
          <p className="text-muted-foreground">Manage job postings and evaluate AI-ranked candidate pools.</p>
        </div>
        <Button size="lg" className="rounded-xl px-8 py-6 gap-2 bg-primary shadow-xl shadow-primary/20" onClick={handlePostJob}>
          <Plus className="w-5 h-5" /> Post New Job
        </Button>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Left Sidebar: Job List */}
        <div className="lg:col-span-1 flex flex-col gap-6">
           <div className="bg-muted/30 p-4 rounded-2xl space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                <Briefcase className="w-4 h-4" /> Active Postings
              </h3>
              <div className="space-y-2">
                 {jobs.map((job: any) => (
                   <div 
                    key={job._id || job.id} 
                    className={`p-4 rounded-xl cursor-pointer transition-all border-l-4 ${(activeJob as any)._id === job._id || (activeJob as any).id === job.id ? 'bg-[#151620] border-primary shadow-lg ring-1 ring-white/5' : 'hover:bg-muted/10 border-transparent text-muted-foreground'}`}
                    onClick={() => setActiveJob(job)}
                   >
                     <p className="font-bold text-sm truncate">{job.title}</p>
                     <div className="flex justify-between items-center mt-2 text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest leading-none">
                        <span>{job.applicants || 0} APPLICANTS</span>
                        <div className={`w-1.5 h-1.5 rounded-full ${job.status === 'Active' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-amber-500'}`} />
                     </div>
                   </div>
                 ))}
              </div>
           </div>

           <Card className="rounded-2xl border-border bg-primary/5">
             <CardContent className="p-6 text-center space-y-4">
               <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto text-primary">
                 <BarChart3 className="w-6 h-6" />
               </div>
               <div className="space-y-1">
                 <p className="text-2xl font-black">2.4k</p>
                 <p className="text-[10px] uppercase font-bold text-muted-foreground">Resume Flow Today</p>
               </div>
             </CardContent>
           </Card>
        </div>

        {/* Main Content: Applicant Ranking */}
        <div className="lg:col-span-3 space-y-8">
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold">{activeJob.title}</h2>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                   <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> Posted {activeJob.date}</span>
                   <Separator orientation="vertical" className="h-4" />
                   <span className="flex items-center gap-1"><Users className="w-4 h-4" /> 45 Total Applications</span>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto">
                <div className="relative flex-1 md:w-64">
                   <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                   <Input placeholder="Search within pool..." className="pl-10 rounded-xl" />
                </div>
                <Button variant="outline" size="icon" className="rounded-xl shrink-0"><Filter className="w-4 h-4" /></Button>
              </div>
           </div>

           <Card className="rounded-3xl border-border overflow-hidden">
              <CardHeader className="bg-muted/10 border-b flex flex-row items-center justify-between">
                <div>
                  <CardTitle>AI Merit Ranking</CardTitle>
                  <CardDescription>Candidates matched against job technical requirements</CardDescription>
                </div>
                <Badge className="bg-primary/20 text-primary border-none">Global Sync Active</Badge>
              </CardHeader>
              <CardContent className="p-0">
                 <ScrollArea className="h-[600px]">
                    <div className="divide-y divide-border">
                       {MOCK_CANDIDATES.map((can, i) => (
                         <div key={i} className="p-8 hover:bg-muted/20 transition-colors group flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                            <div className="flex gap-6 items-start">
                               <div className="relative">
                                  <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center font-bold text-xl group-hover:scale-105 transition-transform overflow-hidden">
                                     <img src={`https://picsum.photos/seed/${can.name}/100/100`} alt={can.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                  </div>
                                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-lg bg-background border flex items-center justify-center scale-90">
                                     <div className="w-4 h-4 rounded-full bg-primary" />
                                  </div>
                               </div>
                               <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                     <h4 className="text-xl font-bold">{can.name}</h4>
                                     <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4 border-primary/30 text-primary">{can.institution}</Badge>
                                  </div>
                                  <p className="text-muted-foreground font-medium">{can.role}</p>
                                  <div className="flex flex-wrap gap-2 mt-2">
                                     {can.skills.map((s, j) => (
                                       <span key={j} className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground/50">{s} {j < can.skills.length - 1 ? '•' : ''}</span>
                                     ))}
                                  </div>
                               </div>
                            </div>
                            
                            <div className="flex flex-row md:flex-col items-center md:items-end gap-6 md:gap-2 w-full md:w-auto">
                               <div className="flex items-center gap-3">
                                  <div className="text-right">
                                     <p className="text-2xl font-black">{can.score}%</p>
                                     <p className="text-[10px] uppercase font-bold text-muted-foreground text-right">{can.match} Match</p>
                                  </div>
                                  <div className="w-1.5 h-12 bg-muted rounded-full overflow-hidden shrink-0">
                                     <div className="bg-primary w-full" style={{ height: `${can.score}%` }} />
                                  </div>
                               </div>
                               
                               <div className="flex gap-2 ml-auto">
                                  <Button size="icon" variant="ghost" className="rounded-xl"><Mail className="w-4 h-4" /></Button>
                                  <Button size="icon" variant="outline" className="rounded-xl"><ExternalLink className="w-4 h-4" /></Button>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger className="rounded-xl p-2 hover:bg-muted/50 cursor-pointer">
                                      <MoreVertical className="w-4 h-4" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="rounded-xl">
                                      <DropdownMenuItem className="text-primary font-bold"><CheckCircle2 className="w-4 h-4 mr-2" /> Shortlist</DropdownMenuItem>
                                      <DropdownMenuItem>View Full Portfolio</DropdownMenuItem>
                                      <Separator className="my-1" />
                                      <DropdownMenuItem className="text-destructive">Reject</DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                               </div>
                            </div>
                         </div>
                       ))}
                    </div>
                 </ScrollArea>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
