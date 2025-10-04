import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Bell, CheckCheck, CheckCircle2, Trash2 } from "lucide-react";
import VerificationNotifications from "@/components/verification/VerificationNotifications";

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  date: string; // ISO
  read: boolean;
  tag?: string;
};

const STORAGE_KEY = "hiredx_notifications";

function seed(): NotificationItem[] {
  const now = Date.now();
  return [
    { id: "n1", title: "New Job Posted: Frontend Intern", message: "Acme Corp posted a new role matching your skills.", date: new Date(now - 1000 * 60 * 30).toISOString(), read: false, tag: "Job" },
    { id: "n2", title: "Mock Interview Result", message: "Your HR round score is ready.", date: new Date(now - 1000 * 60 * 90).toISOString(), read: false, tag: "Interview" },
    { id: "n3", title: "Training Quiz", message: "You scored 80% on Frontend Basics.", date: new Date(now - 1000 * 60 * 150).toISOString(), read: true, tag: "Training" },
    { id: "n4", title: "Drive Deadline Tomorrow", message: "Submit application for TPO campus drive by 6 PM.", date: new Date(now - 1000 * 60 * 300).toISOString(), read: true, tag: "TPO" },
  ];
}

function load(): NotificationItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return seed();
    return arr as NotificationItem[];
  } catch {
    return seed();
  }
}

function save(list: NotificationItem[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch {}
}

export default function Notifications() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [tab, setTab] = useState<string>("all");
  const [q, setQ] = useState("");
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => { setItems(load()); }, []);
  useEffect(() => { save(items); }, [items]);

  const filtered = useMemo(() => {
    const base = tab === "unread" ? items.filter(i => !i.read) : items;
    if (!q) return base;
    const needle = q.toLowerCase();
    return base.filter(i =>
      i.title.toLowerCase().includes(needle) ||
      i.message.toLowerCase().includes(needle) ||
      (i.tag || "").toLowerCase().includes(needle)
    );
  }, [items, tab, q]);

  const unreadCount = items.filter(i => !i.read).length;

  const markAllRead = () => {
    if (!unreadCount) return;
    setItems(prev => prev.map(i => ({ ...i, read: true })));
    toast({ title: "All caught up", description: "All notifications marked as read." });
  };

  const clearAll = () => {
    setItems([]);
    toast({ title: "Cleared", description: "All notifications removed." });
  };

  const toggleRead = (id: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, read: !i.read } : i));
  };

  const remove = (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  };

  const bulkDelete = () => {
    if (selectedItems.size === 0) return;
    setItems(prev => prev.filter(i => !selectedItems.has(i.id)));
    setSelectedItems(new Set());
    toast({
      title: "Notifications deleted",
      description: `${selectedItems.size} notification(s) deleted successfully.`,
    });
  };

  const toggleSelectAll = () => {
    if (selectedItems.size === filtered.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filtered.map(n => n.id)));
    }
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
    <section className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">Stay up to date on jobs, training, interviews and TPO updates.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={markAllRead} disabled={!unreadCount}>
            <CheckCheck className="mr-2 h-4 w-4" /> Mark all read
          </Button>
          <Button variant="ghost" onClick={clearAll}>
            <Trash2 className="mr-2 h-4 w-4" /> Clear all
          </Button>
          {selectedItems.size > 0 && (
            <Button variant="destructive" onClick={bulkDelete}>
              <Trash2 className="mr-2 h-4 w-4" /> Delete Selected ({selectedItems.size})
            </Button>
          )}
        </div>
      </header>

      {/* Verification Notifications */}
      <VerificationNotifications />

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2"><Bell className="h-5 w-5" /> Inbox</CardTitle>
          <CardDescription>{unreadCount} unread</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <Tabs value={tab} onValueChange={setTab}>
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="unread">Unread</TabsTrigger>
                </TabsList>
              </Tabs>
              {filtered.length > 0 && (
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedItems.size === filtered.length && filtered.length > 0}
                    onCheckedChange={toggleSelectAll}
                  />
                  <span className="text-sm text-muted-foreground">
                    {selectedItems.size === filtered.length ? 'Deselect all' : 'Select all'}
                  </span>
                </div>
              )}
            </div>
            <div className="w-full sm:w-64">
              <Input placeholder="Search notifications" value={q} onChange={(e)=>setQ(e.target.value)} />
            </div>
          </div>

          <div className="grid gap-2">
            {filtered.length ? filtered.map((n) => (
              <article key={n.id} className={`flex items-start justify-between rounded-md border p-3 ${n.read ? "opacity-75" : ""} ${selectedItems.has(n.id) ? "bg-muted/50" : ""}`}>
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={selectedItems.has(n.id)}
                    onCheckedChange={() => toggleSelectItem(n.id)}
                    className="mt-1"
                  />
                  <span className={`mt-1 h-2 w-2 rounded-full ${n.read ? "bg-muted" : "bg-primary"}`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{n.title}</h3>
                      {n.tag ? <Badge variant="secondary">{n.tag}</Badge> : null}
                    </div>
                    <p className="text-sm text-muted-foreground">{n.message}</p>
                    <div className="mt-1 text-xs text-muted-foreground">{new Date(n.date).toLocaleString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => toggleRead(n.id)}>
                    {n.read ? "Mark unread" : "Mark read"}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => remove(n.id)}>
                    Remove
                  </Button>
                </div>
              </article>
            )) : (
              <div className="rounded-md border p-6 text-center text-sm text-muted-foreground">
                <CheckCircle2 className="mx-auto mb-2 h-6 w-6" /> You're all caught up
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
