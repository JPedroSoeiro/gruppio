"use client";

import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

interface AccordionProps {
  title: string;
  icon?: string;
  subtitle?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

export default function Accordion({
  title,
  icon,
  subtitle,
  defaultOpen = false,
  children,
}: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const containerRef = useRef<HTMLDivElement>(null);

  function toggle() {
    const willOpen = !open;
    setOpen(willOpen);
    if (willOpen) {
      // wait for the expand transition so the container's real height is scrolled into view
      setTimeout(() => {
        containerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "end",
        });
      }, 320);
    }
  }

  return (
    <div
      ref={containerRef}
      className="overflow-hidden rounded-xl border border-purple-100 bg-white"
    >
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer hover:bg-purple-50/50"
      >
        <span className="flex items-center gap-2 font-semibold text-purple-900">
          {icon && <span className="text-lg">{icon}</span>}
          {title}
          {subtitle && (
            <span className="hidden text-sm font-normal text-zinc-400 sm:inline">
              &middot; {subtitle}
            </span>
          )}
        </span>
        <span
          className={cn(
            "text-purple-500 transition-transform duration-200",
            open && "rotate-180"
          )}
        >
          ▾
        </span>
      </button>
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-in-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          <div className="border-t border-purple-100 p-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
