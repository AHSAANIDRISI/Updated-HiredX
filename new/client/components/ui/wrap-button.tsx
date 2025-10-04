import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils";

export interface WrapButtonProps {
  className?: string;
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
}

export const WrapButton: React.FC<WrapButtonProps> = ({
  className,
  children,
  href,
  onClick,
}) => {
  const Inner = (
    <div
      className={cn(
        "group cursor-pointer border border-[#3B3A3A] bg-[#151515] gap-2 h-[64px] flex items-center p-[11px] rounded-full",
        className,
      )}
      onClick={href ? undefined : onClick}
      role={href ? undefined : "button"}
      tabIndex={href ? -1 : 0}
    >
      <div className="border border-[#3B3A3A] bg-[#664AE2] h-[43px] rounded-full flex items-center justify-center text-white">
        <GraduationCap className="mx-2" />
        <p className="font-medium tracking-tight mr-3 ml-1 flex items-center gap-2 justify-center">
          {children}
        </p>
      </div>
      <div className="text-[#3b3a3a] group-hover:ml-2 ease-in-out transition-all size-[26px] flex items-center justify-center rounded-full border-2 border-[#3b3a3a]">
        <ArrowRight
          size={18}
          className="group-hover:rotate-45 ease-in-out transition-all"
        />
      </div>
    </div>
  );

  if (href) {
    return (
      <div className="flex items-center justify-center">
        <Link
          to={href}
          aria-label={typeof children === "string" ? children : "Open link"}
        >
          {Inner}
        </Link>
      </div>
    );
  }

  return <div className="flex items-center justify-center">{Inner}</div>;
};

export default WrapButton;
