import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarDays, FileUp, PlayCircle, Search, FileText, ArrowRight, User, Shield, Trash2, MapPin, Clock, Users, Calendar, Building2, Briefcase } from "lucide-react";
import { Link } from "react-router-dom";
import VerificationStatus from "@/components/verification/VerificationStatus";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

const upcoming = [
  {
    title: "Technical Interview",
    company: "TechCorp",
    date: "Tomorrow, 2:00 PM",
    type: "Video Call"
  }
];

const mockApplications = [
  { id: "1", position: "Frontend Developer", company: "TechCorp", status: "pending", appliedDate: "2024-01-15", location: "San Francisco, CA" },
  { id: "2", position: "Backend Engineer", company: "DataFlow", status: "interview", appliedDate: "2024-01-10", location: "Remote" },
  { id: "3", position: "Full Stack Developer", company: "StartupXYZ", status: "rejected", appliedDate: "2024-01-05", location: "New York, NY" },
];

const mockInterviews = [
  { id: "1", position: "Frontend Developer", company: "TechCorp", date: "2024-01-25", time: "10:00 AM", type: "Technical", location: "Video Call" },
  { id: "2", position: "Backend Engineer", company: "DataFlow", date: "2024-01-28", time: "2:00 PM", type: "Behavioral", location: "On-site" },
];

export default function StudentDashboard() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedApplications, setSelectedApplications] = useState<Set<string>>(new Set());
  const [selectedInterviews, setSelectedInterviews] = useState<Set<string>>(new Set());
  const [applications, setApplications] = useState(mockApplications);
  const [interviews, setInterviews] = useState(mockInterviews);

  const filteredApplications = applications.filter(app => 
    app.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredInterviews = interviews.filter(interview => 
    interview.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
    interview.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const deleteApplication = (id: string) => {
    setApplications(prev => prev.filter(app => app.id !== id));
    setSelectedApplications(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
    toast({
      title: "Application withdrawn",
      description: "Your application has been successfully withdrawn.",
    });
  };

  const deleteInterview = (id: string) => {
    setInterviews(prev => prev.filter(interview => interview.id !== id));
    setSelectedInterviews(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
    toast({
      title: "Interview cancelled",
      description: "Your interview has been successfully cancelled.",
    });
  };

  const bulkDeleteApplications = () => {
    if (selectedApplications.size === 0) return;
    setApplications(prev => prev.filter(app => !selectedApplications.has(app.id)));
    toast({
      title: "Applications withdrawn",
      description: `${selectedApplications.size} application(s) withdrawn successfully.`,
    });
    setSelectedApplications(new Set());
  };

  const bulkDeleteInterviews = () => {
    if (selectedInterviews.size === 0) return;
    setInterviews(prev => prev.filter(interview => !selectedInterviews.has(interview.id)));
    toast({
      title: "Interviews cancelled",
      description: `${selectedInterviews.size} interview(s) cancelled successfully.`,
    });
    setSelectedInterviews(new Set());
  };

  const toggleSelectAllApplications = () => {
    if (selectedApplications.size === filteredApplications.length) {
      setSelectedApplications(new Set());
    } else {
      setSelectedApplications(new Set(filteredApplications.map(app => app.id)));
    }
  };

  const toggleSelectAllInterviews = () => {
    if (selectedInterviews.size === filteredInterviews.length) {
      setSelectedInterviews(new Set());
    } else {
      setSelectedInterviews(new Set(filteredInterviews.map(interview => interview.id)));
    }
  };

  const toggleSelectApplication = (id: string) => {
    setSelectedApplications(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleSelectInterview = (id: string) => {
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

  if (activeTab === "dashboard") {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Student Dashboard</h1>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="applications">Applications</TabsTrigger>
              <TabsTrigger value="interviews">Interviews</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks and shortcuts</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <Link to="/jobs" className="group">
                  <div className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                    <Search className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium group-hover:text-primary transition-colors">Browse Jobs</p>
                      <p className="text-sm text-muted-foreground">Find new opportunities</p>
                    </div>
                    <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
                <Link to="/resources" className="group">
                  <div className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors">
                    <FileText className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium group-hover:text-primary transition-colors">Resources</p>
                      <p className="text-sm text-muted-foreground">Resume tips & guides</p>
                    </div>
                    <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
                <div className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
                  <FileUp className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Upload Resume</p>
                    <p className="text-sm text-muted-foreground">Update your profile</p>
                  </div>
                  <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
                  <PlayCircle className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Practice Interview</p>
                    <p className="text-sm text-muted-foreground">Mock interviews</p>
                  </div>
                  <ArrowRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </CardContent>
            </Card>
          </div>
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Completion</CardTitle>
                <CardDescription>Complete your profile to increase visibility</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Profile Strength</span>
                    <span>75%</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Basic info completed</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span>Resume uploaded</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                    <span>Add skills & experience</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 bg-gray-300 rounded-full" />
                    <span>Complete portfolio</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Events</CardTitle>
                <CardDescription>Your scheduled interviews and deadlines</CardDescription>
              </CardHeader>
              <CardContent>
                {upcoming.length > 0 ? (
                  <div className="space-y-3">
                    {upcoming.map((event, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-accent/50">
                        <CalendarDays className="h-4 w-4 text-primary mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{event.title}</p>
                          <p className="text-xs text-muted-foreground">{event.company}</p>
                          <p className="text-xs text-muted-foreground">{event.date}</p>
                          <Badge variant="outline" className="text-xs mt-1">{event.type}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No upcoming events</p>
                )}
              </CardContent>
            </Card>
            <VerificationStatus />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Student Dashboard</h1>
        <div className="flex gap-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="applications">Applications</TabsTrigger>
              <TabsTrigger value="interviews">Interviews</TabsTrigger>
            </TabsList>
          </Tabs>
          {activeTab === "applications" && selectedApplications.size > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Withdraw Selected ({selectedApplications.size})
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Withdraw Selected Applications</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to withdraw {selectedApplications.size} selected application(s)? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={bulkDeleteApplications} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Withdraw
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          {activeTab === "interviews" && selectedInterviews.size > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Cancel Selected ({selectedInterviews.size})
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Cancel Selected Interviews</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to cancel {selectedInterviews.size} selected interview(s)? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={bulkDeleteInterviews} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Cancel Interviews
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Input
          placeholder="Search applications or interviews..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsContent value="applications" className="space-y-4">
          {filteredApplications.length > 0 && (
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectedApplications.size === filteredApplications.length && filteredApplications.length > 0}
                onCheckedChange={toggleSelectAllApplications}
              />
              <span className="text-sm text-muted-foreground">
                {selectedApplications.size === filteredApplications.length ? 'Deselect all' : 'Select all'} ({filteredApplications.length} applications)
              </span>
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredApplications.map((application) => (
              <Card key={application.id} className={`group hover:shadow-md transition-shadow ${selectedApplications.has(application.id) ? 'ring-2 ring-primary' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2">
                      <Checkbox
                        checked={selectedApplications.has(application.id)}
                        onCheckedChange={() => toggleSelectApplication(application.id)}
                        className="mt-1"
                      />
                      <div>
                        <CardTitle className="text-lg">{application.position}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {application.company}
                        </CardDescription>
                      </div>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Withdraw Application</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to withdraw your application for {application.position} at {application.company}? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteApplication(application.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Withdraw
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Status</span>
                      <Badge variant={application.status === 'pending' ? 'secondary' : application.status === 'interview' ? 'default' : 'destructive'}>
                        {application.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Applied</span>
                      <span>{new Date(application.appliedDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {application.location}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="interviews" className="space-y-4">
          {filteredInterviews.length > 0 && (
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectedInterviews.size === filteredInterviews.length && filteredInterviews.length > 0}
                onCheckedChange={toggleSelectAllInterviews}
              />
              <span className="text-sm text-muted-foreground">
                {selectedInterviews.size === filteredInterviews.length ? 'Deselect all' : 'Select all'} ({filteredInterviews.length} interviews)
              </span>
            </div>
          )}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredInterviews.map((interview) => (
              <Card key={interview.id} className={`group hover:shadow-md transition-shadow ${selectedInterviews.has(interview.id) ? 'ring-2 ring-primary' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-2">
                      <Checkbox
                        checked={selectedInterviews.has(interview.id)}
                        onCheckedChange={() => toggleSelectInterview(interview.id)}
                        className="mt-1"
                      />
                      <div>
                        <CardTitle className="text-lg">{interview.position}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <Building2 className="h-3 w-3" />
                          {interview.company}
                        </CardDescription>
                      </div>
                    </div>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Cancel Interview</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to cancel your interview for {interview.position} at {interview.company}? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteInterview(interview.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Cancel Interview
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Date</span>
                      <span>{new Date(interview.date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Time</span>
                      <span>{interview.time}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Type</span>
                      <Badge variant="outline">{interview.type}</Badge>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {interview.location}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Metric({ title, value, helper }: { title: string; value: React.ReactNode; helper?: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {helper && (
          <div className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
            {helper}
          </div>
        )}
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
