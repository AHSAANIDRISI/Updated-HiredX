import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useRoleAccess } from "@/hooks/useRoleAccess";

type PdfTemplate = { id: number; name: string; dataUrl: string; uploadedAt: string };
const TPL_STORAGE_KEY = "hiredx_pdf_templates";

function loadPdfTemplates(): PdfTemplate[] {
  try {
    const raw = localStorage.getItem(TPL_STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function savePdfTemplates(list: PdfTemplate[]) {
  try { localStorage.setItem(TPL_STORAGE_KEY, JSON.stringify(list)); } catch {}
}

const tipsSeed = [
  { id: 1, title: "Ace the STAR Method", summary: "Structure answers with Situation, Task, Action, Result for clarity." },
  { id: 2, title: "Behavioral vs. Technical", summary: "Balance examples from projects, internships, and core CS topics." },
  { id: 3, title: "Ask Great Questions", summary: "Demonstrate curiosity about team, roadmap, and expectations." },
];

const companiesSeed = [
  { id: 1, name: "TechNova", roles: ["SDE I", "Frontend"], location: "Remote", logo: "/placeholder.svg" },
  { id: 2, name: "Acme Corp", roles: ["Backend", "Data"], location: "Bangalore", logo: "/placeholder.svg" },
  { id: 3, name: "BlueSky", roles: ["Fullstack"], location: "Hyderabad", logo: "/placeholder.svg" },
];

const alumniSeed = [
  { id: 1, name: "Aditi Sharma", batch: "CSE '24", role: "SDE I @ Acme", avatar: "", quote: "Mock interviews built confidence for onsite." },
  { id: 2, name: "Rohit Verma", batch: "ECE '23", role: "Frontend @ TechNova", avatar: "", quote: "Resume scanner helped me tailor my JD matches." },
  { id: 3, name: "Sara Khan", batch: "IT '24", role: "Data Analyst @ BlueSky", avatar: "", quote: "Quizzes kept me consistent throughout training." },
];

export default function Resources() {
  const [templates, setTemplates] = useState<PdfTemplate[]>(loadPdfTemplates());
  const [tips, setTips] = useState(tipsSeed);
  const [companies, setCompanies] = useState(companiesSeed);
  const [alumni, setAlumni] = useState(alumniSeed);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const { roleData } = useRoleAccess();

  // Check if user has TPO access and is verified
  const canUpload = roleData?.canAccessRole('tpo') ?? false;
  // Only actual TPO users (not recruiters with TPO access) can delete resources
  const canDelete = roleData?.userType === 'tpo' && roleData?.isVerified;

  // persist templates on change
  useEffect(() => { savePdfTemplates(templates); }, [templates]);

  const bulkDelete = () => {
    if (selectedItems.size === 0) return;
    
    selectedItems.forEach(id => {
      const numId = parseInt(id);
      if (templates.find(item => item.id === numId)) {
        setTemplates(prev => prev.filter(item => item.id !== numId));
      } else if (tips.find(item => item.id === numId)) {
        setTips(prev => prev.filter(item => item.id !== numId));
      } else if (companies.find(item => item.id === numId)) {
        setCompanies(prev => prev.filter(item => item.id !== numId));
      } else if (alumni.find(item => item.id === numId)) {
        setAlumni(prev => prev.filter(item => item.id !== numId));
      }
    });
    
    setSelectedItems(new Set());
  };

  const toggleSelectAll = (items: any[]) => {
    const itemIds = items.map(item => item.id.toString());
    const allSelected = itemIds.every(id => selectedItems.has(id));
    
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (allSelected) {
        itemIds.forEach(id => newSet.delete(id));
      } else {
        itemIds.forEach(id => newSet.add(id));
      }
      return newSet;
    });
  };

  const toggleSelectItem = (id: string) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  return (
    <section className="space-y-6" id="resume-templates">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Placement Resources</h1>
          <p className="text-muted-foreground">Everything you need to succeed in your placement journey</p>
        </div>
        {selectedItems.size > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Selected ({selectedItems.size})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Selected Items</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete {selectedItems.size} selected item(s)? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={bulkDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <Tabs defaultValue="templates">
        <TabsList>
          <TabsTrigger value="templates">Resume Templates</TabsTrigger>
          <TabsTrigger value="tips">Interview Tips</TabsTrigger>
          <TabsTrigger value="companies">Upcoming Companies</TabsTrigger>
          <TabsTrigger value="alumni">Alumni Stories</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4" id="templates">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Choose from professional resume templates uploaded by TPO (PDF)</p>
            <div className="flex items-center gap-2">
              {canUpload && <UploadPdf onAdd={(tpl) => setTemplates((prev) => [{ id: prev.length + 1, ...tpl }, ...prev])} />}
              {canDelete && <Button variant="outline" size="sm" onClick={bulkDelete} disabled={selectedItems.size === 0}><Trash2 className="mr-2 h-4 w-4"/> Delete Selected</Button>}
              <Button variant="outline">Browse All</Button>
            </div>
          </div>

          {templates.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <Checkbox
                checked={templates.every(t => selectedItems.has(t.id.toString()))}
                onCheckedChange={() => toggleSelectAll(templates)}
              />
              <span className="text-sm text-muted-foreground">
                {templates.every(t => selectedItems.has(t.id.toString())) ? 'Deselect all' : 'Select all'} ({templates.length} items)
              </span>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {templates.length ? templates.map((t) => (
              <Card key={t.id} className={`overflow-hidden ${selectedItems.has(t.id.toString()) ? 'ring-2 ring-primary' : ''}`}>
                <CardHeader>
                  <div className="flex items-start gap-2">
                    <Checkbox
                      checked={selectedItems.has(t.id.toString())}
                      onCheckedChange={() => toggleSelectItem(t.id.toString())}
                    />
                    <div className="flex-1">
                      <CardTitle className="text-base truncate" title={t.name}>{t.name}</CardTitle>
                      <CardDescription>{new Date(t.uploadedAt).toLocaleString()}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="aspect-[4/3] w-full rounded-md border bg-secondary/40 flex items-center justify-center text-sm text-muted-foreground">
                    PDF Template
                  </div>
                </CardContent>
                <CardFooter className="flex gap-2">
                  <a href={t.dataUrl} download={t.name} target="_blank" rel="noreferrer">
                    <Button size="sm" className="gap-2"><Upload className="h-4 w-4 rotate-180"/> Download</Button>
                  </a>
                  <a href={t.dataUrl} target="_blank" rel="noreferrer">
                    <Button size="sm" variant="outline">Preview</Button>
                  </a>
                  {canDelete && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-4 w-4"/>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete PDF Template</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{t.name}"? This action cannot be undone.
                            <br /><br />
                            <span className="text-sm text-muted-foreground">Only TPO-verified accounts can delete resources.</span>
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => setTemplates(prev => prev.filter(template => template.id !== t.id))}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </CardFooter>
              </Card>
            )) : (
              <div className="col-span-full rounded-md border p-6 text-center text-sm text-muted-foreground">No templates yet. TPOs can upload PDF resumes.</div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="tips" className="space-y-4" id="tips">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Interview tips uploaded by TPO</p>
            <div className="flex items-center gap-2">
              {canUpload && <UploadTip onAdd={(tip) => setTips((prev) => [{ id: prev.length + 1, ...tip }, ...prev])} />}
              {canDelete && <Button variant="outline" size="sm" onClick={bulkDelete} disabled={selectedItems.size === 0}><Trash2 className="mr-2 h-4 w-4"/> Delete Selected</Button>}
              <Button variant="outline">Browse All</Button>
            </div>
          </div>
          {tips.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <Checkbox
                checked={tips.every(tip => selectedItems.has(tip.id.toString()))}
                onCheckedChange={() => toggleSelectAll(tips)}
              />
              <span className="text-sm text-muted-foreground">
                {tips.every(tip => selectedItems.has(tip.id.toString())) ? 'Deselect all' : 'Select all'} ({tips.length} items)
              </span>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tips.map((tip) => (
              <Card key={tip.id} className={selectedItems.has(tip.id.toString()) ? 'ring-2 ring-primary' : ''}>
                <CardHeader>
                  <div className="flex items-start gap-2">
                    <Checkbox
                      checked={selectedItems.has(tip.id.toString())}
                      onCheckedChange={() => toggleSelectItem(tip.id.toString())}
                    />
                    <div className="flex-1">
                      <CardTitle className="text-lg">{tip.title}</CardTitle>
                      <CardDescription>{tip.summary}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardFooter className="flex gap-2">
                  <Button variant="outline" size="sm">Read</Button>
                  {canDelete && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-4 w-4"/>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Interview Tip</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{tip.title}"? This action cannot be undone.
                            <br /><br />
                            <span className="text-sm text-muted-foreground">Only TPO-verified accounts can delete resources.</span>
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => setTips(prev => prev.filter(item => item.id !== tip.id))}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="companies" className="space-y-4" id="companies">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Company profiles uploaded by TPO</p>
            <div className="flex items-center gap-2">
              {canUpload && <UploadCompany onAdd={(c) => setCompanies((prev) => [{ id: prev.length + 1, ...c }, ...prev])} />}
              {canDelete && <Button variant="outline" size="sm" onClick={bulkDelete} disabled={selectedItems.size === 0}><Trash2 className="mr-2 h-4 w-4"/> Delete Selected</Button>}
              <Button variant="outline">Browse All</Button>
            </div>
          </div>
          {companies.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <Checkbox
                checked={companies.every(c => selectedItems.has(c.id.toString()))}
                onCheckedChange={() => toggleSelectAll(companies)}
              />
              <span className="text-sm text-muted-foreground">
                {companies.every(c => selectedItems.has(c.id.toString())) ? 'Deselect all' : 'Select all'} ({companies.length} items)
              </span>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((c) => (
              <Card key={c.id} className={`overflow-hidden ${selectedItems.has(c.id.toString()) ? 'ring-2 ring-primary' : ''}`}>
                <CardHeader className="flex-row items-center gap-3">
                  <Checkbox
                    checked={selectedItems.has(c.id.toString())}
                    onCheckedChange={() => toggleSelectItem(c.id.toString())}
                  />
                  <img src={c.logo} alt={c.name} className="h-10 w-10 rounded-md bg-secondary object-cover" />
                  <div>
                    <CardTitle className="text-lg">{c.name}</CardTitle>
                    <CardDescription>{c.location}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    {c.roles.map((r) => (
                      <span key={r} className="rounded-md bg-secondary px-2 py-1">{r}</span>
                    ))}
                  </div>
                </CardContent>
                {canDelete && (
                  <CardFooter>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-4 w-4"/> Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Company Profile</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{c.name}"? This action cannot be undone.
                            <br /><br />
                            <span className="text-sm text-muted-foreground">Only TPO-verified accounts can delete resources.</span>
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => setCompanies(prev => prev.filter(item => item.id !== c.id))}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="alumni" className="space-y-4" id="alumni">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Alumni stories uploaded by TPO</p>
            <div className="flex items-center gap-2">
              {canUpload && <UploadAlumni onAdd={(a) => setAlumni((prev) => [{ id: prev.length + 1, ...a }, ...prev])} />}
              {canDelete && <Button variant="outline" size="sm" onClick={bulkDelete} disabled={selectedItems.size === 0}><Trash2 className="mr-2 h-4 w-4"/> Delete Selected</Button>}
              <Button variant="outline">Browse All</Button>
            </div>
          </div>
          {alumni.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <Checkbox
                checked={alumni.every(a => selectedItems.has(a.id.toString()))}
                onCheckedChange={() => toggleSelectAll(alumni)}
              />
              <span className="text-sm text-muted-foreground">
                {alumni.every(a => selectedItems.has(a.id.toString())) ? 'Deselect all' : 'Select all'} ({alumni.length} items)
              </span>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {alumni.map((a) => (
              <Card key={a.id} className={selectedItems.has(a.id.toString()) ? 'ring-2 ring-primary' : ''}>
                <CardHeader className="flex-row items-center gap-3">
                  <Checkbox
                    checked={selectedItems.has(a.id.toString())}
                    onCheckedChange={() => toggleSelectItem(a.id.toString())}
                  />
                  <div>
                    <CardTitle className="text-lg">{a.name}</CardTitle>
                    <CardDescription>{a.batch} • {a.role}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">"{a.quote}"</CardContent>
                {canDelete && (
                  <CardFooter>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-4 w-4"/> Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Alumni Story</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete the story from "{a.name}"? This action cannot be undone.
                            <br /><br />
                            <span className="text-sm text-muted-foreground">Only TPO-verified accounts can delete resources.</span>
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => setAlumni(prev => prev.filter(item => item.id !== a.id))}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}

function UploadTip({ onAdd }: { onAdd: (tip: { title: string; summary: string }) => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="gap-2"><Upload className="h-4 w-4"/> Upload Tip</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Interview Tip</DialogTitle>
          <DialogDescription>Share guidance for students</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget as HTMLFormElement);
            onAdd({ title: String(fd.get("title") || "Untitled"), summary: String(fd.get("summary") || "") });
            (e.currentTarget as HTMLFormElement).reset();
          }}
          className="grid gap-3"
        >
          <Input name="title" placeholder="Title" required />
          <Textarea name="summary" placeholder="Summary" required />
          <DialogFooter>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function UploadCompany({ onAdd }: { onAdd: (c: { name: string; location: string; roles: string[]; logo: string }) => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="gap-2"><Upload className="h-4 w-4"/> Upload Profile</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Company Profile</DialogTitle>
          <DialogDescription>Provide basic company details</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget as HTMLFormElement);
            const roles = String(fd.get("roles") || "").split(",").map((r) => r.trim()).filter(Boolean);
            onAdd({ name: String(fd.get("name") || "Untitled"), location: String(fd.get("location") || ""), roles, logo: String(fd.get("logo") || "/placeholder.svg") });
            (e.currentTarget as HTMLFormElement).reset();
          }}
          className="grid gap-3"
        >
          <Input name="name" placeholder="Company name" required />
          <Input name="location" placeholder="Location" />
          <Input name="roles" placeholder="Roles (comma separated)" />
          <Input name="logo" placeholder="Logo URL" />
          <DialogFooter>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function UploadPdf({ onAdd }: { onAdd: (tpl: { name: string; dataUrl: string; uploadedAt: string }) => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="gap-2"><Upload className="h-4 w-4"/> Upload PDF</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Resume Template (PDF)</DialogTitle>
          <DialogDescription>Only PDF files are accepted. Students can download these.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
          className="grid gap-3"
        >
          <input
            name="file"
            type="file"
            accept="application/pdf"
            className="block w-full text-sm"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const dataUrl = String(reader.result || "");
                onAdd({ name: file.name, dataUrl, uploadedAt: new Date().toISOString() });
              };
              reader.readAsDataURL(file);
              // reset input so same file can be chosen again
              (e.target as HTMLInputElement).value = "";
            }}
          />
          <DialogFooter>
            <Button type="button" variant="outline">Close</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function UploadAlumni({ onAdd }: { onAdd: (a: { name: string; batch: string; role: string; avatar: string; quote: string }) => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button className="gap-2"><Upload className="h-4 w-4"/> Upload Story</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload Alumni Story</DialogTitle>
          <DialogDescription>Share alumni journeys and insights</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget as HTMLFormElement);
            onAdd({
              name: String(fd.get("name") || "Anonymous"),
              batch: String(fd.get("batch") || ""),
              role: String(fd.get("role") || ""),
              avatar: String(fd.get("avatar") || "/placeholder.svg"),
              quote: String(fd.get("quote") || ""),
            });
            (e.currentTarget as HTMLFormElement).reset();
          }}
          className="grid gap-3"
        >
          <Input name="name" placeholder="Name" required />
          <Input name="batch" placeholder="Batch (e.g., CSE '24)" />
          <Input name="role" placeholder="Current role" />
          <Input name="avatar" placeholder="Avatar URL" />
          <Textarea name="quote" placeholder="Quote" />
          <DialogFooter>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
