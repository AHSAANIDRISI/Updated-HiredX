import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { TextScroll } from "@/components/ui/text-scroll";
import WrapButton from "@/components/ui/wrap-button";
import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  MessageSquare,
  ScanBarcode,
  ShieldCheck,
  Users,
  Database,
  UploadCloud,
  ArrowRightCircle,
  ArrowDownCircle,
  Briefcase,
  BarChart3,
  GraduationCap,
} from "lucide-react";

export default function Index() {
  return (
    <div className="space-y-16">
      <Hero />
      <FeatureGrid />
      <HowItWorks />
      <WhyChoose />
      <CallToAction />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5">
      <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative px-6 py-16 md:px-12 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <Badge className="mb-4 rounded-full text-xs font-semibold px-2.5 py-0.5">
            AI-powered
          </Badge>
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight sm:text-5xl">
            <span className="inline-block w-[24em] max-w-full whitespace-nowrap overflow-x-hidden border-r-2 border-foreground/80 animate-typewriter-cursor pb-0.5">
              Bridge Campus Talent to Careers
            </span>
            <br />
            &nbsp;with
            <span className="block bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              {" "}
              HiredX
            </span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            AI-powered platform connecting Students, TPOs & Recruiters.
          </p>
          <div className="mt-2 text-sm text-foreground/80">
            ✔ Resume Scanner · ✔ Mock Interviews · ✔ Job Board · ✔ Analytics
          </div>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <WrapButton href="https://6d58d0d8f2e54ea9bc1da1ba751f9479-955983b0de7d44079f0f8a6a8.fly.dev/dashboard/student">
              Student Dashboard
            </WrapButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function FeatureGrid() {
  const features = [
    {
      icon: ScanBarcode,
      title: "Smart Resume Scanner",
      desc: "Instant feedback & improvements",
      href: "/resume-scanner",
    },
    {
      icon: MessageSquare,
      title: "AI Mock Interviews",
      desc: "Practice & boost readiness score",
      href: "/mock-interview",
    },
    {
      icon: Briefcase,
      title: "Job Board",
      desc: "Find roles that match your skills",
      href: "/job-fair",
    },
    {
      icon: Users,
      title: "TPO & Recruiter Tools",
      desc: "Post jobs, notices & track placements",
      href: "/dashboard/tpo",
    },
    {
      icon: GraduationCap,
      title: "Training Programs",
      desc: "Learn with videos and quizzes",
      href: "/training",
    },
    {
      icon: BarChart3,
      title: "Analytics & Reports",
      desc: "Insights for TPOs and recruiters",
      href: "/dashboard/tpo",
    },
  ];
  return (
    <section id="features">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold md:text-3xl">Key Features</h2>
        <p className="mt-2 text-muted-foreground">
          Everything you need to power campus placements.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <Link to={f.href} className="block">
              <Card className="h-full transition-colors hover:bg-secondary/50">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                      <f.icon className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-xl">{f.title}</CardTitle>
                  </div>
                  <CardDescription>{f.desc}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      title: "Students upload resumes & practice interviews",
      icon: UploadCloud,
      desc: "Scan your resume, get AI feedback, and practice with mock interviews.",
    },
    {
      title: "TPOs upload notices, recruiters post jobs",
      icon: Users,
      desc: "Centralized updates from TPOs and live job postings from recruiters.",
    },
    {
      title: "AI + Admin validates → Students get matches & offers",
      icon: ShieldCheck,
      desc: "Verified data powers eligibility checks, matches, and timely offers.",
    },
  ];
  return (
    <section>
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold md:text-3xl">How It Works</h2>
        <p className="mt-2 text-muted-foreground">
          Three simple steps to streamline campus placements.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((s, i) => (
          <Card key={s.title}>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  <s.icon className="h-5 w-5" />
                </div>
                <div className="rounded-full bg-secondary px-2 py-0.5 text-xs">
                  Step {i + 1}
                </div>
              </div>
              <CardTitle className="text-lg">{s.title}</CardTitle>
              <CardDescription>{s.desc}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  );
}

function PreviewDashboards() {
  return (
    <section className="grid gap-6 lg:grid-cols-2" />
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
  trend?: "up" | "down";
}) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}

function WhyChoose() {
  const benefits = [
    {
      title: "⚡ Faster placements",
      desc: "Automations and AI shorten cycles from application to offer.",
    },
    {
      title: "\u00A0🤝 Seamless recruiter–student–TPO collaboration",
      desc: "Unified workflows and messaging keep everyone aligned.",
    },
    {
      title: "📊 Data-driven insights for smarter career choices",
      desc: "Dashboards and analytics guide actions for better outcomes.",
    },
  ];
  return (
    <section>
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold md:text-3xl">Why Choose HiredX</h2>
        <p className="mt-2 text-muted-foreground">
          Outcomes-focused platform built for modern campuses.
        </p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {benefits.map((b) => (
          <Card key={b.title} className="h-full">
            <CardHeader>
              <CardTitle className="text-lg">{b.title}</CardTitle>
              <CardDescription>{b.desc}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  );
}

function UploadsFlowChart() {
  const pill = (text: string) => (
    <span className="rounded-md bg-secondary px-2 py-1 text-xs text-muted-foreground">
      {text}
    </span>
  );
  return (
    <section className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold md:text-3xl">Uploads & Data Flow</h2>
        <p className="mt-2 text-muted-foreground">
          How TPOs and Recruiters upload data and how students access it
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UploadCloud className="h-5 w-5 text-primary" /> TPO Uploads
              </CardTitle>
              <CardDescription>
                Flows into Student Dashboard and Admin Database
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {pill("Training Materials")}
                {pill("Placement Notices")}
                {pill("Performance Reports")}
                {pill("Event Schedules")}
                {pill("Shortlists")}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <ArrowRightCircle className="h-4 w-4 text-primary" /> Admin
                Database
                <ArrowRightCircle className="h-4 w-4 text-primary" /> Student
                Dashboard
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UploadCloud className="h-5 w-5 text-primary" /> Recruiter
                Uploads
              </CardTitle>
              <CardDescription>
                Feeds Job Board and Student Dashboard; stored in Admin Database
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {pill("Job Descriptions")}
                {pill("Company Profiles")}
                {pill("Eligibility Criteria")}
                {pill("Drive Details")}
                {pill("Offer Letters")}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <ArrowRightCircle className="h-4 w-4 text-primary" /> Admin
                Database
                <ArrowRightCircle className="h-4 w-4 text-primary" /> Job Board
                <ArrowRightCircle className="h-4 w-4 text-primary" /> Student
                Dashboard
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" /> Admin Database
              </CardTitle>
              <CardDescription>Storage & verification</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div>• Validates uploads</div>
              <div>• Versioned storage</div>
              <div>• Exposes verified data to dashboards</div>
              <div className="mt-4 inline-flex items-center gap-2 text-foreground">
                <ArrowDownCircle className="h-4 w-4 text-primary" /> Student
                Dashboard
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Student Dashboard</CardTitle>
              <CardDescription>
                Consolidates uploads and insights
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div>• Notices, schedules, shortlists</div>
              <div>• JD matches, eligibility, offers</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Job Board</CardTitle>
              <CardDescription>Populated by Recruiter uploads</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div>• Live JDs and company profiles</div>
              <div>• Eligibility and drive details</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Student Access</CardTitle>
              <CardDescription>Where students consume data</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {pill("Training Programs")}
              {pill("Job Board")}
              {pill("Mock Interview Results")}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

function CallToAction() {
  return (
    <section className="rounded-2xl border bg-muted/30 p-8 text-center md:p-12">
      <h2 className="text-2xl font-bold md:text-3xl">
        Join the Future of Campus Placements as
      </h2>
      <div className="mt-2 text-lg md:text-xl font-semibold text-foreground">
        <TextScroll text="STUDENT • TPO • RECRUITER" default_velocity={5} className="text-muted-foreground/70" />
      </div>
    </section>
  );
}

function DroppingTexts() {
  return (
    <span className="relative flex h-[20px] w-[320px] flex-col items-center justify-center text-center font-bold">
      <span className="absolute left-0 top-0 box-content opacity-0 [font-size:0px] font-medium shadow-[0_60px_25px_-20px_rgba(0,0,0,0.5)] animate-roll">
        STUDENT
      </span>
      <span
        className="absolute left-0 top-0 box-content opacity-0 [font-size:0px] font-medium shadow-[0_60px_25px_-20px_rgba(0,0,0,0.5)] animate-roll"
        style={{ animationDelay: "1s" }}
      >
        TPO
      </span>
      <span
        className="absolute left-0 top-0 box-content opacity-0 [font-size:0px] font-medium shadow-[0_60px_25px_-20px_rgba(0,0,0,0.5)] animate-roll"
        style={{ animationDelay: "2s" }}
      >
        RECRUITER
      </span>
    </span>
  );
}
