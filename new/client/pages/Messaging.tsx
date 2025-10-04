import { useMemo, useRef, useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Paperclip, Image as ImageIcon, Search, Send, Circle, Clock } from "lucide-react";
import { messagesSeed, threadsSeed, Thread, Message } from "@/pages/messaging/data";

const REQ_KEY = "hiredx_chat_requests";

type ChatRequest = { requestedAt: string; status: "pending" | "accepted" | "rejected" };
function loadReq(): Record<number, ChatRequest> {
  try {
    const raw = localStorage.getItem(REQ_KEY);
    const obj = raw ? JSON.parse(raw) : {} as any;
    const normalized: Record<number, ChatRequest> = {};
    if (obj && typeof obj === "object") {
      for (const [k, v] of Object.entries<any>(obj)) {
        const id = Number(k);
        if (!Number.isFinite(id)) continue;
        const requestedAt = (v && v.requestedAt) || new Date().toISOString();
        let status: "pending" | "accepted" | "rejected" = "pending";
        if (v && (v.status === "pending" || v.status === "accepted" || v.status === "rejected")) {
          status = v.status;
        } else if (v && typeof v.accepted === "boolean") {
          status = v.accepted ? "accepted" : "pending";
        }
        normalized[id] = { requestedAt, status };
      }
    }
    return normalized;
  } catch { return {}; }
}
function saveReq(r: Record<number, ChatRequest>) {
  try { localStorage.setItem(REQ_KEY, JSON.stringify(r)); } catch {}
}

export default function Messaging() {
  const [searchParams] = useSearchParams();
  const [threads] = useState(threadsSeed);
  const [activeId, setActiveId] = useState<number>(1);
  const [msgInput, setMsgInput] = useState("");
  const [store, setStore] = useState(messagesSeed);
  const [requests, setRequests] = useState<Record<number, ChatRequest>>(loadReq());
  const listRef = useRef<HTMLDivElement>(null);
  
  // Handle company selection from Job Fair
  const companyFromJobFair = searchParams.get('company');
  const companyIdFromJobFair = searchParams.get('companyId');
  
  useEffect(() => {
    if (companyFromJobFair && companyIdFromJobFair) {
      // Find or create a thread for the selected company
      const existingThread = threads.find(t => t.company.toLowerCase() === companyFromJobFair.toLowerCase());
      if (existingThread) {
        setActiveId(existingThread.id);
      } else {
        // In a real app, you would create a new thread here
        console.log(`Starting new conversation with ${companyFromJobFair}`);
      }
    }
  }, [companyFromJobFair, companyIdFromJobFair, threads]);

  useEffect(() => { saveReq(requests); }, [requests]);

  const activeThread = useMemo(() => threads.find((t) => t.id === activeId)!, [threads, activeId]);
  const messages = store[activeId] || [];

  useEffect(() => {
    // scroll to bottom on thread change or new message
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [activeId, messages.length]);

  const now = Date.now();
  const req = requests[activeId];
  const isRecruiter = activeThread?.role?.toLowerCase() === "recruiter";
  const hasMyMessage = (messages || []).some((m) => m.from === "me");
  const accepted = (req?.status === "accepted") || hasMyMessage || !isRecruiter;
  const lastRequestedAt = req?.requestedAt ? new Date(req.requestedAt).getTime() : 0;
  const diffDays = lastRequestedAt ? Math.floor((now - lastRequestedAt) / (1000 * 60 * 60 * 24)) : Infinity;
  const canRequest = isRecruiter && (diffDays >= 30 || !lastRequestedAt);
  const daysLeft = isFinite(diffDays) && diffDays < 30 ? 30 - diffDays : 0;

  const sendMessage = () => {
    if (!accepted) return; // blocked until accepted
    const text = msgInput.trim();
    if (!text) return;
    const next: Message = { id: Date.now(), from: "me", text, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
    setStore((prev) => ({ ...prev, [activeId]: [...(prev[activeId] || []), next] }));
    setMsgInput("");
  };

  const requestChat = () => {
    if (!canRequest) return;
    const newReq: Record<number, ChatRequest> = { ...requests, [activeId]: { requestedAt: new Date().toISOString(), status: "pending" as const } };
    setRequests(newReq);
  };

  const acceptChat = () => {
    const newReq: Record<number, ChatRequest> = { ...requests, [activeId]: { requestedAt: new Date().toISOString(), status: "accepted" as const } };
    setRequests(newReq);
  };

  const rejectChat = () => {
    const newReq: Record<number, ChatRequest> = { ...requests, [activeId]: { requestedAt: new Date().toISOString(), status: "rejected" as const } };
    setRequests(newReq);
  };

  return (
    <section className="grid gap-6 lg:grid-cols-[280px_1fr_300px]">
      {/* Sidebar threads */}
      <aside className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Messages</CardTitle>
            <CardDescription>
              {companyFromJobFair ? `Starting chat with ${companyFromJobFair}` : 'Chats with recruiters and TPO'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search" className="pl-8" />
            </div>
            <ScrollArea className="h-[420px] pr-2">
              <div className="grid gap-2">
                {threads.map((t) => (
                  <Link
                    key={t.id}
                    to={`/messaging/${t.id}`}
                    className={`flex items-center gap-3 rounded-md border p-2 text-left transition-colors hover:bg-secondary ${activeId === t.id ? "border-primary" : "border-border"}`}
                  >
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={t.avatar} alt={t.name} />
                      <AvatarFallback>{t.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <div className="truncate text-sm font-medium">{t.name}</div>
                        {t.unread && <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">{t.unread}</span>}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">{t.lastMessage}</div>
                      <div className="truncate text-[10px] text-muted-foreground">{t.role} • {t.company}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </aside>

      {/* Chat window */}
      <main className="space-y-4">
        <Card className="h-full">
          <CardHeader className="border-b">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={activeThread.avatar} alt={activeThread.name} />
                <AvatarFallback>{activeThread.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-lg">{activeThread.name}</CardTitle>
                <CardDescription>{activeThread.role} • {activeThread.company}</CardDescription>
              </div>
              <span className="ml-auto inline-flex items-center gap-1 text-xs text-emerald-600"><Circle className="h-2 w-2 fill-emerald-600 text-emerald-600" /> Online</span>
            </div>
            {isRecruiter && !accepted && (
              <>
                {!req && (
                  <div className="mt-2 flex items-center justify-between rounded-md border bg-amber-50 p-2 text-amber-900">
                    <div className="text-xs flex items-center gap-1"><Clock className="h-3 w-3"/> Chat locked until recruiter accepts your request.</div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={requestChat} disabled={!canRequest}>Request Chat</Button>
                      {!canRequest && (
                        <span className="text-xs">Try again in {daysLeft} day{daysLeft===1?"":"s"}</span>
                      )}
                    </div>
                  </div>
                )}

                {req && req.status === "pending" && (
                  <div className="mt-2 flex items-center justify-between rounded-md border bg-amber-50 p-2 text-amber-900">
                    <div className="text-xs flex items-center gap-1"><Clock className="h-3 w-3"/> Chat request pending. Waiting for recruiter to respond.</div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="secondary" onClick={acceptChat}>Accept</Button>
                      <Button size="sm" variant="destructive" onClick={rejectChat}>Reject</Button>
                    </div>
                  </div>
                )}

                {req && req.status === "rejected" && (
                  <div className="mt-2 flex items-center justify-between rounded-md border bg-rose-50 p-2 text-rose-900">
                    <div className="text-xs flex items-center gap-1"><Clock className="h-3 w-3"/> Request rejected by recruiter.</div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={requestChat} disabled={!canRequest}>Request Again</Button>
                      {!canRequest && (
                        <span className="text-xs">Try again in {daysLeft} day{daysLeft===1?"":"s"}</span>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </CardHeader>
          <CardContent className="p-0">
            <div ref={listRef} className="h-[420px] overflow-y-auto p-4">
              <div className="grid gap-3">
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[75%] rounded-lg border p-3 text-sm ${m.from === "me" ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                      {m.text}
                      <div className={`mt-1 text-[10px] ${m.from === "me" ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{m.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t p-3">
              <div className="flex items-end gap-2">
                <Button type="button" variant="outline" size="icon" aria-label="Attach file" disabled={!accepted}><Paperclip className="h-4 w-4" /></Button>
                <Button type="button" variant="outline" size="icon" aria-label="Attach image" disabled={!accepted}><ImageIcon className="h-4 w-4" /></Button>
                <Textarea
                  value={msgInput}
                  onChange={(e) => setMsgInput(e.target.value)}
                  placeholder={accepted ? "Write a message" : "Request chat to start messaging"}
                  className="min-h-10 flex-1"
                  rows={2}
                  disabled={!accepted}
                />
                <Button onClick={sendMessage} disabled={!accepted || !msgInput.trim()} className="gap-1"><Send className="h-4 w-4" /> Send</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Profile panel */}
      <aside className="hidden lg:block">
        <Card>
          <CardHeader>
            <CardTitle>Recruiter Profile</CardTitle>
            <CardDescription>Company & contact</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarImage src={activeThread.avatar} alt={activeThread.name} />
                <AvatarFallback>{activeThread.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{activeThread.name}</div>
                <div className="text-muted-foreground">{activeThread.role}</div>
              </div>
            </div>
            <div className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">Company</div>
              <div className="font-medium">{activeThread.company}</div>
            </div>
            <div className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">Notes</div>
              <div>Interested in React + TS roles.</div>
            </div>
          </CardContent>
        </Card>
      </aside>
    </section>
  );
}
