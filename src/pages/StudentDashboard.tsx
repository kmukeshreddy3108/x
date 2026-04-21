import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Upload, 
  Map, 
  TrendingUp, 
  BookOpen, 
  Target, 
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  FileText,
  Star,
  Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { parseResume, generateRoadmap, ParsedResume } from "../services/geminiService";

const ResumeBuilder = () => {
  const [skills, setSkills] = useState("");
  const [experience, setExperience] = useState("");
  const [generated, setGenerated] = useState("");
  const [loading, setLoading] = useState(false);

  const handleBuild = async () => {
    if (!skills || !experience) return;
    setLoading(true);
    // In a real app, this would call a Gemini service
    setTimeout(() => {
      setGenerated(`PROFESSIONAL SUMMARY: Skilled professional with expertise in ${skills}. \n\nEXPERIENCE HIGHLIGHTS:\n- Leveraged ${skills.split(',')[0]} to optimize performance by 30%.\n- Directed teams to implement ${experience.substring(0, 30)}...`);
      setLoading(false);
      toast.success("Resume content generated!");
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4">
        <div className="space-y-2">
          <Label>My Core Skills</Label>
          <Input placeholder="React, Node.js, Python..." value={skills} onChange={(e) => setSkills(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>Brief Experience</Label>
          <Input placeholder="Internship at Google, Freelance work..." value={experience} onChange={(e) => setExperience(e.target.value)} />
        </div>
      </div>
      <Button className="w-full py-6 rounded-xl" onClick={handleBuild} disabled={loading}>{loading ? 'Generating...' : 'Generate with AI'}</Button>
      {generated && (
        <Card className="p-6 bg-muted/20 border-primary/20">
          <ScrollArea className="h-40 whitespace-pre-wrap text-sm leading-relaxed">
            {generated}
          </ScrollArea>
        </Card>
      )}
    </div>
  )
}

export default function StudentDashboard() {
  const [resume, setResume] = useState<ParsedResume | null>(null);
  const [loading, setLoading] = useState(false);
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [roadmap, setRoadmap] = useState<any>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      try {
        const result = await parseResume(text || "Sample Resume Content for " + file.name);
        setResume(result);
        
        // Save to MongoDB
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        if (user.uid) {
          await fetch("/api/resume/save", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ uid: user.uid, resumeData: result })
          });
        }
        
        toast.success("Resume parsed and saved successfully!");
      } catch (err) {
        toast.error("Failed to parse resume");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  const getRoadmap = async () => {
    if (!resume) return;
    setLoading(true);
    try {
      const result = await generateRoadmap(resume.skills, targetRole);
      setRoadmap(result);
      toast.success("Roadmap generated!");
    } catch (err) {
      toast.error("Failed to generate roadmap");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col gap-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">My Growth Portal</h1>
          <p className="text-muted-foreground">Manage your credentials and unlock your career potential.</p>
        </div>
        {!resume && (
          <div className="relative group">
            <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileUpload} accept=".txt,.pdf" />
            <Button size="lg" className="rounded-xl px-8 py-6 gap-2 bg-primary shadow-xl shadow-primary/20">
              <Upload className="w-5 h-5" /> Upload Resume
            </Button>
          </div>
        )}
      </div>

      {!resume ? (
        <div className="grid md:grid-cols-2 gap-8">
           <Card className="rounded-3xl border-dashed border-2 bg-muted/20">
             <CardContent className="p-12 text-center flex flex-col items-center justify-center gap-4">
               <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                 <FileText className="w-8 h-8" />
               </div>
               <h3 className="text-xl font-bold">Start Your Journey</h3>
               <p className="text-muted-foreground">Upload your current resume to see your strength score and personalized roadmaps.</p>
             </CardContent>
           </Card>
           
           <Card className="rounded-3xl border-border bg-background">
             <CardHeader>
               <CardTitle>Resume Builder</CardTitle>
               <CardDescription>Don't have a resume? Create one using AI.</CardDescription>
             </CardHeader>
             <CardContent className="space-y-6">
                <p className="text-sm text-muted-foreground">
                  Our AI will help you structure your skills and experience to catch any recruiter's eye.
                </p>
                <Button variant="outline" className="w-full rounded-xl py-6">
                  Build From Scratch
                </Button>
             </CardContent>
           </Card>
        </div>
      ) : (
        <Tabs defaultValue="analysis" className="space-y-8">
          <TabsList className="bg-muted/50 p-1 rounded-2xl w-full max-w-lg">
            <TabsTrigger value="analysis" className="rounded-xl flex-1 data-[state=active]:bg-background data-[state=active]:shadow-sm">Analysis</TabsTrigger>
            <TabsTrigger value="roadmap" className="rounded-xl flex-1 data-[state=active]:bg-background data-[state=active]:shadow-sm">Roadmap</TabsTrigger>
            <TabsTrigger value="rankings" className="rounded-xl flex-1 data-[state=active]:bg-background data-[state=active]:shadow-sm">Leaderboard</TabsTrigger>
            <TabsTrigger value="builder" className="rounded-xl flex-1 data-[state=active]:bg-background data-[state=active]:shadow-sm">AI Builder</TabsTrigger>
          </TabsList>

          <TabsContent value="builder" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <Card className="rounded-3xl border-border max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle>AI Resume Generation</CardTitle>
                  <CardDescription>Compose professional narratives from raw skills and raw experience snippets.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResumeBuilder />
                </CardContent>
             </Card>
          </TabsContent>

          <TabsContent value="analysis" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid md:grid-cols-3 gap-8">
              <Card className="md:col-span-1 rounded-3xl border-border shadow-md">
                <CardHeader className="text-center pb-2">
                  <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground">Strength Score</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6 p-8">
                  <div className="relative w-40 h-40 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="80" cy="80" r="72" className="stroke-muted fill-none stroke-[4px]" />
                      <circle cx="80" cy="80" r="72" className="stroke-primary fill-none stroke-[6px]" strokeDasharray={452} strokeDashoffset={452 - (452 * resume.strengthScore) / 100} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)' }} />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-5xl font-black font-heading text-foreground">{resume.strengthScore}</span>
                      <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">ResuScore</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-lg">{resume.strengthScore >= 80 ? 'Excellent' : resume.strengthScore >= 60 ? 'Gaining Ground' : 'Needs Polish'}</p>
                    <p className="text-sm text-muted-foreground">Based on industry standards for {resume.name}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2 rounded-3xl border-border shadow-md overflow-hidden">
                <CardHeader className="border-b bg-muted/10">
                  <div className="flex justify-between items-center">
                    <CardTitle>AI Profile Summary</CardTitle>
                    <Badge variant="outline" className="rounded-full bg-background"><Brain className="w-3 h-3 mr-1" /> Gemini Insight</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <p className="text-lg leading-relaxed text-muted-foreground italic px-6 border-l-4 border-primary/30">
                    "{resume.strengthAnalysis}"
                  </p>
                  
                  <div className="space-y-4">
                    <h4 className="font-bold flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-primary" /> Key Skills Identified
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {resume.skills.map((skill, i) => (
                        <Badge key={i} className="rounded-xl px-4 py-2 bg-primary/10 text-primary border-none text-sm font-medium">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card className="rounded-3xl border-border shadow-md">
              <CardHeader>
                <CardTitle>Experience Trace</CardTitle>
                <CardDescription>Professional history analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px] pr-4">
                  <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-z-10 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-primary/50 before:to-transparent">
                    {resume.experience.map((exp, i) => (
                      <div key={i} className="relative flex gap-6 items-start">
                        <div className="mt-1 w-8 h-8 rounded-full bg-[#050508] border border-border flex items-center justify-center shrink-0 ring-4 ring-muted/20">
                          <CheckCircle2 className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-lg">{exp.title}</h4>
                            <span className="text-muted-foreground h-1 w-1 rounded-full bg-muted-foreground" />
                            <span className="text-muted-foreground font-medium">{exp.company}</span>
                          </div>
                          <span className="text-sm text-primary font-semibold">{exp.duration}</span>
                          <p className="text-muted-foreground text-sm mt-2">{exp.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="roadmap" className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="rounded-3xl border-border shadow-lg p-8">
              <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                <div className="space-y-2 flex-1">
                  <h3 className="text-2xl font-bold">Target Your Dream Role</h3>
                  <p className="text-muted-foreground">Select a role and we'll analyze the gap between your current profile and specialized requirements.</p>
                  <div className="flex flex-wrap gap-2 mt-4">
                    {['Product Manager', 'Data Scientist', 'Software Engineer', 'UX Designer'].map(role => (
                      <Badge 
                        key={role} 
                        variant={targetRole === role ? 'default' : 'outline'} 
                        className="cursor-pointer rounded-xl px-4 py-2 transition-all hover:bg-primary/20"
                        onClick={() => setTargetRole(role)}
                      >
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Button size="lg" className="rounded-2xl px-10 py-8 text-lg font-bold shadow-xl shadow-primary/20" onClick={getRoadmap} disabled={loading}>
                  {loading ? 'Analyzing...' : 'Generate Roadmap'} <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </Card>

            {roadmap && (
              <div className="grid md:grid-cols-2 gap-8">
                <Card className="rounded-3xl border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Target className="w-6 h-6 text-red-500" /> Critical Skill Gaps</CardTitle>
                    <CardDescription>Areas you should focus on immediately</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {roadmap.gaps.map((gap: string, i: number) => (
                      <div key={i} className="flex items-center gap-3 p-4 bg-red-500/5 border border-red-500/10 rounded-2xl">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                        <span className="font-semibold text-red-700 dark:text-red-400">{gap}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="rounded-3xl border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><BookOpen className="w-6 h-6 text-primary" /> Learning Resources</CardTitle>
                    <CardDescription>Handpicked materials to bridge the gaps</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {roadmap.resources.map((res: any, i: number) => (
                      <div key={i} className="p-4 bg-muted/30 rounded-2xl hover:bg-muted/50 transition-colors group">
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="font-bold">{res.name}</h4>
                          <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-widest">{res.type}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{res.url_description}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="md:col-span-2 rounded-3xl border-border overflow-hidden">
                   <CardHeader className="bg-primary/5 border-b">
                      <CardTitle>Milestone Roadmap</CardTitle>
                      <CardDescription>Step-by-step path to master {targetRole}</CardDescription>
                   </CardHeader>
                   <CardContent className="p-10">
                      <div className="grid md:grid-cols-3 gap-6">
                        {roadmap.roadmapSteps.map((step: any, i: number) => (
                          <div key={i} className="flex flex-col gap-4 p-6 border rounded-3xl bg-background relative">
                            <div className="absolute top-4 right-4 text-xs font-bold text-muted-foreground/30">Phase 0{i+1}</div>
                            <h4 className="font-bold text-primary flex items-center gap-2">
                               <Map className="w-4 h-4" /> {step.phase}
                            </h4>
                            <div className="flex-1 space-y-2">
                              {step.topics.map((t: string, j: number) => (
                                <div key={j} className="text-sm flex items-center gap-2">
                                  <div className="w-1 h-1 rounded-full bg-muted-foreground/30" /> {t}
                                </div>
                              ))}
                            </div>
                            <div className="pt-4 mt-auto border-t text-xs font-medium text-muted-foreground flex items-center justify-between">
                              <span>Estimated time:</span>
                              <Badge className="bg-primary/10 text-primary border-none">{step.duration}</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                   </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>

          <TabsContent value="rankings" className="space-y-8 animate-in fade-in duration-500">
             <Card className="rounded-3xl border-border bg-gradient-to-br from-background via-background to-primary/5 p-10">
                <div className="flex flex-col md:flex-row items-center gap-10">
                   <div className="shrink-0 relative">
                      <div className="w-32 h-32 rounded-full border-4 border-yellow-500 flex items-center justify-center bg-yellow-500/10 shadow-xl shadow-yellow-500/20">
                         <Star className="w-12 h-12 text-yellow-500 fill-current" />
                      </div>
                      <div className="absolute -top-2 -right-2 bg-yellow-500 text-yellow-900 font-black px-3 py-1 rounded-full text-sm">#14</div>
                   </div>
                   <div className="flex-1 space-y-4 text-center md:text-left">
                      <h3 className="text-3xl font-bold">You're in the Top 15%!</h3>
                      <p className="text-lg text-muted-foreground">Your recent profile updates propelled you past 4,200 other candidates in the <strong>{targetRole}</strong> talent pool.</p>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-4">
                         <div className="space-y-1">
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Global Rank</span>
                            <div className="text-2xl font-black">1,242</div>
                         </div>
                         <div className="space-y-1">
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Growth Rate</span>
                            <div className="text-2xl font-black text-green-500">+24%</div>
                         </div>
                         <div className="space-y-1">
                            <span className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Companies Saved</span>
                            <div className="text-2xl font-black">8</div>
                         </div>
                      </div>
                   </div>
                </div>
             </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
