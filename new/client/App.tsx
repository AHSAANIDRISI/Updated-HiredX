import "./global.css";

import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SupabaseProvider } from "@/hooks/use-supabase";
import { ClerkProvider } from "@clerk/clerk-react";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AppShell from "@/components/layout/AppShell";
import StudentDashboard from "@/pages/dashboard/Student";
import RecruiterDashboard from "@/pages/dashboard/Recruiter";
import TPODashboard from "@/pages/dashboard/Tpo";
import Training from "@/pages/Training";
import Resources from "@/pages/Resources";
import ResumeScanner from "@/pages/ResumeScanner";
import MockInterview from "@/pages/MockInterview";
import JobFair from "@/pages/JobFair";
import TestJobs from "@/pages/TestJobs";
import Messaging from "@/pages/Messaging";
import ChatThread from "@/pages/messaging/Chat";

import ProfileAnalysis from "@/pages/ProfileAnalysis";
import Notifications from "@/pages/Notifications";
import SignIn from "@/components/auth/SignIn";
import SignUp from "@/components/auth/SignUp";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import VerificationRequestPage from "@/pages/VerificationRequestPage";
import VerificationManagementPage from "@/pages/VerificationManagementPage";
import TPOConfig from "@/pages/admin/TPOConfig";
import RecruiterConfig from "@/pages/admin/RecruiterConfig";
import PreloaderDemo from "@/pages/PreloaderDemo";

const queryClient = new QueryClient();

// Import your publishable key
const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Publishable Key");
}

const App = () => {

  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <SupabaseProvider>
            <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
              <Routes>
                <Route path="/" element={<AppShell />}>
                  <Route index element={<Index />} />
                  <Route path="student" element={
                    <ProtectedRoute requiredRole="student">
                      <StudentDashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="recruiter" element={
                    <ProtectedRoute requiredRole="recruiter">
                      <RecruiterDashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="tpo" element={
                    <ProtectedRoute requiredRole="tpo">
                      <TPODashboard />
                    </ProtectedRoute>
                  } />
                  <Route path="training" element={
                    <ProtectedRoute>
                      <Training />
                    </ProtectedRoute>
                  } />
                  <Route path="resources" element={
                    <ProtectedRoute>
                      <Resources />
                    </ProtectedRoute>
                  } />
                  <Route path="resume-scanner" element={
                    <ProtectedRoute>
                      <ResumeScanner />
                    </ProtectedRoute>
                  } />
                  <Route path="mock-interview" element={
                    <ProtectedRoute>
                      <MockInterview />
                    </ProtectedRoute>
                  } />
                  <Route path="job-fair" element={
                    <ProtectedRoute>
                      <JobFair />
                    </ProtectedRoute>
                  } />
                  <Route path="test-jobs" element={
                    <ProtectedRoute>
                      <TestJobs />
                    </ProtectedRoute>
                  } />
                  <Route path="messaging" element={
                    <ProtectedRoute>
                      <Messaging />
                    </ProtectedRoute>
                  } />
                  <Route path="messaging/:threadId" element={
                    <ProtectedRoute>
                      <ChatThread />
                    </ProtectedRoute>
                  } />
                  <Route path="profile-analysis" element={
                    <ProtectedRoute>
                      <ProfileAnalysis />
                    </ProtectedRoute>
                  } />
                  <Route path="notifications" element={
                    <ProtectedRoute>
                      <Notifications />
                    </ProtectedRoute>
                  } />
                  <Route path="verification-request" element={
                    <ProtectedRoute>
                      <VerificationRequestPage />
                    </ProtectedRoute>
                  } />
                  <Route path="verification-management" element={
                    <ProtectedRoute requiredRole="tpo">
                      <VerificationManagementPage />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/tpo-config" element={
                    <ProtectedRoute requiredRole="admin">
                      <TPOConfig />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/recruiter-config" element={
                    <ProtectedRoute requiredRole="admin">
                      <RecruiterConfig />
                    </ProtectedRoute>
                  } />
                  <Route path="/preloader-demo" element={<PreloaderDemo />} />
                  <Route path="*" element={<NotFound />} />
                </Route>

                <Route path="/sign-in" element={<SignIn />} />
                <Route path="/sign-up" element={<SignUp />} />
              </Routes>
            </ClerkProvider>
          </SupabaseProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
};

createRoot(document.getElementById("root")!).render(<App />);
