import { Link, NavLink, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, Menu, Lock } from "lucide-react";
import ThemeToggleButton from "@/components/ui/theme-toggle-button";
import { Button } from "@/components/ui/button";
import { useUser, SignInButton } from "@clerk/clerk-react";
import UserButton from "@/components/auth/UserButton";
import { useRoleAccess } from "@/hooks/useRoleAccess";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useEffect, useState } from "react";

function useTheme() {
  const getPreferred = () =>
    (localStorage.getItem("hiredx_theme") as "light" | "dark" | null) ||
    (window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light");
  const apply = (t: "light" | "dark") => {
    const root = document.documentElement;
    root.classList.toggle("dark", t === "dark");
    localStorage.setItem("hiredx_theme", t);
  };
  const init = () => apply(getPreferred());
  return { getPreferred, apply, init };
}

export default function AppHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { getPreferred, apply, init } = useTheme();
  const { isSignedIn, user } = useUser();
  const { roleData } = useRoleAccess();

  // initialize theme on mount
  useEffect(() => {
    if (typeof document !== "undefined") init();
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            className="md:hidden inline-flex items-center justify-center rounded-md p-2 hover:bg-secondary"
            aria-label="Toggle navigation"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link
            to="/"
            className="flex items-center gap-2 font-extrabold text-lg"
          >
            <img
              src="/logo.png"
              alt="HiredX logo"
              className="h-8 w-auto"
            />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              HiredX
            </span>
          </Link>
          <nav className="ml-6 hidden md:flex items-center gap-2 text-sm">
            <NavItem to="/" label="Home" />
            <NavItem to="/training" label="Training" />
            <NavItem to="/resources" label="Resources" />
            <NavItem to="/job-fair" label="Job Fair" />
            <NavItem to="/resume-scanner" label="Resume Scanner" />
            <NavItem to="/mock-interview" label="Mock Interview" />
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="hidden sm:inline-flex">
                Select Role <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Go to dashboard</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate("/student")}>
                   Student
                 </DropdownMenuItem>
                 <DropdownMenuItem onClick={() => {
                   if (roleData?.canAccessRole('recruiter')) {
                     navigate('/recruiter');
                   } else {
                     navigate('/verification/recruiter');
                   }
                 }}>
                   <div className="flex items-center justify-between w-full">
                     <span>Recruiter</span>
                     {!roleData?.canAccessRole('recruiter') && <Lock className="h-4 w-4" />}
                   </div>
                 </DropdownMenuItem>
                 <DropdownMenuItem onClick={() => {
                   if (roleData?.canAccessRole('tpo')) {
                     navigate('/tpo');
                   } else {
                     navigate('/verification/tpo');
                   }
                 }}>
                   <div className="flex items-center justify-between w-full">
                     <span>TPO</span>
                     {!roleData?.canAccessRole('tpo') && <Lock className="h-4 w-4" />}
                   </div>
                 </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <ThemeToggleButton
            showLabel={false}
            variant="circle-blur"
            start="top-right"
          />
          <Link to="/notifications" aria-label="Notifications (F8)">
            <Button variant="ghost" size="icon">
              <Bell className="h-5 w-5" />
            </Button>
          </Link>
          
          {/* Authentication */}
          {isSignedIn ? (
            <UserButton />
          ) : (
            <SignInButton mode="redirect">
              <Button>Sign In</Button>
            </SignInButton>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t bg-background">
          <div className="container py-2 grid gap-1">
            <MobileNavItem
              href="/"
              label="Home"
              onClick={() => setMobileOpen(false)}
            />
            <MobileNavItem
              href="/training"
              label="Training"
              onClick={() => setMobileOpen(false)}
            />
            <MobileNavItem
              href="/resources"
              label="Resources"
              onClick={() => setMobileOpen(false)}
            />
            <MobileNavItem
              href="/job-fair"
              label="Job Fair"
              onClick={() => setMobileOpen(false)}
            />

            <MobileNavItem
              href="/resume-scanner"
              label="Resume Scanner"
              onClick={() => setMobileOpen(false)}
            />
            <MobileNavItem
              href="/mock-interview"
              label="Mock Interview"
              onClick={() => setMobileOpen(false)}
            />
            <MobileNavItem
              href="/notifications"
              label="Notifications"
              onClick={() => setMobileOpen(false)}
            />
            <div className="grid gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/student");
                }}
              >
                Student Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setMobileOpen(false);
                  if (roleData?.canAccessRole('recruiter')) {
                    navigate('/recruiter');
                  } else {
                    navigate('/verification/recruiter');
                  }
                }}
              >
                <div className="flex items-center justify-between w-full">
                  <span>Recruiter Dashboard</span>
                  {!roleData?.canAccessRole('recruiter') && <Lock className="h-4 w-4" />}
                </div>
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setMobileOpen(false);
                  if (roleData?.canAccessRole('tpo')) {
                    navigate('/tpo');
                  } else {
                    navigate('/verification/tpo');
                  }
                }}
              >
                <div className="flex items-center justify-between w-full">
                  <span>TPO Dashboard</span>
                  {!roleData?.canAccessRole('tpo') && <Lock className="h-4 w-4" />}
                </div>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `rounded-md px-3 py-2 transition-colors hover:bg-secondary ${isActive ? "text-foreground" : "text-muted-foreground"}`
      }
    >
      {label}
    </NavLink>
  );
}

function MobileNavItem({
  href,
  label,
  onClick,
}: {
  href: string;
  label: string;
  onClick?: () => void;
}) {
  return (
    <Link
      to={href}
      onClick={onClick}
      className="rounded-md px-3 py-2 text-sm hover:bg-secondary"
    >
      {label}
    </Link>
  );
}
