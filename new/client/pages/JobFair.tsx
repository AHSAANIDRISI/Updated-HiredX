import { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CalendarDays, MessageCircle as Chat, MapPin, Briefcase, Plus } from "lucide-react";
import JobsOnlyDatabaseService from "@/lib/jobs-only-database";
import { useRoleAccess } from "@/hooks/useRoleAccess";
import { toast } from "@/hooks/use-toast";
import type { Job } from "../../types/jobs-only";

interface Booth {
  id: number;
  name: string;
  about: string;
  roles: string[];
  location: string;
  logo: string;
}

const boothsSeed: Booth[] = [
  {
    id: 1,
    name: "TechNova",
    about: "Building AI-first products for the modern web.",
    roles: ["SDE I", "Frontend"],
    location: "Remote",
    logo: "/placeholder.svg",
  },
  {
    id: 2,
    name: "Acme Corp",
    about: "Fintech infrastructure at scale.",
    roles: ["Backend", "Platform"],
    location: "Bangalore",
    logo: "/placeholder.svg",
  },
  {
    id: 3,
    name: "BlueSky",
    about: "Analytics and data tools for enterprises.",
    roles: ["Data Analyst", "Fullstack"],
    location: "Hyderabad",
    logo: "/placeholder.svg",
  },
];

export default function JobFair() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<string | undefined>();
  const [location, setLocation] = useState<string | undefined>();
  const [rsvp, setRsvp] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openPost, setOpenPost] = useState(false);
  const { roleData } = useRoleAccess();

  // Fetch jobs from database
  useEffect(() => {
    const fetchJobs = async () => {
      try {
         setLoading(true);
         console.log('🔍 Fetching jobs from database...');
         const jobsResponse = await JobsOnlyDatabaseService.getJobs(1, 50); // Get first 50 jobs
         console.log('📊 Jobs response:', jobsResponse);
         console.log('📋 Jobs data:', jobsResponse.data);
         setJobs(jobsResponse.data || []);
         setError(null);
      } catch (err) {
        console.error('❌ Error fetching jobs:', err);
        setError('Failed to load jobs');
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
    
    // Set up polling to refresh jobs every 30 seconds
    const interval = setInterval(fetchJobs, 30000);
    return () => clearInterval(interval);
  }, []);

  // Convert jobs to booth format for display
   const jobsAsBooths: Booth[] = jobs.map((job, index) => ({
      id: index + 1000, // Use index + offset to avoid conflicts with mock data
      name: job.company?.name || 'Company',
      location: job.location || 'Not specified',
      about: job.description,
      roles: [job.title],
      logo: job.company?.logo_url || '/placeholder-logo.png'
    }));

  console.log('🏢 Jobs as booths:', jobsAsBooths);
  console.log('📊 Total jobs from DB:', jobs.length);
  console.log('🎪 Mock booths:', boothsSeed.length);

  // Combine real jobs with mock data for now (you can remove boothsSeed later)
  const allBooths = [...jobsAsBooths, ...boothsSeed];
  console.log('🎯 All booths combined:', allBooths.length);

  const roles = Array.from(new Set(allBooths.flatMap((b) => b.roles)));
  const locations = Array.from(new Set(allBooths.map((b) => b.location)));

  const booths = useMemo(() => {
    return allBooths.filter((b) => {
      const matchSearch = search
        ? [b.name, b.about, ...b.roles].join(" ").toLowerCase().includes(search.toLowerCase())
        : true;
      const matchRole = role ? b.roles.includes(role) : true;
      const matchLocation = location ? b.location === location : true;
      return matchSearch && matchRole && matchLocation;
    });
  }, [allBooths, search, role, location]);

  return (
    <section className="space-y-4">

      <div className="space-y-4">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Virtual Job Fair</h1>
            <p className="text-muted-foreground">Lobby • Meet companies, chat, and book 1:1 slots</p>
          </div>
          {roleData?.canAccessRole('recruiter') && (
            <Button onClick={() => setOpenPost(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Post Job
            </Button>
          )}
        </header>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Card className="sm:col-span-2 xl:col-span-3">
              <CardContent className="p-6 text-center text-sm text-muted-foreground">Loading booths...</CardContent>
            </Card>
          </div>
        ) : error ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Card className="sm:col-span-2 xl:col-span-3">
              <CardContent className="p-6 text-center text-sm text-destructive">{error}</CardContent>
            </Card>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {booths.map((b) => (
              <BoothCard key={b.id} booth={b} />
            ))}
            {booths.length === 0 && (
              <Card className="sm:col-span-2 xl:col-span-3">
                <CardContent className="p-6 text-center text-sm text-muted-foreground">No booths match your filters.</CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
      
      <PostJobDialog 
        open={openPost} 
        onOpenChange={setOpenPost}
        onJobPosted={() => {
          // Refresh jobs after posting
          const fetchJobs = async () => {
            try {
              setLoading(true);
              const jobsResponse = await JobsOnlyDatabaseService.getJobs(1, 50);
              setJobs(jobsResponse.data || []);
              setError(null);
            } catch (err) {
              console.error('❌ Error fetching jobs:', err);
              setError('Failed to load jobs');
            } finally {
              setLoading(false);
            }
          };
          fetchJobs();
        }}
      />
    </section>
  );
}

function BoothCard({ booth }: { booth: Booth }) {
  return (
    <Card className="overflow-hidden">
      <div className="h-28 w-full bg-secondary">
        <img src={booth.logo} alt={booth.name} className="h-full w-full object-cover" />
      </div>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-md bg-primary/10" />
          <div>
            <CardTitle className="text-lg">{booth.name}</CardTitle>
            <CardDescription className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> {booth.location}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{booth.about}</p>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          {booth.roles.map((r) => (
            <span key={r} className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-1"><Briefcase className="h-3 w-3" /> {r}</span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link to={`/messaging?company=${encodeURIComponent(booth.name)}&companyId=${booth.id}`}>
            <Button variant="outline" className="gap-2 w-full">
              <Chat className="h-4 w-4" /> 
              Start Chat with {booth.name}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function PostJobDialog({ open, onOpenChange, onJobPosted }: { 
  open: boolean; 
  onOpenChange: (v: boolean) => void;
  onJobPosted?: () => void;
}) {
  const { roleData } = useRoleAccess();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [skills, setSkills] = useState("");
  const [ctc, setCtc] = useState("");
  const [location, setLocation] = useState("");
  const [desc, setDesc] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyLogoUrl, setCompanyLogoUrl] = useState("");

  const handleSubmit = async () => {
    if (!title.trim() || !desc.trim() || !companyName.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields (Company Name, Job Title and Description).",
        variant: "destructive",
      });
      return;
    }

    if (!roleData?.canAccessRole('recruiter')) {
      toast({
        title: "Access Denied",
        description: "You need recruiter access to post jobs.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSubmitting(true);

      const jobData = {
         title: title.trim(),
         description: desc.trim(),
         location: location.trim() || null,
         job_type: 'full-time' as const,
         experience_level: 'mid' as const,
         min_experience: 0,
         max_experience: 10,
         salary_min: ctc ? parseInt(ctc.split('-')[0]) * 100000 : null,
         salary_max: ctc ? parseInt(ctc.split('-')[1] || ctc.split('-')[0]) * 100000 : null,
         currency: 'INR' as const,
         skills_required: skills ? skills.split(',').map(s => s.trim()).filter(Boolean) : [],
         remote_allowed: location.toLowerCase().includes('remote'),
         company_name: companyName.trim(),
         company_logo_url: companyLogoUrl.trim() || null
       };

      await JobsOnlyDatabaseService.createJob(jobData);
      
      toast({
        title: "Success!",
        description: "Job posted successfully and is now live in the job fair.",
      });

      // Reset form
      setTitle("");
      setSkills("");
      setCtc("");
      setLocation("");
      setDesc("");
      setCompanyName("");
      setCompanyLogoUrl("");
      
      // Close dialog and refresh jobs
      onOpenChange(false);
      onJobPosted?.();
      
    } catch (error) {
      console.error('Error posting job:', error);
      toast({
        title: "Error",
        description: "Failed to post job. Please try again.",
        variant: "destructive",
      });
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
              <Label htmlFor="companyName">Company Name *</Label>
              <Input 
                id="companyName" 
                placeholder="e.g. TechCorp Inc." 
                value={companyName} 
                onChange={(e) => setCompanyName(e.target.value)} 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="companyLogo">Company Logo URL</Label>
              <Input 
                id="companyLogo" 
                placeholder="e.g. https://example.com/logo.png" 
                value={companyLogoUrl} 
                onChange={(e) => setCompanyLogoUrl(e.target.value)} 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="t">Job Title *</Label>
              <Input 
                id="t" 
                placeholder="e.g. Software Engineer" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="skills">Required Skills</Label>
              <Input 
                id="skills" 
                placeholder="e.g. React, Node.js, Python" 
                value={skills} 
                onChange={(e) => setSkills(e.target.value)} 
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ctc">CTC Range (LPA)</Label>
              <Input 
                id="ctc" 
                placeholder="e.g. 8-12" 
                value={ctc} 
                onChange={(e) => setCtc(e.target.value)} 
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="loc">Location</Label>
              <Input 
                id="loc" 
                placeholder="e.g. Bangalore, Remote" 
                value={location} 
                onChange={(e) => setLocation(e.target.value)} 
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="d">Job Description *</Label>
            <Textarea 
              id="d" 
              placeholder="Describe the role, responsibilities, and requirements..." 
              className="min-h-[100px]" 
              value={desc} 
              onChange={(e) => setDesc(e.target.value)} 
            />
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
