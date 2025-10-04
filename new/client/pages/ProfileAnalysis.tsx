import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { aiChat } from "@/lib/ai";

type ProfileForm = {
  name: string;
  degree: string;
  branch: string;
  cgpa: string;
  skills: string; // comma separated
  projects: string; // comma separated
  certifications: string; // comma separated
  dsaSolved: string; // number of problems solved
  internships: string; // count
  targetRoles: string; // comma separated
  github: string;
  linkedin: string;
  resumeUrl: string;
};

function parseList(value: string) {
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function analyze(form: ProfileForm) {
  const cgpa = clamp(parseFloat(form.cgpa) || 0, 0, 10);
  const skills = parseList(form.skills);
  const projects = parseList(form.projects);
  const certs = parseList(form.certifications);
  const dsa = clamp(parseInt(form.dsaSolved) || 0, 0, 1000);
  const internships = clamp(parseInt(form.internships) || 0, 0, 10);

  let score = 0;
  // Core required fields (75% total)
  // 30% CGPA
  score += (cgpa / 10) * 30;
  // 30% Skills (up to 10) - increased weight since it's required
  score += (Math.min(skills.length, 10) / 10) * 30;
  // 15% Projects (up to 5) - reduced but still important
  score += (Math.min(projects.length, 5) / 5) * 15;
  
  // Optional fields (25% total) - bonus points only
  // 10% Certifications (up to 5) - optional bonus
  score += (Math.min(certs.length, 5) / 5) * 10;
  // 10% DSA solved (normalized to 300) - optional bonus
  score += (Math.min(dsa, 300) / 300) * 10;
  // 5% Internships (up to 2) - optional bonus
  score += (Math.min(internships, 2) / 2) * 5;

  score = Math.round(score);

  const suggestions: string[] = [];
  // Critical suggestions for required fields
  if (skills.length < 5) suggestions.push("Add 2–3 more relevant skills to strengthen your profile.");
  if (projects.length < 2) suggestions.push("Complete at least 2 solid projects with README and demo.");
  if (cgpa < 7) suggestions.push("Improve CGPA to 7.0+ to pass more eligibility filters.");
  
  // Optional enhancements (less critical)
  if (!form.github) suggestions.push("Consider adding your GitHub to showcase projects (optional).");
  if (!form.linkedin) suggestions.push("Consider adding your LinkedIn for recruiters (optional).");
  if (dsa < 150) suggestions.push("Consider solving 150+ DSA problems to strengthen fundamentals (optional).");
  if (certs.length === 0) suggestions.push("Consider adding relevant certifications to boost your profile (optional).");
  if (internships === 0) suggestions.push("Consider gaining internship experience when possible (optional).");

  const roles = parseList(form.targetRoles).map((r) => r.toLowerCase());
  const roleMatches: string[] = [];
  const sset = new Set(skills.map((s) => s.toLowerCase()));
  if (sset.has("react") || sset.has("next.js")) roleMatches.push("Frontend Developer");
  if (sset.has("node") || sset.has("express") || sset.has("nestjs")) roleMatches.push("Backend Developer");
  if (sset.has("python") && (sset.has("pandas") || sset.has("sklearn"))) roleMatches.push("Data Analyst");
  if (sset.has("ml") || sset.has("tensorflow") || sset.has("pytorch")) roleMatches.push("ML Engineer");
  if (sset.has("react native") || sset.has("flutter")) roleMatches.push("Mobile Developer");

  // If user indicated target roles, prioritize them
  const recommendedRoles = roles.length ? roles.map((r) => r.replace(/\b\w/g, (m) => m.toUpperCase())) : Array.from(new Set(roleMatches));

  const status = score >= 80 ? "Excellent" : score >= 60 ? "Good" : score >= 40 ? "Average" : "Needs work";

  return { score, suggestions, recommendedRoles, breakdown: { cgpa, skills: skills.length, projects: projects.length, certs: certs.length, dsa, internships } };
}

export default function ProfileAnalysis() {
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    degree: "",
    branch: "",
    cgpa: "",
    skills: "",
    projects: "",
    certifications: "",
    dsaSolved: "",
    internships: "",
    targetRoles: "",
    github: "",
    linkedin: "",
    resumeUrl: "",
  });

  const result = useMemo(() => analyze(form), [form]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const { toast } = useToast();

  const set = (key: keyof ProfileForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // Persist to localStorage so Training page can consume it
  useMemo(() => {
    try {
      localStorage.setItem("hiredx_profile_form", JSON.stringify(form));
      localStorage.setItem("hiredx_profile_result", JSON.stringify(result));
    } catch {}
    return undefined;
  }, [form, result]);

  return (
    <div className="space-y-6">
      <div className="mb-2 text-center">
        <h1 className="text-2xl font-bold md:text-3xl">Student Profile Analysis</h1>
        <p className="text-muted-foreground">Fill the form to get a readiness score and tailored suggestions.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile Form</CardTitle>
            <CardDescription>Provide honest information for accurate suggestions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Jane Doe" value={form.name} onChange={set("name")} />
              </div>
              <div>
                <Label htmlFor="degree">Degree</Label>
                <Input id="degree" placeholder="B.Tech / B.E / M.Sc" value={form.degree} onChange={set("degree")} />
              </div>
              <div>
                <Label htmlFor="branch">Branch</Label>
                <Input id="branch" placeholder="CSE / IT / ECE" value={form.branch} onChange={set("branch")} />
              </div>
              <div>
                <Label htmlFor="cgpa">CGPA (0–10)</Label>
                <Input id="cgpa" type="number" step="0.01" min={0} max={10} placeholder="8.2" value={form.cgpa} onChange={set("cgpa")} />
              </div>
            </div>

            <div>
              <Label htmlFor="skills">Skills (comma separated)</Label>
              <Input id="skills" placeholder="React, Node, SQL, AWS" value={form.skills} onChange={set("skills")} />
            </div>
            <div>
              <Label htmlFor="projects">Projects (comma separated)</Label>
              <Input id="projects" placeholder="E-commerce app, Chatbot, Portfolio" value={form.projects} onChange={set("projects")} />
            </div>
            <div>
              <Label htmlFor="certifications">Certifications (comma separated) <span className="text-muted-foreground">(optional)</span></Label>
              <Input id="certifications" placeholder="AWS CCP, Google Data Analytics" value={form.certifications} onChange={set("certifications")} />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="dsa">DSA Problems Solved <span className="text-muted-foreground">(optional)</span></Label>
                <Input id="dsa" type="number" min={0} placeholder="150" value={form.dsaSolved} onChange={set("dsaSolved")} />
              </div>
              <div>
                <Label htmlFor="internships">Internships (count) <span className="text-muted-foreground">(optional)</span></Label>
                <Input id="internships" type="number" min={0} max={10} placeholder="1" value={form.internships} onChange={set("internships")} />
              </div>
              <div>
                <Label htmlFor="roles">Target Roles</Label>
                <Input id="roles" placeholder="Frontend, Backend, Data Analyst" value={form.targetRoles} onChange={set("targetRoles")} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="github">GitHub URL <span className="text-muted-foreground">(optional)</span></Label>
                <Input id="github" placeholder="https://github.com/username" value={form.github} onChange={set("github")} />
              </div>
              <div>
                <Label htmlFor="linkedin">LinkedIn URL <span className="text-muted-foreground">(optional)</span></Label>
                <Input id="linkedin" placeholder="https://linkedin.com/in/username" value={form.linkedin} onChange={set("linkedin")} />
              </div>
            </div>

            <div>
              <Label htmlFor="resume">Resume URL <span className="text-muted-foreground">(optional)</span></Label>
              <Input id="resume" placeholder="https://.../resume.pdf" value={form.resumeUrl} onChange={set("resumeUrl")} />
            </div>

          </CardContent>
        </Card>

        <Card>
          <CardHeader>
          </CardHeader>
          <CardContent className="space-y-4">




            <div className="pt-2 flex gap-3">
              <Button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Save</Button>
              <Button variant="outline" onClick={() => (window.location.href = "/training")}>Save for Training</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
