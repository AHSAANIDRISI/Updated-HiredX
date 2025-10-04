import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sparkles, RefreshCw, Play, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { aiChat } from "@/lib/ai";

// Types for video catalog
type Difficulty = "beginner" | "intermediate" | "advanced";
interface VideoItem { 
  id: string; 
  title: string; 
  channel: string; 
  tags: string[]; 
  difficulty: Difficulty; 
  quality?: number;
  thumbnail: string;
  duration: string;
  viewCount: string;
  publishedAt: string;
}
interface Profile { skills: string[]; projects: number; targetRoles: string[] }

// API functions for fetching videos
async function fetchVideos(query: string): Promise<VideoItem[]> {
  try {
    const response = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}&maxResults=12`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch videos');
    }
    
    return data.videos || [];
  } catch (error) {
    console.error('Error fetching videos:', error);
    // Return fallback videos if API fails
    return [
      {
        id: "SqcY0GlETPk",
        title: "React Hooks in 100 Minutes",
        channel: "Web Dev Simplified",
        tags: ["react", "frontend", "hooks", "tutorial"],
        difficulty: "beginner",
        quality: 5,
        thumbnail: "https://img.youtube.com/vi/SqcY0GlETPk/hqdefault.jpg",
        duration: "PT1H40M",
        viewCount: "500000",
        publishedAt: "2023-01-01T00:00:00Z"
      },
      {
        id: "wm5gMKuwSYk",
        title: "Next.js in 100 Seconds",
        channel: "Fireship",
        tags: ["nextjs", "next.js", "react", "frontend"],
        difficulty: "beginner",
        quality: 5,
        thumbnail: "https://img.youtube.com/vi/wm5gMKuwSYk/hqdefault.jpg",
        duration: "PT2M",
        viewCount: "1000000",
        publishedAt: "2023-01-01T00:00:00Z"
      }
    ];
  }
}

async function fetchTrendingVideos(): Promise<VideoItem[]> {
  try {
    const response = await fetch('/api/youtube/trending?maxResults=12');
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to fetch trending videos');
    }
    
    return data.videos || [];
  } catch (error) {
    console.error('Error fetching trending videos:', error);
    return [];
  }
}

// --- Recommender utilities (JS port of our Python logic) ---
const norm = (x: string) => x.toLowerCase().replace(/[^a-z0-9+\-# ]+/g, " ").trim();
const toTags = (list: string[]) => {
  const map: Record<string,string> = { js:"javascript", ts:"typescript", reactjs:"react", nextjs:"next", nodejs:"node", dsa:"data-structures", algo:"algorithms" };
  const out = new Set<string>();
  list.join(" ").split(/\s|,|\//).forEach((w) => { const k = norm(w); if (k) out.add(map[k] || k); });
  return out;
};
const diffW = (d: Difficulty) => ({ beginner: 0.9, intermediate: 1.0, advanced: 1.1 }[d]);

function scoreVideo(profile: Profile, v: VideoItem) {
  // Only use Skills, Projects, and Target Roles for recommendations
  const userSkills = toTags(profile.skills || []);
  const userRoles = toTags(profile.targetRoles || []);
  const videoTags = toTags([...(v.tags || []), v.title]);

  // Calculate skill overlap
  const skillOverlap = [...userSkills].filter((skill) => videoTags.has(skill)).length;
  
  // Calculate role alignment
  const roleAlignment = [...userRoles].filter((role) => videoTags.has(role)).length;
  
  // Project-based boost: if user has few projects, prioritize project/build content
  const projectCount = profile.projects || 0;
  const projectBoost = projectCount < 3 && (videoTags.has("project") || videoTags.has("build")) ? 1.5 : 0;

  // Simple scoring based on the three factors
  const score = (
    4.0 * skillOverlap +     // Primary factor: skill match
    3.0 * roleAlignment +    // Secondary factor: role alignment
    2.0 * projectBoost       // Tertiary factor: project experience
  );

  return score;
}

function loadProfile(): Profile {
  try {
    const rawForm = localStorage.getItem("hiredx_profile_form");
    const form = rawForm ? JSON.parse(rawForm) : {};
    return {
      skills: (form.skills ? String(form.skills).split(",").map((s:string)=>s.trim()).filter(Boolean) : ["React","TypeScript"]) as string[],
      projects: (String(form.projects||"").split(",").filter(Boolean).length) || 1,
      targetRoles: (form.targetRoles ? String(form.targetRoles).split(",").map((s:string)=>s.trim()).filter(Boolean) : ["Frontend Developer"]) as string[],
    };
  } catch {
    return { skills: ["React","TypeScript"], projects: 1, targetRoles: ["Frontend Developer"] };
  }
}

// Quizzes data
type QuizQuestion = { id: string; text: string; options: string[]; answer: number };
const QUIZZES: Record<string, { title: string; description: string; questions: QuizQuestion[] }> = {
  frontend: {
    title: "Frontend Basics",
    description: "HTML/CSS/JS fundamentals",
    questions: [
      { id: "q1", text: "Which tag is used to include an external JS file?", options: ["<style>", "<script>", "<link>", "<meta>"], answer: 1 },
      { id: "q2", text: "Which CSS property makes a container a flexbox?", options: ["position", "display", "flex", "justify-content"], answer: 1 },
      { id: "q3", text: "const arr = [1,2,3].map(x => x*2) gives?", options: ["[2,4,6]", "[1,2,3]", "[1,4,9]", "error"], answer: 0 },
      { id: "q4", text: "Which attribute improves image loading performance?", options: ["loading=\"lazy\"", "width=\"auto\"", "async", "scoped"], answer: 0 },
      { id: "q5", text: "Which React hook manages local component state?", options: ["useMemo", "useState", "useRef", "useEffect"], answer: 1 },
    ],
  },
  dsa: {
    title: "Data Structures",
    description: "Core DS&A concepts",
    questions: [
      { id: "q1", text: "Time complexity of binary search?", options: ["O(n)", "O(log n)", "O(n log n)", "O(1)"], answer: 1 },
      { id: "q2", text: "Which uses FIFO?", options: ["Stack", "Queue", "Tree", "Graph"], answer: 1 },
      { id: "q3", text: "In a min-heap, the smallest element is at?", options: ["Any leaf", "Root", "Right child", "Random"], answer: 1 },
      { id: "q4", text: "Best DS for LRU cache keys order?", options: ["Array", "BST", "Doubly Linked List", "Queue only"], answer: 2 },
      { id: "q5", text: "Hash table average lookup is?", options: ["O(1)", "O(n)", "O(log n)", "O(n^2)"], answer: 0 },
    ],
  },
};

export default function Training() {
  const [profile, setProfile] = useState<Profile>(loadProfile());
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<VideoItem | null>(null);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch videos based on user profile and query with debouncing
  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        let searchQuery = query;
        
        // If no query, use user's skills and target roles for recommendations
        if (!searchQuery && profile.skills.length > 0) {
          searchQuery = profile.skills.join(' ');
        }
        
        // Default to programming if no profile data
        if (!searchQuery) {
          searchQuery = 'programming tutorial';
        }
        
        const fetchedVideos = await fetchVideos(searchQuery);
        
        // Score and sort videos based on user profile
        const rankedVideos = fetchedVideos
          .map((v) => ({ v, s: scoreVideo(profile, v) }))
          .sort((a, b) => b.s - a.s)
          .map(({ v }) => v)
          .slice(0, 9);
        
        setVideos(rankedVideos);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
        toast({
          title: "Error",
          description: "Failed to load video recommendations. Using fallback content.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    // Debounce search queries to avoid too many API calls
    const timeoutId = setTimeout(() => {
      fetchRecommendations();
    }, query ? 500 : 0); // 500ms delay for search queries, immediate for profile changes

    return () => clearTimeout(timeoutId);
  }, [profile, query, toast]);

  const recommendations = videos;

  return (
    <section className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Training Programs</h1>
          <p className="text-muted-foreground">Personalized learning based on your profile. Recommended YouTube videos included.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setProfile(loadProfile())}>
            <RefreshCw className="mr-2 h-4 w-4" /> Use My Profile
          </Button>
          <Button onClick={() => (window.location.href = "/profile-analysis")}>
            <Sparkles className="mr-2 h-4 w-4" /> Edit Profile
          </Button>
        </div>
      </header>

      <Tabs defaultValue="videos">
        <TabsList>
          <TabsTrigger value="videos">Video lessons</TabsTrigger>
          <TabsTrigger value="quizzes">Quizzes</TabsTrigger>
        </TabsList>

        <TabsContent value="videos" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="text-sm text-muted-foreground">
              Recommended for: {profile.skills.map((s) => (
                <Badge key={s} variant="secondary" className="ml-1">{s}</Badge>
              ))} • Roles: {profile.targetRoles.map((r) => (
                <Badge key={r} variant="outline" className="ml-1">{r}</Badge>
              ))}
            </div>
            <div className="w-64">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search videos or skills"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2 text-muted-foreground">Loading personalized recommendations...</span>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recommendations.map((v) => (
                <Card key={v.id} className="overflow-hidden">
                  <button type="button" onClick={() => setSelected(v)} aria-label={v.title} className="block">
                    <img
                      src={v.thumbnail || `https://img.youtube.com/vi/${v.id}/hqdefault.jpg`}
                      alt={v.title}
                      className="aspect-video w-full object-cover"
                    />
                  </button>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base line-clamp-2">{v.title}</CardTitle>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{v.channel}</span>
                      <Badge variant="secondary">{v.tags[0] || 'Tutorial'}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between">
                      <Button variant="link" className="p-0" onClick={() => setSelected(v)}>
                        <Play className="mr-1 h-4 w-4" /> Play
                      </Button>
                      <Badge variant="outline" className="text-xs">
                        {v.difficulty}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {recommendations.length === 0 && !loading && (
                <div className="col-span-full text-center py-12 text-muted-foreground">
                  <p>No videos found for your search. Try different keywords or check your internet connection.</p>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="quizzes" className="space-y-4">
          <QuizSection />
        </TabsContent>
      </Tabs>

      <Dialog open={!!selected} onOpenChange={(o) => { if (!o) setSelected(null); }}>
        <DialogContent className="max-w-3xl">
          {selected && (
            <div className="space-y-3">
              <div className="aspect-video w-full overflow-hidden rounded-md">
                <iframe
                  src={`https://www.youtube.com/embed/${selected.id}?autoplay=1&modestbranding=1&rel=0`}
                  title={selected.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
              <DialogHeader>
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription>{selected.channel}</DialogDescription>
              </DialogHeader>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function QuizSection() {
  const [active, setActive] = useState<null | { id: string; idx: number; answers: Record<number, number> }>(null);
  const [finished, setFinished] = useState(false);
  const [genLoading, setGenLoading] = useState(false);
  const [aiQuiz, setAiQuiz] = useState<null | { title: string; description: string; questions: QuizQuestion[] }>(null);
  const { toast } = useToast();

  async function generateFromProfile() {
    try {
      setGenLoading(true);
      // Only analyze skills, projects, and targetRoles from the saved profile form
      let form: any = {};
      try {
        const rawForm = localStorage.getItem("hiredx_profile_form");
        form = rawForm ? JSON.parse(rawForm) : {};
      } catch {}
      const skills = (form.skills ? String(form.skills).split(",").map((s:string)=>s.trim()).filter(Boolean) : []) as string[];
      const projects = (form.projects ? String(form.projects).split(",").map((s:string)=>s.trim()).filter(Boolean) : []) as string[];
      const targetRoles = (form.targetRoles ? String(form.targetRoles).split(",").map((s:string)=>s.trim()).filter(Boolean) : []) as string[];

      const system = "You are an interviewer for campus placements. Create a strictly JSON quiz with keys: title, description, questions (array of 5). Each question has id, text, options (array of 4 short options), answer (index 0..3). Do not include markdown or extra text. Base the quiz strictly on the provided skills, projects, and targetRoles only.";
      const payload = { skills, projects, targetRoles };
      const user = `Profile subset: ${JSON.stringify(payload)}`;
      const content = await aiChat([
        { role: "system", content: system },
        { role: "user", content: user },
      ], { temperature: 0.4, max_tokens: 500 });
      const jsonMatch = content.match(/\{[\s\S]*\}$/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : content);
      if (!parsed?.questions?.length) throw new Error("Invalid quiz format");
      const normalized = {
        title: String(parsed.title || "AI Quiz"),
        description: String(parsed.description || "Generated from your profile"),
        questions: parsed.questions.slice(0,5).map((q: any, i: number) => ({
          id: String(q.id || `q${i+1}`),
          text: String(q.text || q.question || "Question"),
          options: Array.isArray(q.options) ? q.options.slice(0,4).map(String) : ["A","B","C","D"],
          answer: Math.max(0, Math.min(3, Number(q.answer))) || 0,
        })),
      } as { title: string; description: string; questions: QuizQuestion[] };
      setAiQuiz(normalized);
      setActive({ id: "ai", idx: 0, answers: {} });
    } catch (e: any) {
      const msg = String(e?.message || e || "");
      toast({ title: "AI unavailable", description: msg.includes("quota") ? "Quota exceeded. Using default quiz." : "Falling back to default quiz." });
      setAiQuiz(null);
    } finally {
      setGenLoading(false);
    }
  }

  if (!active) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Object.entries(QUIZZES).map(([id, qz]) => (
          <Card key={id}>
            <CardHeader>
              <CardTitle>{qz.title}</CardTitle>
              <CardDescription>{qz.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">{qz.questions.length} questions</div>
              <Button onClick={() => setActive({ id, idx: 0, answers: {} })}>Start</Button>
            </CardContent>
          </Card>
        ))}

        <Card>
          <CardHeader>
            <CardTitle>AI Generated Quiz</CardTitle>
            <CardDescription>Tailored to your profile</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">5 questions</div>
            <Button onClick={generateFromProfile} disabled={genLoading}>{genLoading ? "Generating..." : "Generate"}</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const quiz = active.id === "ai" && aiQuiz ? aiQuiz : QUIZZES[active.id];
  const q = quiz.questions[active.idx];
  const total = quiz.questions.length;
  const selected = active.answers[active.idx];

  const finish = () => setFinished(true);
  const next = () => setActive((s) => (s ? { ...s, idx: Math.min(s.idx + 1, total - 1) } : s));
  const prev = () => setActive((s) => (s ? { ...s, idx: Math.max(s.idx - 1, 0) } : s));
  const choose = (opt: number) => setActive((s) => (s ? { ...s, answers: { ...s.answers, [s.idx]: opt } } : s));

  if (finished) {
    const correct = quiz.questions.reduce((acc, qq, i) => acc + (active.answers[i] === qq.answer ? 1 : 0), 0);
    const score = Math.round((correct / total) * 100);
    try {
      const raw = localStorage.getItem("hiredx_quiz_results");
      const arr = raw ? JSON.parse(raw) : [];
      arr.unshift({ id: active.id, title: quiz.title, score, date: new Date().toISOString() });
      localStorage.setItem("hiredx_quiz_results", JSON.stringify(arr.slice(0, 20)));
    } catch {}
    return (
      <div className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Result: {score}%</CardTitle>
            <CardDescription>{correct} / {total} correct</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {quiz.questions.map((qq, i) => {
              const sel = active.answers[i];
              const isCorrect = sel === qq.answer;
              return (
                <div key={qq.id} className="rounded-md border p-3">
                  <div className="flex items-start justify-between">
                    <div className="font-medium">Q{i + 1}. {qq.text}</div>
                    {isCorrect ? <CheckCircle2 className="h-5 w-5 text-green-600"/> : <XCircle className="h-5 w-5 text-red-600"/>}
                  </div>
                  <div className="mt-2 grid gap-1 text-sm">
                    {qq.options.map((o, oi) => (
                      <div key={oi} className={"rounded px-2 py-1 " + (oi === qq.answer ? "bg-green-50 text-green-700" : oi === sel ? "bg-red-50 text-red-700" : "")}>{String.fromCharCode(65+oi)}. {o}</div>
                    ))}
                  </div>
                </div>
              );
            })}
            <div className="flex gap-2">
              <Button onClick={() => { setActive(null); setFinished(false); }}>Back to quizzes</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{quiz.title}</CardTitle>
        <CardDescription>Question {active.idx + 1} of {total}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-base font-medium">{q.text}</div>
        <RadioGroup value={selected?.toString()} onValueChange={(v) => choose(Number(v))}>
          {q.options.map((o, i) => (
            <label key={i} className="flex items-center gap-2 rounded-md border p-3 hover:bg-accent">
              <RadioGroupItem value={String(i)} />
              <span>{String.fromCharCode(65+i)}. {o}</span>
            </label>
          ))}
        </RadioGroup>
        <div className="flex justify-between">
          <Button variant="outline" onClick={prev} disabled={active.idx === 0}>Previous</Button>
          {active.idx === total - 1 ? (
            <Button onClick={finish} disabled={selected === undefined}>Finish</Button>
          ) : (
            <Button onClick={next} disabled={selected === undefined}>Next</Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
