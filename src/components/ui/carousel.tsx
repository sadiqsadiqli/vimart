"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

type Props = { title: string; action?: ReactNode; itemClassName: string; children: ReactNode };

/** Brauzerin öz sürüşdürməsi üzərində karusel: barmaqla, klaviatura və düymələrlə işləyir. */
export function Carousel({ title, action, itemClassName, children }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const update = () => setEdges({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const move = (direction: 1 | -1) => {
    const el = list.current;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <h2 className="text-2xl font-extrabold tracking-tight lg:text-3xl">{title}</h2>
        {action}
        <div className={cn("ml-auto hidden gap-2 md:flex", edges.start && edges.end && "md:hidden")}>
          <Button variant="outline" size="icon" aria-label={`${title}: geri`} disabled={edges.start} onClick={() => move(-1)}>
            <ChevronLeft aria-hidden />
          </Button>
          <Button variant="outline" size="icon" aria-label={`${title}: irəli`} disabled={edges.end} onClick={() => move(1)}>
            <ChevronRight aria-hidden />
          </Button>
        </div>
      </div>
      {/* p-1: fokus halqası kəsilməsin */}
      <ul ref={list} className="relative -mx-1 mt-5 flex snap-x scroll-pl-1 gap-4 overflow-x-auto p-1 [scrollbar-width:none] lg:gap-6 [&::-webkit-scrollbar]:hidden">
        {Children.map(children, (child) => (
          <li className={cn("shrink-0 snap-start", itemClassName)}>{child}</li>
        ))}
      </ul>
    </>
  );
}
