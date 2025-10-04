export interface Thread {
  id: number;
  name: string;
  role: string;
  company: string;
  avatar?: string;
  lastMessage: string;
  unread?: number;
}

export interface Message {
  id: number;
  from: "me" | "them";
  text?: string;
  time: string;
}

export const threadsSeed: Thread[] = [
  { id: 1, name: "Priya N.", role: "Recruiter", company: "TechNova", avatar: "/placeholder.svg", lastMessage: "Please share your availability", unread: 2 },
  { id: 2, name: "Rahul S.", role: "TPO", company: "Campus", lastMessage: "Shortlist published" },
  { id: 3, name: "Akash P.", role: "Recruiter", company: "Acme Corp", lastMessage: "Send portfolio link" },
];

export const messagesSeed: Record<number, Message[]> = {
  1: [
    { id: 1, from: "them", text: "Hi, your resume looks great!", time: "10:02" },
    { id: 2, from: "them", text: "Please share your availability for a quick chat.", time: "10:03" },
  ],
  2: [
    { id: 1, from: "them", text: "New shortlist for Frontend posted.", time: "09:20" },
  ],
  3: [
    { id: 1, from: "them", text: "Could you send a link to your portfolio?", time: "08:45" },
  ],
};

export function getThread(id: number): Thread | undefined {
  return threadsSeed.find((t) => t.id === id);
}
