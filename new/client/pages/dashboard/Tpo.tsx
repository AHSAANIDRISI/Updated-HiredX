import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart } from "recharts";
import { FileUp, Building2, UploadCloud, BarChart3, Users, Percent, CalendarDays, FileText, Download, Search, Plus, Shield, Trash2 } from "lucide-react";
import { UploadFileDialog } from "@/components/tpo/UploadFileDialog";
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

// Mock data
const placementsByMonth = [
  { month: "Jan", placed: 12, offers: 15 },
  { month: "Feb", placed: 18, offers: 22 },
  { month: "Mar", placed: 25, offers: 30 },
  { month: "Apr", placed: 20, offers: 28 },
  { month: "May", placed: 34, offers: 41 },
  { month: "Jun", placed: 29, offers: 36 },
];

const activeDrives = [
  { id: 1, company: "Acme Corp", role: "SDE I", ctc: "12 LPA", date: "Sep 12", status: "Applications" },
  { id: 2, company: "TechNova", role: "Frontend Intern", ctc: "30k/mo", date: "Sep 18", status: "Assessment" },
  { id: 3, company: "DataWorks", role: "Data Analyst", ctc: "10 LPA", date: "Sep 22", status: "Interviews" },
];

const cohorts = [
  { name: "CSE 2025", eligible: 210, applied: 178, placed: 96 },
  { name: "IT 2025", eligible: 160, applied: 142, placed: 81 },
  { name: "ECE 2025", eligible: 150, applied: 120, placed: 64 },
];

export default function TPODashboard() {
  const navigate = useNavigate();
  const totals = useMemo(() => {
    const companies = new Set(activeDrives.map((d) => d.company)).size;
    const offers = placementsByMonth.reduce((s, m) => s + m.offers, 0);
    const placed = placementsByMonth.reduce((s, m) => s + m.placed, 0);
    const eligible = cohorts.reduce((s, c) => s + c.eligible, 0);
    return { companies, offers, placed, eligible };
  }, []);

  const [openUpload, setOpenUpload] = useState<null | "notice" | "company" | "alumni" | "resume" | "tips">(null);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 grid gap-6">
        <Card className="border-0 shadow-sm bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
            <div>
              <CardTitle className="text-2xl font-bold text-gray-900">TPO Dashboard</CardTitle>
              <CardDescription className="text-gray-600 mt-1">Cohort stats, pipelines, offers tracking, and reports</CardDescription>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button 
                variant="outline" 
                onClick={() => navigate('/verification-management')}
                className="h-10 px-4 border-blue-200 text-blue-700 hover:bg-blue-50 hover:border-blue-300 font-medium transition-all duration-200"
              >
                <Shield className="mr-2 h-4 w-4"/> 
                Manage Verifications
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => setOpenUpload("notice")}
                className="h-10 px-4 border-green-200 text-green-700 hover:bg-green-50 hover:border-green-300 font-medium transition-all duration-200"
              >
                <UploadCloud className="mr-2 h-4 w-4"/> 
                Upload Notice
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => setOpenUpload("company")}
                className="h-10 px-4 border-purple-200 text-purple-700 hover:bg-purple-50 hover:border-purple-300 font-medium transition-all duration-200"
              >
                <Building2 className="mr-2 h-4 w-4"/> 
                Company Profile
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => setOpenUpload("resume")}
                className="h-10 px-4 border-orange-200 text-orange-700 hover:bg-orange-50 hover:border-orange-300 font-medium transition-all duration-200"
              >
                <FileText className="mr-2 h-4 w-4"/> 
                Resume Template
              </Button>
              
              <Button 
                variant="outline" 
                onClick={() => setOpenUpload("tips")}
                className="h-10 px-4 border-teal-200 text-teal-700 hover:bg-teal-50 hover:border-teal-300 font-medium transition-all duration-200"
              >
                <FileText className="mr-2 h-4 w-4"/> 
                Interview Tips
              </Button>
              
              <Button 
                onClick={() => setOpenUpload("alumni")}
                className="h-10 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
              >
                <FileUp className="mr-2 h-4 w-4"/> 
                Alumni Story
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-4 pt-6">
            <KPI icon={Users} label="Eligible Students" value={totals.eligible.toLocaleString()} color="blue" />
            <KPI icon={Building2} label="Active Companies" value={totals.companies.toString()} color="green" />
            <KPI icon={BarChart3} label="Placed (YTD)" value={totals.placed.toString()} color="purple" />
            <KPI icon={Percent} label="Offers (YTD)" value={totals.offers.toString()} color="orange" />
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-semibold text-gray-900">Placements & Offers (Year)</CardTitle>
            <CardDescription className="text-gray-600">Monthly snapshot</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                placed: {
                  label: "Placed",
                  color: "#3b82f6",
                },
                offers: {
                  label: "Offers",
                  color: "#8b5cf6",
                },
              }}
              className="h-[300px]"
            >
              <BarChart data={placementsByMonth} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <YAxis 
                  tickLine={false} 
                  axisLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }}
                />
                <ChartTooltip 
                  content={<ChartTooltipContent />} 
                  cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                />
                <Bar dataKey="placed" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="offers" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-xl font-semibold text-gray-900">Active / Upcoming Drives</CardTitle>
              <CardDescription className="text-gray-600">Manage company drives and stages</CardDescription>
            </div>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="mr-2 h-4 w-4"/> New Drive
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-gray-100 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50 hover:bg-gray-50">
                    <TableHead className="font-semibold text-gray-700">Company</TableHead>
                    <TableHead className="font-semibold text-gray-700">Role</TableHead>
                    <TableHead className="font-semibold text-gray-700">CTC</TableHead>
                    <TableHead className="font-semibold text-gray-700">Date</TableHead>
                    <TableHead className="font-semibold text-gray-700">Status</TableHead>
                    <TableHead className="text-right font-semibold text-gray-700">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeDrives.map((d) => (
                    <TableRow key={d.id} className="hover:bg-gray-50 transition-colors">
                      <TableCell className="font-medium text-gray-900">{d.company}</TableCell>
                      <TableCell className="text-gray-700">{d.role}</TableCell>
                      <TableCell className="text-gray-700">{d.ctc}</TableCell>
                      <TableCell className="text-gray-700">{d.date}</TableCell>
                      <TableCell>
                        <Badge 
                          variant="secondary" 
                          className="bg-blue-100 text-blue-800 hover:bg-blue-100"
                        >
                          {d.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="outline" size="sm" className="h-8 px-3 text-xs">
                            View
                          </Button>
                          <Button variant="outline" size="sm" className="h-8 px-3 text-xs">
                            Edit
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3 w-3"/>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6">

        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-semibold text-gray-900">Quick Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link 
              to="/resources#interview-tips" 
              className="flex items-center p-3 rounded-lg border border-gray-100 hover:bg-gray-50 hover:border-gray-200 transition-all group"
            >
              <FileText className="h-4 w-4 text-gray-400 group-hover:text-blue-600 mr-3"/>
              <span className="text-gray-700 group-hover:text-blue-600 font-medium">Manage Interview Tips</span>
            </Link>
            <Link 
              to="/resources#company-profiles" 
              className="flex items-center p-3 rounded-lg border border-gray-100 hover:bg-gray-50 hover:border-gray-200 transition-all group"
            >
              <Building2 className="h-4 w-4 text-gray-400 group-hover:text-blue-600 mr-3"/>
              <span className="text-gray-700 group-hover:text-blue-600 font-medium">Manage Company Profiles</span>
            </Link>
            <Link 
              to="/resources#alumni-stories" 
              className="flex items-center p-3 rounded-lg border border-gray-100 hover:bg-gray-50 hover:border-gray-200 transition-all group"
            >
              <Users className="h-4 w-4 text-gray-400 group-hover:text-blue-600 mr-3"/>
              <span className="text-gray-700 group-hover:text-blue-600 font-medium">Manage Alumni Stories</span>
            </Link>
          </CardContent>
        </Card>
      </div>

      <UploadDialog open={openUpload === "notice"} onOpenChange={() => setOpenUpload(null)} title="Upload Notice"/>
      <UploadDialog open={openUpload === "company"} onOpenChange={() => setOpenUpload(null)} title="Company Profile"/>
      <UploadFileDialog open={openUpload === "resume"} onOpenChange={() => setOpenUpload(null)} title="Resume Template" accept=".pdf,.doc,.docx" help="Upload PDF or DOCX resume templates for students." />
      <UploadFileDialog open={openUpload === "tips"} onOpenChange={() => setOpenUpload(null)} title="Interview Tips" accept=".pdf,.doc,.docx,.txt,.md" help="Upload interview tips or guides." />
      <UploadDialog open={openUpload === "alumni"} onOpenChange={() => setOpenUpload(null)} title="Alumni Story"/>
    </div>
  );
}

function KPI({ icon: Icon, label, value, color }: { icon: any; label: string; value: string; color?: string }) {
  const colorClasses = {
    blue: "bg-blue-50 border-blue-200 text-blue-600",
    green: "bg-green-50 border-green-200 text-green-600",
    purple: "bg-purple-50 border-purple-200 text-purple-600",
    orange: "bg-orange-50 border-orange-200 text-orange-600"
  };
  
  const iconColorClasses = {
    blue: "text-blue-500",
    green: "text-green-500",
    purple: "text-purple-500",
    orange: "text-orange-500"
  };
  
  return (
    <div className={`p-4 rounded-lg border ${color ? colorClasses[color as keyof typeof colorClasses] : 'bg-gray-50 border-gray-200'}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <Icon className={`h-8 w-8 ${color ? iconColorClasses[color as keyof typeof iconColorClasses] : 'text-gray-400'}`} />
      </div>
    </div>
  );
}

function UploadDialog({ open, onOpenChange, title }: { open: boolean; onOpenChange: () => void; title: string }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Provide details and submit to make it available to students.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div>
            <Label htmlFor="n">Title</Label>
            <Input id="n" placeholder="e.g. Placement Notice - TechNova" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="d">Description</Label>
            <Textarea id="d" placeholder="Short description" value={desc} onChange={(e) => setDesc(e.target.value)} />
          </div>
          <div className="text-right">
            <Button onClick={onOpenChange}>Submit</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
