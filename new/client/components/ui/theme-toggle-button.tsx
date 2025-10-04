import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createAnimation, AnimationStart, AnimationVariant } from "@/components/ui/theme-animations";

export default function ThemeToggleButton({
  showLabel,
  variant = "circle",
  start = "top-right",
  url,
  className,
}: {
  showLabel?: boolean;
  variant?: AnimationVariant;
  start?: AnimationStart;
  url?: string; // for variant="gif"
  className?: string;
}) {
  const isDark = () => typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  const [dark, setDark] = useState(isDark());

  useEffect(() => {
    const t = localStorage.getItem("hiredx_theme") as "light" | "dark" | null;
    if (t) {
      document.documentElement.classList.toggle("dark", t === "dark");
      setDark(t === "dark");
    }
  }, []);

  function toggleWithAnimation() {
    const nextDark = !isDark();
    const docAny = document as any;
    if (typeof docAny.startViewTransition === "function") {
      const { name, css } = createAnimation(variant, start, url);
      const styleId = `vt-style-${name}`;
      let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = styleId;
        styleEl.textContent = css;
        document.head.appendChild(styleEl);
      }
      docAny.startViewTransition(() => {
        document.documentElement.classList.toggle("dark", nextDark);
        localStorage.setItem("hiredx_theme", nextDark ? "dark" : "light");
        setDark(nextDark);
      }).finished.catch(() => {}).finally(() => {
        // keep style for reuse; or remove if variant changes
      });
      return;
    }

    // Fallback without View Transitions
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("hiredx_theme", nextDark ? "dark" : "light");
    setDark(nextDark);
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      className={className}
      onClick={toggleWithAnimation}
      title={dark ? "Switch to light" : "Switch to dark"}
    >
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      {showLabel ? (
        <span className="ml-2 text-xs hidden sm:inline">{dark ? "Light" : "Dark"}</span>
      ) : null}
    </Button>
  );
}
