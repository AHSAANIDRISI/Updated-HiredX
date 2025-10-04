import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Building2, Briefcase, UserPlus, UploadCloud, CalendarDays, FileText, Search, Plus, Phone, CheckCircle2, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { DatabaseService } from "@/lib/database";
import { useRoleAccess } from "@/hooks/useRoleAccess";
import type { CreateJobInput } from "@/types/database";

// Mock data
const openRoles = [
  { id: 1, title: "Frontend Developer", skills: ["React","TypeScript","Tailwind"], applicants: 58, interviews: 12, offers: 3, status: "Open" },
  { id: 2, title: "Backend Engineer", skills: ["Node","Postgres","Docker"], applicants: 41, interviews: 9, offers: 2, status: "Open" },
  { id: 3, title: "Data Analyst", skills: ["SQL","Python","Tableau"], applicants: 36, interviews: 7, offers: 1, status: "Screening" },
];

const interviews = [
  { id: 1, candidate: "Aarav Kumar", role: "Frontend Developer", time: "Tue, 11:00 AM", type: "HR" },
  { id: 2, candidate: "Sara Sheikh", role: "Backend Engineer", time: "Tue, 3:00 PM", type: "Tech" },
  { id: 3, candidate: "Neha Rao", role: "Data Analyst", time: "Wed, 10:00 AM", type: "Tech" },
];

export default function RecruiterDashboard() {
  const totals = useMemo(() => {
    const roles = openRoles.length;
    const applicants = openRoles.reduce((s, r) => s + r.applicants, 0);
    const interviewsCount = openRoles.reduce((s, r) => s + r.interviews, 0);
    const offers = openRoles.reduce((s, r) => s + r.offers, 0);
    return { roles, applicants, interviews: interviewsCount, offers };
  }, []);

  const [openPost, setOpenPost] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedJobs, setSelectedJobs] = useState<Set<number>>(new Set());
  const [selectedInterviews, setSelectedInterviews] = useState<Set<number>>(new Set());

  const filtered = useMemo(() => {
    if (!query) return openRoles;
    const q = query.toLowerCase();
    return openRoles.filter((r) => r.title.toLowerCase().includes(q) || r.skills.join(" ").toLowerCase().includes(q));
  }, [query]);

  const bulkDeleteJobs = () => {
    if (selectedJobs.size === 0) return;
    // In a real app, this would call an API to delete the selected jobs
    console.log('Deleting jobs:', Array.from(selectedJobs));
    setSelectedJobs(new Set());
  };

  const bulkDeleteInterviews = () => {
    if (selectedInterviews.size === 0) return;
    // In a real app, this would call an API to delete the selected interviews
    console.log('Deleting interviews:', Array.from(selectedInterviews));
    setSelectedInterviews(new Set());
  };

  const toggleSelectAllJobs = () => {
    if (selectedJobs.size === filtered.length) {
      setSelectedJobs(new Set());
    } else {
      setSelectedJobs(new Set(filtered.map(job => job.id)));
    }
  };

  const toggleSelectAllInterviews = () => {
    if (selectedInterviews.size === interviews.length) {
      setSelectedInterviews(new Set());
    } else {
      setSelectedInterviews(new Set(interviews.map(interview => interview.id)));
    }
  };

  const toggleSelectJob = (id: number) => {
    setSelectedJobs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleSelectInterview = (id: number) => {
    setSelectedInterviews(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const chartData = openRoles.map((r) => ({ role: r.title.split(" ")[0], applicants: r.applicants, interviews: r.interviews, offers: r.offers }));

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 grid gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Recruiter Dashboard</CardTitle>
              <CardDescription>Post jobs, filter candidates, and schedule interviews.</CardDescription>
            </div>
            <div className="flex gap-2">
              {selectedJobs.size > 0 && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete Selected ({selectedJobs.size})
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Selected Jobs</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete {selectedJobs.size} selected job posting(s)? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={bulkDeleteJobs} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <Button onClick={() => setOpenPost(true)}><Plus className="mr-2 h-4 w-4"/> Post Job</Button>
              <Button variant="outline"><UploadCloud className="mr-2 h-4 w-4"/> Import JD</Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-4">
            <KPI icon={Briefcase} label="Open Roles" value={totals.roles.toString()} />
            <KPI icon={UserPlus} label="Applicants" value={totals.applicants.toString()} />
            <KPI icon={CalendarDays} label="Interviews" value={totals.interviews.toString()} />
            <KPI icon={CheckCircle2} label="Offers" value={totals.offers.toString()} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pipeline Overview</CardTitle>
            <CardDescription>Applicants → Interviews → Offers</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ applicants: { label: "Applicants", color: "hsl(var(--primary))" }, interviews: { label: "Interviews", color: "hsl(var(--accent))" }, offers: { label: "Offers", color: "hsl(var(--muted-foreground))" } }}
              className="h-64"
            >
              <BarChart data={chartData}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="role" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="applicants" fill="var(--color-applicants)" radius={4} />
                <Bar dataKey="interviews" fill="var(--color-interviews)" radius={4} />
                <Bar dataKey="offers" fill="var(--color-offers)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Open Roles</CardTitle>
              <CardDescription>Manage your postings</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input className="w-48" placeholder="Search roles or skills" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          </CardHeader>
          <CardContent>
            {filtered.length > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <Checkbox
                  checked={selectedJobs.size === filtered.length && filtered.length > 0}
                  onCheckedChange={toggleSelectAllJobs}
                />
                <span className="text-sm text-muted-foreground">
                  {selectedJobs.size === filtered.length ? 'Deselect all' : 'Select all'} ({filtered.length} jobs)
                </span>
              </div>
            )}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Select</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Key Skills</TableHead>
                  <TableHead>Applicants</TableHead>
                  <TableHead>Interviews</TableHead>
                  <TableHead>Offers</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => (
                  <TableRow key={r.id} className={selectedJobs.has(r.id) ? 'bg-muted/50' : ''}>
                    <TableCell>
                      <Checkbox
                        checked={selectedJobs.has(r.id)}
                        onCheckedChange={() => toggleSelectJob(r.id)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{r.title}</TableCell>
                    <TableCell className="space-x-1">{r.skills.map((s) => (<Badge key={s} variant="secondary" className="mr-1">{s}</Badge>))}</TableCell>
                    <TableCell>{r.applicants}</TableCell>
                    <TableCell>{r.interviews}</TableCell>
                    <TableCell>{r.offers}</TableCell>
                    <TableCell><Badge>{r.status}</Badge></TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm">View</Button>
                      <Button variant="outline" size="sm">Edit</Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive">
                            <Trash2 className="h-4 w-4"/>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Job Posting</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete "{r.title}"? This action cannot be undone and will remove all associated applications.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete Job
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Upcoming Interviews</CardTitle>
              <CardDescription>Today & tomorrow</CardDescription>
            </div>
            {selectedInterviews.size > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Selected ({selectedInterviews.size})
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Selected Interviews</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete {selectedInterviews.size} selected interview(s)? This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={bulkDeleteInterviews} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </CardHeader>
          <CardContent className="space-y-3">
            {interviews.length > 0 && (
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={selectedInterviews.size === interviews.length && interviews.length > 0}
                  onCheckedChange={toggleSelectAllInterviews}
                />
                <span className="text-sm text-muted-foreground">
                  {selectedInterviews.size === interviews.length ? 'Deselect all' : 'Select all'} ({interviews.length} interviews)
                </span>
              </div>
            )}
            <div className="grid gap-3">
              {interviews.map((i) => (
                <div key={i.id} className={`flex items-center justify-between rounded-lg border p-4 ${selectedInterviews.has(i.id) ? 'bg-muted/50 ring-2 ring-primary' : ''}`}>
                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={selectedInterviews.has(i.id)}
                      onCheckedChange={() => toggleSelectInterview(i.id)}
                    />
                    <Phone className="h-5 w-5 text-primary" />
                    <div>
                      <div className="font-medium">{i.candidate} • {i.role}</div>
                      <div className="text-sm text-muted-foreground">{i.type} • {i.time}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">Join</Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-4 w-4"/>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Cancel Interview</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to cancel the interview with {i.candidate} for {i.role}? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Cancel Interview
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Links</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Link to="/job-fair" className="text-primary hover:underline">Virtual Job Fair</Link>
            <Link to="/messaging" className="text-primary hover:underline">Open Messaging</Link>
            <Link to="/resources" className="text-primary hover:underline">Resources</Link>
          </CardContent>
        </Card>
      </div>

      <PostJobDialog open={openPost} onOpenChange={setOpenPost} />
    </div>
  );
}

function KPI({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">{label}</div>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}

function PostJobDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { roleData } = useRoleAccess();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [skills, setSkills] = useState("");
  const [ctc, setCtc] = useState("");
  const [location, setLocation] = useState("");
  const [desc, setDesc] = useState("");

  const handleSubmit = async () => {
    if (!roleData?.id || !title || !desc) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      // Parse salary range
      const salaryParts = ctc.split('-');
      const salaryMin = salaryParts[0] ? parseInt(salaryParts[0].replace(/[^0-9]/g, '')) * 100000 : null;
      const salaryMax = salaryParts[1] ? parseInt(salaryParts[1].replace(/[^0-9]/g, '')) * 100000 : null;

      const jobData: CreateJobInput = {
         title: title,
         description: desc,
         requirements: skills,
         responsibilities: desc,
         job_type: 'full-time',
         experience_level: 'entry',
         min_experience: 0,
         currency: 'INR',
         salary_min: salaryMin,
         salary_max: salaryMax,
         location: location,
         remote_allowed: location.toLowerCase().includes('remote'),
         skills_required: skills.split(',').map(s => s.trim()),
         application_deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
         recruiter_id: roleData.id
       };

      const result = await DatabaseService.createJob(jobData);
      if (result) {
        alert('Job posted successfully!');
        setTitle('');
        setSkills('');
        setCtc('');
        setLocation('');
        setDesc('');
        onOpenChange(false);
      }
    } catch (error) {
      console.error('Error posting job:', error);
      alert('Failed to post job. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Post New Job</DialogTitle>
          <DialogDescription>Create a new job posting for your company</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="t">Job Title *</Label>
              <Input id="t" placeholder="e.g. Software Engineer" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skills">Required Skills</Label>
              <Input id="skills" placeholder="e.g. React, Node.js, Python" value={skills} onChange={(e) => setSkills(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ctc">CTC Range (LPA)</Label>
              <Input id="ctc" placeholder="e.g. 8-12" value={ctc} onChange={(e) => setCtc(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="loc">Location</Label>
              <Input id="loc" placeholder="e.g. Bangalore, Remote" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="d">Job Description *</Label>
            <Textarea id="d" placeholder="Describe the role, responsibilities, and requirements..." className="min-h-[100px]" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Publishing...' : 'Publish Job'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
