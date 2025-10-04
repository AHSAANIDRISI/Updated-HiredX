import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Send, ArrowLeft } from "lucide-react";
import { getThread, messagesSeed, Message } from "@/pages/messaging/data";

export default function ChatThread() {
  const { id } = useParams();
  const threadId = Number(id);
  const thread = getThread(threadId);
  const [messages, setMessages] = useState<Message[]>(messagesSeed[threadId] || []);
  const [msgInput, setMsgInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length]);

  if (!thread) {
    return (
      <Card>
        <CardContent className="p-6">Thread not found.</CardContent>
      </Card>
    );
  }

  const send = () => {
    const text = msgInput.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), from: "me", text, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) },
    ]);
    setMsgInput("");
  };

  return (
    <section className="mx-auto max-w-4xl">
      <Card className="h-full">
        <CardHeader className="border-b">
          <div className="flex items-center gap-3">
            <Link to="/messaging" className="mr-1 inline-flex items-center text-sm text-muted-foreground hover:underline"><ArrowLeft className="mr-1 h-4 w-4" /> Back</Link>
            <Avatar className="h-10 w-10">
              <AvatarImage src={thread.avatar} alt={thread.name} />
              <AvatarFallback>{thread.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">{thread.name}</CardTitle>
              <CardDescription>{thread.role} • {thread.company}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div ref={listRef} className="h-[520px] overflow-y-auto p-4">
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
              <Textarea
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                placeholder="Write a message"
                className="min-h-10 flex-1"
                rows={2}
              />
              <Button onClick={send} disabled={!msgInput.trim()} className="gap-1"><Send className="h-4 w-4" /> Send</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
