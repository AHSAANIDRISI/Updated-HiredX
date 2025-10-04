import { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Sparkles, Play, Square, ChevronRight, Camera, Eye, Upload, User, Briefcase, BarChart3, MessageSquare, Target, Trophy } from "lucide-react";

interface Question { q: string; keywords: string[] }
interface Eval { 
  coverage: number; 
  clarity: number; 
  depth: number; 
  suggestions: string[];
  relevance?: number;
  completeness?: number;
  structure?: number;
  specificity?: number;
  impact?: number;
  professionalism?: number;
  eyeContact?: number;
}
interface Turn { q: string; a: string; eval: Eval }
interface InterviewSession {
  name: string;
  jobDescription: string;
  resumeHighlights: string;
  conversations: Turn[];
  currentQuestion: string;
  qaIndex: number;
  maxQuestions: number;
  overallScore?: number;
  eyeContactScore?: number;
  terminationReason?: string;
}

// AI-powered interview system - questions generated dynamically
const DEFAULT_OPENING_QUESTION = "Tell me about yourself and what interests you about this role.";

const bank: Record<string, Question[]> = {
  frontend: [
    { q: "Explain reconciliation in React and when keys are required.", keywords: ["reconciliation", "vdom", "diff", "key", "list", "stable"] },
    { q: "How does useEffect differ from useLayoutEffect?", keywords: ["useEffect", "useLayoutEffect", "timing", "paint", "cleanup"] },
    { q: "Optimize a large list render.", keywords: ["virtualization", "memo", "useMemo", "windowing", "pagination"] },
  ],
  backend: [
    { q: "Design a rate limiter for an API.", keywords: ["token bucket", "leaky bucket", "redis", "sliding", "ttl"] },
    { q: "Explain database indexing trade-offs.", keywords: ["b-tree", "hash", "write", "read", "selectivity"] },
  ],
  data: [
    { q: "Difference between normalization and denormalization.", keywords: ["redundancy", "joins", "performance", "3NF", "OLAP"] },
    { q: "How to handle class imbalance?", keywords: ["oversampling", "undersampling", "SMOTE", "threshold", "metrics"] },
  ],
};

export default function MockInterview() {
  // Interview setup state
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [candidateName, setCandidateName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [resumeHighlights, setResumeHighlights] = useState("");
  const [maxQuestions, setMaxQuestions] = useState(5);
  
  // Interview session state
  const [session, setSession] = useState<InterviewSession & {
    id?: string;
    startTime?: string;
    endTime?: string;
    status?: 'active' | 'completed' | 'paused' | 'terminated';
  }>({
    name: "",
    jobDescription: "",
    resumeHighlights: "",
    conversations: [],
    currentQuestion: DEFAULT_OPENING_QUESTION,
    qaIndex: 1,
    maxQuestions: 5,
  });
  
  // Load saved session on component mount
  useEffect(() => {
    const savedSession = localStorage.getItem('currentInterviewSession');
    if (savedSession) {
      try {
        const parsedSession = JSON.parse(savedSession);
        // Only restore active sessions, clear completed/terminated sessions
        if (parsedSession.status === 'active') {
          setSession(parsedSession);
          setInterviewStarted(true);
          setCandidateName(parsedSession.name || '');
          setJobDescription(parsedSession.jobDescription || '');
          setResumeHighlights(parsedSession.resumeHighlights || '');
          setMaxQuestions(parsedSession.maxQuestions || 5);
        } else if (parsedSession.status === 'completed' || parsedSession.status === 'terminated') {
          // Clear completed or terminated sessions from localStorage
          localStorage.removeItem('currentInterviewSession');
        }
      } catch (error) {
        console.error('Error loading saved session:', error);
        // Clear corrupted session data
        localStorage.removeItem('currentInterviewSession');
      }
    }
  }, []);
  
  // Current interaction state
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [interviewCompleted, setInterviewCompleted] = useState(false);
  
  // Auto-save session to localStorage
  useEffect(() => {
    if (interviewStarted && session.conversations.length > 0) {
      const sessionData = {
        ...session,
        id: `interview_${Date.now()}`,
        startTime: new Date().toISOString(),
        status: interviewCompleted ? 'completed' : 'active'
      };
      localStorage.setItem('currentInterviewSession', JSON.stringify(sessionData));
    }
  }, [session, interviewStarted, interviewCompleted]);
  
  // Eye contact monitoring state
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [eyeContactScore, setEyeContactScore] = useState(0);
  const [isLookingAtCamera, setIsLookingAtCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Tab/window visibility detection state
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isWindowFocused, setIsWindowFocused] = useState(true);
  const [tabSwitchWarningShown, setTabSwitchWarningShown] = useState(false);
  const visibilityTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const listRef = useRef<HTMLDivElement>(null);

  // Tab/window visibility detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      const isVisible = !document.hidden;
      setIsTabVisible(isVisible);
      
      if (interviewStarted && !interviewCompleted) {
        if (!isVisible) {
          handleTabSwitch();
        } else {
          // Clear timeout if user returns quickly
          if (visibilityTimeoutRef.current) {
            clearTimeout(visibilityTimeoutRef.current);
            visibilityTimeoutRef.current = null;
          }
        }
      }
    };
    
    const handleWindowFocus = () => {
      setIsWindowFocused(true);
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
        visibilityTimeoutRef.current = null;
      }
    };
    
    const handleWindowBlur = () => {
      setIsWindowFocused(false);
      if (interviewStarted && !interviewCompleted) {
        handleTabSwitch();
      }
    };
    
    // Add event listeners
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('blur', handleWindowBlur);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('blur', handleWindowBlur);
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
      }
    };
  }, [interviewStarted, interviewCompleted]);
  
  // Handle tab switch detection
  const handleTabSwitch = useCallback(() => {
    if (!tabSwitchWarningShown) {
      setTabSwitchWarningShown(true);
      
      // Give user 1 second to return before ending interview
      visibilityTimeoutRef.current = setTimeout(() => {
        endInterviewDueToTabSwitch();
      }, 1000);
    }
  }, [tabSwitchWarningShown]);
  
  // End interview due to tab switching
  const endInterviewDueToTabSwitch = async () => {
    try {
      // Save current session with tab switch violation
      const finalSession = {
        ...session,
        endTime: new Date().toISOString(),
        status: 'terminated' as const,
        terminationReason: 'Tab switch detected - Interview integrity compromised',
        overallScore: Math.max(0, summary.overall - 20), // Penalty for tab switching
        eyeContactScore: eyeContactScore
      };
      
      await saveSessionToBackend(finalSession);
      
      setSession(finalSession);
      setInterviewCompleted(true);
      stopCamera();
      
      // Clear localStorage since interview is terminated
      localStorage.removeItem('currentInterviewSession');
      
      alert('Interview terminated: Tab switching detected. This violates interview integrity guidelines.');
    } catch (error) {
      console.error('Error ending interview due to tab switch:', error);
    }
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      stopCamera();
      stopEyeTracking();
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
      }
    };
  }, []);

  const summary = useMemo(() => {
    const conversations = session.conversations;
    if (conversations.length === 0) return { coverage: 0, clarity: 0, depth: 0, overall: 0, eyeContact: eyeContactScore };
    
    const agg = conversations.reduce(
      (acc, t) => ({
        coverage: acc.coverage + (t.eval.coverage || 0),
        clarity: acc.clarity + (t.eval.clarity || 0),
        depth: acc.depth + (t.eval.depth || 0),
        relevance: acc.relevance + (t.eval.relevance || 0),
        completeness: acc.completeness + (t.eval.completeness || 0),
        structure: acc.structure + (t.eval.structure || 0),
        specificity: acc.specificity + (t.eval.specificity || 0),
        impact: acc.impact + (t.eval.impact || 0),
        professionalism: acc.professionalism + (t.eval.professionalism || 0),
      }),
      { coverage: 0, clarity: 0, depth: 0, relevance: 0, completeness: 0, structure: 0, specificity: 0, impact: 0, professionalism: 0 },
    );
    const n = Math.max(1, conversations.length);
    const overall = Math.round(
      (agg.coverage + agg.clarity + agg.depth + agg.relevance + agg.completeness + agg.structure + agg.specificity + agg.impact + agg.professionalism) / (n * 9)
    );
    return { 
      coverage: Math.round(agg.coverage / n), 
      clarity: Math.round(agg.clarity / n), 
      depth: Math.round(agg.depth / n),
      overall,
      eyeContact: eyeContactScore
    };
  }, [session.conversations, eyeContactScore]);

  // Eye contact monitoring functions
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraEnabled(true);
        videoRef.current.onloadedmetadata = () => {
          startEyeTracking();
        };
      }
    } catch (error) {
      console.error('Camera access denied:', error);
      alert('Camera access denied. Eye contact monitoring will be disabled.');
      setCameraEnabled(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCameraEnabled(false);
    }
    stopEyeTracking();
  };

  const startEyeTracking = () => {
    const trackingInterval = setInterval(() => {
      if (videoRef.current && canvasRef.current) {
        detectEyeContact();
      }
    }, 1000); // Check every second
    
    // Store interval ID for cleanup
    (window as any).eyeTrackingInterval = trackingInterval;
  };

  const stopEyeTracking = () => {
    if ((window as any).eyeTrackingInterval) {
      clearInterval((window as any).eyeTrackingInterval);
      (window as any).eyeTrackingInterval = null;
    }
  };

  const detectEyeContact = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return;
    
    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Draw current video frame to canvas
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Simple eye contact detection based on face position
    // This is a simplified implementation - in production, you'd use a proper face detection library
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const isLookingAtCamera = analyzeFaceDirection(imageData);
    
    setIsLookingAtCamera(isLookingAtCamera);
    
    // Update eye contact score with more realistic progression
    if (isLookingAtCamera) {
      setEyeContactScore(prev => Math.min(100, prev + 1)); // Slower increase
    } else {
      setEyeContactScore(prev => Math.max(0, prev - 3)); // Faster decrease when not looking
    }
  };

  const analyzeFaceDirection = (imageData: ImageData): boolean => {
    // Enhanced eye contact detection using multiple heuristics
    // This combines face detection, symmetry analysis, and motion detection
    
    const { data, width, height } = imageData;
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);
    
    // 1. Face detection in center region
    const faceRegionSize = 80;
    let facePixels = 0;
    let skinTonePixels = 0;
    
    for (let y = centerY - faceRegionSize; y < centerY + faceRegionSize; y++) {
      for (let x = centerX - faceRegionSize; x < centerX + faceRegionSize; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const index = (y * width + x) * 4;
          const r = data[index];
          const g = data[index + 1];
          const b = data[index + 2];
          
          // Detect skin tone (simplified)
          if (r > 95 && g > 40 && b > 20 && 
              r > g && r > b && 
              Math.abs(r - g) > 15) {
            skinTonePixels++;
          }
          facePixels++;
        }
      }
    }
    
    const skinRatio = skinTonePixels / facePixels;
    
    // 2. Symmetry analysis for face orientation
    const symmetryScore = calculateFaceSymmetry(data, width, height, centerX, centerY);
    
    // 3. Eye region analysis
    const eyeContactScore = analyzeEyeRegions(data, width, height, centerX, centerY);
    
    // 4. Motion detection (compare with previous frame if available)
    const motionScore = detectHeadMovement(data, width, height);
    
    // Combine all factors for final decision
    const hasFace = skinRatio > 0.08; // At least 8% skin tone in center (more lenient)
    const isLookingForward = symmetryScore > 0.4; // Face is relatively symmetric (more lenient)
    const hasEyeContact = eyeContactScore > 0.3; // Eyes are visible and forward-facing (more lenient)
    const isStable = motionScore < 0.5; // Not too much movement (more lenient)
    
    // Debug logging (remove in production)
    if (Math.random() < 0.1) { // Log 10% of the time to avoid spam
      console.log('Eye tracking debug:', {
        skinRatio: skinRatio.toFixed(3),
        symmetryScore: symmetryScore.toFixed(3),
        eyeContactScore: eyeContactScore.toFixed(3),
        motionScore: motionScore.toFixed(3),
        hasFace,
        isLookingForward,
        hasEyeContact,
        isStable,
        finalResult: hasFace && isLookingForward && hasEyeContact && isStable
      });
    }
    
    return hasFace && isLookingForward && hasEyeContact && isStable;
  };
  
  const calculateFaceSymmetry = (data: Uint8ClampedArray, width: number, height: number, centerX: number, centerY: number): number => {
    const regionSize = 60;
    let leftBrightness = 0;
    let rightBrightness = 0;
    let pixelCount = 0;
    
    for (let y = centerY - regionSize; y < centerY + regionSize; y++) {
      for (let x = centerX - regionSize; x < centerX + regionSize; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const index = (y * width + x) * 4;
          const brightness = (data[index] + data[index + 1] + data[index + 2]) / 3;
          
          if (x < centerX) {
            leftBrightness += brightness;
          } else {
            rightBrightness += brightness;
          }
          pixelCount++;
        }
      }
    }
    
    const avgLeft = leftBrightness / (pixelCount / 2);
    const avgRight = rightBrightness / (pixelCount / 2);
    const difference = Math.abs(avgLeft - avgRight);
    
    // Return symmetry score (1 = perfect symmetry, 0 = no symmetry)
    return Math.max(0, 1 - (difference / 100));
  };
  
  const analyzeEyeRegions = (data: Uint8ClampedArray, width: number, height: number, centerX: number, centerY: number): number => {
    // Look for dark regions (eyes) in upper face area
    const eyeY = centerY - 20; // Eyes are above center
    const eyeRegionSize = 30;
    let darkPixels = 0;
    let totalPixels = 0;
    
    for (let y = eyeY - eyeRegionSize; y < eyeY + eyeRegionSize; y++) {
      for (let x = centerX - eyeRegionSize; x < centerX + eyeRegionSize; x++) {
        if (x >= 0 && x < width && y >= 0 && y < height) {
          const index = (y * width + x) * 4;
          const brightness = (data[index] + data[index + 1] + data[index + 2]) / 3;
          
          if (brightness < 80) { // Dark pixels (potential eyes)
            darkPixels++;
          }
          totalPixels++;
        }
      }
    }
    
    return darkPixels / totalPixels;
  };
  
  // Store previous frame for motion detection
  const previousFrameRef = useRef<ImageData | null>(null);
  
  const detectHeadMovement = (data: Uint8ClampedArray, width: number, height: number): number => {
    if (!previousFrameRef.current) {
      previousFrameRef.current = new ImageData(data.slice(), width, height);
      return 0;
    }
    
    const prevData = previousFrameRef.current.data;
    let totalDifference = 0;
    let pixelCount = 0;
    
    // Sample every 4th pixel for performance
    for (let i = 0; i < data.length; i += 16) {
      const currentBrightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
      const prevBrightness = (prevData[i] + prevData[i + 1] + prevData[i + 2]) / 3;
      totalDifference += Math.abs(currentBrightness - prevBrightness);
      pixelCount++;
    }
    
    // Update previous frame
    previousFrameRef.current = new ImageData(data.slice(), width, height);
    
    return totalDifference / pixelCount / 255; // Normalize to 0-1
  };

  // AI-powered evaluation function
  const evaluateResponse = async (question: string, answer: string): Promise<Eval> => {
    try {
      const response = await fetch('/api/interview/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
           question,
           answer,
           jobDescription,
           resumeHighlights
         })
      });
      
      if (!response.ok) {
        throw new Error('Failed to evaluate response');
      }
      
      const data = await response.json();
      
      return {
        relevance: data.evaluation.relevance || 5,
        completeness: data.evaluation.completeness || 5,
        structure: data.evaluation.structure || 5,
        specificity: data.evaluation.specificity || 5,
        impact: data.evaluation.impact || 5,
        professionalism: data.evaluation.professionalism || 5,
        coverage: data.evaluation.coverage || 50,
        clarity: data.evaluation.clarity || 50,
        depth: data.evaluation.depth || 50,
        eyeContact: eyeContactScore,
        suggestions: data.evaluation.suggestions || ['Provide more specific examples', 'Structure your response more clearly']
      };
    } catch (error) {
      console.error('Evaluation error:', error);
      // Fallback evaluation
      return {
        relevance: 5, completeness: 5, structure: 5, specificity: 5,
        impact: 5, professionalism: 5, coverage: 50, clarity: 50,
        depth: 50, eyeContact: eyeContactScore,
        suggestions: ['Please try again with a more detailed response']
      };
    }
  };

  // Save session to backend
  const saveSessionToBackend = async (sessionData: any) => {
    try {
      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionData)
      });
      
      if (!response.ok) throw new Error('Failed to save session');
      return await response.json();
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  // Start interview function
  const startInterview = async () => {
    if (!candidateName.trim() || !jobDescription.trim()) {
      alert('Please fill in all required fields');
      return;
    }
    
    try {
      setIsProcessing(true);
      
      // Generate first question
      const response = await fetch('/api/interview/next-question', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobDescription,
          resumeHighlights,
          conversations: [],
          qaIndex: 1
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (errorData.error && errorData.error.includes('quota')) {
          throw new Error('OpenAI API quota exceeded. Please check your API key billing or try again later.');
        }
        throw new Error('Failed to generate first question');
      }

      const data = await response.json();
      const firstQuestion = data.question;

      setSession({
        id: `interview_${Date.now()}`,
        name: candidateName,
        jobDescription,
        resumeHighlights,
        conversations: [],
        currentQuestion: firstQuestion,
        qaIndex: 1,
        maxQuestions,
        startTime: new Date().toISOString(),
        status: 'active'
      });
      
      setInterviewStarted(true);
      await startCamera();
    } catch (error) {
      console.error('Error starting interview:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to start interview. Please try again.';
      alert(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  // Submit answer and get next question
  const submitAnswer = async () => {
    if (!currentAnswer.trim() || isProcessing) return;
    
    setIsProcessing(true);
    
    try {
      // Evaluate current response
      const evaluation = await evaluateResponse(session.currentQuestion, currentAnswer);
      
      // Add to conversation history
       const newConversation: Turn = {
         q: session.currentQuestion,
         a: currentAnswer,
         eval: evaluation
       };
      
      const updatedConversations = [...session.conversations, newConversation];
      
      // Check if interview should end
      if (updatedConversations.length >= session.maxQuestions) {
        const finalSession = { ...session, conversations: updatedConversations };
        setSession(finalSession);
        
        // Save completed session to backend
        const sessionData = {
          ...finalSession,
          id: `interview_${Date.now()}`,
          startTime: new Date().toISOString(),
          endTime: new Date().toISOString(),
          status: 'completed',
          overallScore: summary.overall,
          eyeContactScore: eyeContactScore
        };
        await saveSessionToBackend(sessionData);
        
        setInterviewCompleted(true);
        stopCamera();
        
        // Clear localStorage since interview is completed
        localStorage.removeItem('currentInterviewSession');
        
        setIsProcessing(false);
        return;
      }
      
      // Generate next question
       const nextQuestionResponse = await fetch('/api/interview/next-question', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
           jobDescription: session.jobDescription,
           resumeHighlights: session.resumeHighlights,
           conversations: updatedConversations,
           qaIndex: updatedConversations.length + 1
         })
       });
      
      if (!nextQuestionResponse.ok) {
        const errorData = await nextQuestionResponse.json().catch(() => ({}));
        if (errorData.error && errorData.error.includes('quota')) {
          throw new Error('OpenAI API quota exceeded. Please check your API key billing or try again later.');
        }
        throw new Error('Failed to generate next question');
      }
      
      const nextQuestionData = await nextQuestionResponse.json();
      const nextQuestion = nextQuestionData.question;
      
      // Update session
      setSession(prev => ({
        ...prev,
        conversations: updatedConversations,
        currentQuestion: nextQuestion,
        qaIndex: prev.qaIndex + 1
      }));
      
      setCurrentAnswer('');
    } catch (error) {
      console.error('Error processing answer:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error processing your response. Please try again.';
      alert(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  // Reset interview
  const resetInterview = () => {
    setInterviewStarted(false);
    setInterviewCompleted(false);
    setCandidateName('');
    setJobDescription('');
    setResumeHighlights('');
    setCurrentAnswer('');
    setSession({
      name: '',
      jobDescription: '',
      resumeHighlights: '',
      conversations: [],
      currentQuestion: DEFAULT_OPENING_QUESTION,
      qaIndex: 1,
      maxQuestions: 5
    });
    stopCamera();
    
    // Clear localStorage when resetting
    localStorage.removeItem('currentInterviewSession');
  };

  // Interview Setup Phase
  if (!interviewStarted && !interviewCompleted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              AI Mock Interview Setup
            </CardTitle>
            <CardDescription>Set up your personalized AI-powered mock interview</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <Label htmlFor="name">Candidate Name *</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="job">Job Description *</Label>
                <Textarea
                  id="job"
                  placeholder="Paste the job description or role you're interviewing for..."
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={4}
                />
              </div>
              <div>
                <Label htmlFor="resume">Resume Highlights (Optional)</Label>
                <Textarea
                  id="resume"
                  placeholder="Key achievements, skills, and experience from your resume..."
                  value={resumeHighlights}
                  onChange={(e) => setResumeHighlights(e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="questions">Number of Questions</Label>
                <Select value={maxQuestions.toString()} onValueChange={(v) => setMaxQuestions(Number(v))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 Questions</SelectItem>
                    <SelectItem value="5">5 Questions</SelectItem>
                    <SelectItem value="7">7 Questions</SelectItem>
                    <SelectItem value="10">10 Questions</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={startInterview} className="w-full">
              <Play className="mr-2 h-4 w-4" />
              Start AI Interview
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Interview Session Phase
  if (interviewStarted && !interviewCompleted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        {/* Tab Switch Warning - Always Visible */}
        <Alert className="border-orange-500 bg-orange-50">
          <AlertDescription className="text-orange-700 font-medium">
            ⚠️ IMPORTANT: Do not change tabs or switch windows during the interview. This will automatically terminate your session and affect your score.
          </AlertDescription>
        </Alert>

        {/* Camera and Eye Contact Monitoring */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Eye Contact Monitoring
              {isLookingAtCamera && <span className="text-green-500">👁️ Good eye contact!</span>}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                muted
                className="h-32 w-48 rounded-lg border bg-gray-100"
              />
              <canvas
                ref={canvasRef}
                className="hidden"
              />
            </div>
            <div className="flex-1">
              <div className="text-sm text-muted-foreground">Eye Contact Score</div>
              <div className="text-2xl font-bold">{eyeContactScore}%</div>
              <div className={`text-sm ${isLookingAtCamera ? 'text-green-600' : 'text-orange-600'}`}>
                {isLookingAtCamera ? 'Maintaining eye contact' : 'Look at the camera'}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tab Switch Warning */}
        {tabSwitchWarningShown && !isTabVisible && (
          <Alert className="border-red-500 bg-red-50">
            <AlertDescription className="text-red-700 font-medium">
              ⚠️ WARNING: Tab switching detected! Interview will be terminated in 1 second if you don't return to this tab.
              This violates interview integrity guidelines.
            </AlertDescription>
          </Alert>
        )}

        {/* Current Question */}
        <Card>
          <CardHeader>
            <CardTitle>Question {session.qaIndex} of {session.maxQuestions}</CardTitle>
            <CardDescription className="text-lg">{session.currentQuestion}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Type your answer here... Be specific and provide examples."
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              rows={8}
              disabled={isProcessing}
            />
            <div className="flex gap-2">
              <Button 
                onClick={submitAnswer} 
                disabled={!currentAnswer.trim() || isProcessing}
                className="flex-1"
              >
                {isProcessing ? 'Processing...' : 'Submit Answer & Continue'}
              </Button>
              <Button variant="outline" onClick={resetInterview}>
                End Interview
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Previous Q&A History */}
        {session.conversations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Interview Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div ref={listRef} className="max-h-96 space-y-4 overflow-y-auto">
                {session.conversations.map((conv, idx) => (
                  <div key={idx} className="space-y-2 border-b pb-4 last:border-b-0">
                    <div className="font-medium text-blue-600">Q{idx + 1}: {conv.q}</div>
                    <div className="text-sm text-muted-foreground">{conv.a}</div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={conv.eval.coverage >= 80 ? "default" : conv.eval.coverage >= 60 ? "secondary" : "destructive"}>
                        Coverage: {conv.eval.coverage}%
                      </Badge>
                      <Badge variant={conv.eval.clarity >= 80 ? "default" : conv.eval.clarity >= 60 ? "secondary" : "destructive"}>
                        Clarity: {conv.eval.clarity}%
                      </Badge>
                      <Badge variant={conv.eval.eyeContact >= 70 ? "default" : conv.eval.eyeContact >= 50 ? "secondary" : "destructive"}>
                        Eye Contact: {conv.eval.eyeContact}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  // Interview Results Phase
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Overall Performance Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Interview Complete - {session.name}
          </CardTitle>
          <CardDescription>Your AI mock interview results and comprehensive feedback</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Termination Notice */}
          {session.status === 'terminated' && session.terminationReason && (
            <Alert className="border-red-500 bg-red-50 mb-6">
              <AlertDescription className="text-red-700 font-medium">
                🚫 Interview Terminated: {session.terminationReason}
              </AlertDescription>
            </Alert>
          )}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center mb-6">
            <div className="space-y-2">
              <div className={`text-3xl font-bold ${
                summary.overall >= 80 ? 'text-green-600' : 
                summary.overall >= 60 ? 'text-yellow-600' : 'text-red-600'
              }`}>{summary.overall}%</div>
              <div className="text-sm text-muted-foreground">Overall Score</div>
              <Progress value={summary.overall} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className={`text-3xl font-bold ${
                summary.coverage >= 80 ? 'text-green-600' : 
                summary.coverage >= 60 ? 'text-yellow-600' : 'text-red-600'
              }`}>{summary.coverage}%</div>
              <div className="text-sm text-muted-foreground">Content Coverage</div>
              <Progress value={summary.coverage} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className={`text-3xl font-bold ${
                summary.clarity >= 80 ? 'text-green-600' : 
                summary.clarity >= 60 ? 'text-yellow-600' : 'text-red-600'
              }`}>{summary.clarity}%</div>
              <div className="text-sm text-muted-foreground">Communication</div>
              <Progress value={summary.clarity} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className={`text-3xl font-bold ${
                summary.eyeContact >= 70 ? 'text-green-600' : 
                summary.eyeContact >= 50 ? 'text-yellow-600' : 'text-red-600'
              }`}>{summary.eyeContact}%</div>
              <div className="text-sm text-muted-foreground">Eye Contact</div>
              <Progress value={summary.eyeContact} className="h-2" />
            </div>
          </div>
          
          {/* Performance Grade */}
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className={`text-4xl font-bold mb-2 ${
              summary.overall >= 90 ? 'text-green-600' : 
              summary.overall >= 80 ? 'text-blue-600' :
              summary.overall >= 70 ? 'text-yellow-600' :
              summary.overall >= 60 ? 'text-orange-600' : 'text-red-600'
            }`}>
              {summary.overall >= 90 ? 'A+' : 
               summary.overall >= 80 ? 'A' :
               summary.overall >= 70 ? 'B' :
               summary.overall >= 60 ? 'C' : 'D'}
            </div>
            <div className="text-lg font-medium">
              {summary.overall >= 90 ? 'Excellent Performance!' : 
               summary.overall >= 80 ? 'Great Job!' :
               summary.overall >= 70 ? 'Good Performance' :
               summary.overall >= 60 ? 'Room for Improvement' : 'Needs Significant Work'}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Key Strengths and Areas for Improvement */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <Target className="h-5 w-5" />
              Key Strengths
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {summary.coverage >= 80 && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-green-500 rounded-full"></span>Comprehensive content coverage</li>}
              {summary.clarity >= 80 && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-green-500 rounded-full"></span>Clear and articulate communication</li>}
              {summary.eyeContact >= 70 && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-green-500 rounded-full"></span>Good eye contact and engagement</li>}
              {session.conversations.some(c => c.eval.depth >= 80) && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-green-500 rounded-full"></span>Detailed technical explanations</li>}
              {session.conversations.some(c => c.eval.professionalism >= 80) && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-green-500 rounded-full"></span>Professional demeanor</li>}
            </ul>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <BarChart3 className="h-5 w-5" />
              Areas for Improvement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {summary.coverage < 70 && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-orange-500 rounded-full"></span>Provide more comprehensive answers</li>}
              {summary.clarity < 70 && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-orange-500 rounded-full"></span>Improve communication clarity</li>}
              {summary.eyeContact < 60 && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-orange-500 rounded-full"></span>Maintain better eye contact</li>}
              {session.conversations.some(c => c.eval.structure < 70) && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-orange-500 rounded-full"></span>Better structure your responses</li>}
              {session.conversations.some(c => c.eval.specificity < 70) && <li className="flex items-center gap-2"><span className="w-2 h-2 bg-orange-500 rounded-full"></span>Include more specific examples</li>}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Results */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Detailed Question Analysis
          </CardTitle>
          <CardDescription>Individual performance breakdown for each question</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {session.conversations.map((conv, idx) => (
              <div key={idx} className="space-y-4 border-b pb-6 last:border-b-0">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-blue-600 mb-2">Question {idx + 1}</div>
                    <div className="text-sm text-gray-700 mb-3">{conv.q}</div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${
                      (conv.eval.coverage + conv.eval.clarity + conv.eval.depth) / 3 >= 80 ? 'text-green-600' :
                      (conv.eval.coverage + conv.eval.clarity + conv.eval.depth) / 3 >= 60 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {Math.round((conv.eval.coverage + conv.eval.clarity + conv.eval.depth) / 3)}%
                    </div>
                    <div className="text-xs text-muted-foreground">Score</div>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="text-sm font-medium mb-2">Your Answer:</div>
                  <div className="text-sm text-gray-700">{conv.a}</div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-gray-600">Coverage</div>
                    <div className="flex items-center gap-2">
                      <Progress value={conv.eval.coverage} className="h-2 flex-1" />
                      <span className="text-sm font-medium">{conv.eval.coverage}%</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-gray-600">Clarity</div>
                    <div className="flex items-center gap-2">
                      <Progress value={conv.eval.clarity} className="h-2 flex-1" />
                      <span className="text-sm font-medium">{conv.eval.clarity}%</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-gray-600">Depth</div>
                    <div className="flex items-center gap-2">
                      <Progress value={conv.eval.depth} className="h-2 flex-1" />
                      <span className="text-sm font-medium">{conv.eval.depth}%</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-gray-600">Eye Contact</div>
                    <div className="flex items-center gap-2">
                      <Progress value={conv.eval.eyeContact || 0} className="h-2 flex-1" />
                      <span className="text-sm font-medium">{conv.eval.eyeContact || 0}%</span>
                    </div>
                  </div>
                </div>
                
                {conv.eval.suggestions && conv.eval.suggestions.length > 0 && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="text-sm font-medium text-blue-800 mb-2">💡 Improvement Suggestions:</div>
                    <ul className="space-y-1">
                      {conv.eval.suggestions.map((suggestion, i) => (
                        <li key={i} className="text-sm text-blue-700 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 bg-blue-400 rounded-full mt-2 flex-shrink-0"></span>
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Next Steps
          </CardTitle>
          <CardDescription>Continue your interview preparation journey</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <Button onClick={resetInterview} className="flex items-center gap-2">
              <Play className="h-4 w-4" />
              Start New Interview
            </Button>
            <Button variant="outline" onClick={() => {
              const results = {
                candidate: session.name,
                score: summary.overall,
                date: new Date().toLocaleDateString(),
                feedback: session.conversations.map(c => c.eval.suggestions).flat()
              };
              navigator.clipboard.writeText(JSON.stringify(results, null, 2));
              alert('Results copied to clipboard!');
            }} className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Export Results
            </Button>
            <Button variant="outline" onClick={() => {
              const sessionData = {
                ...session,
                endTime: new Date().toISOString(),
                status: 'completed',
                overallScore: summary.overall
              };
              saveSessionToBackend(sessionData);
              alert('Session saved successfully!');
            }} className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Save Session
            </Button>
          </div>
          
          <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
            <div className="text-sm font-medium mb-2">🎯 Recommended Next Steps:</div>
            <ul className="text-sm space-y-1 text-gray-700">
              <li>• Practice the areas marked for improvement</li>
              <li>• Review your answers and refine your examples</li>
              <li>• Work on maintaining consistent eye contact</li>
              <li>• Try different interview types (technical, behavioral, etc.)</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Score({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="text-muted-foreground">{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
}
