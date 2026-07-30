"use client";

import { useEffect, useId, useRef, useState } from "react";

function hsl(varName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  return value ? `hsl(${value})` : fallback;
}

function useIsDark(): boolean {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    setIsDark(root.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(root.classList.contains("dark"));
    });
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

type MermaidDiagramProps = {
  chart: string;
  className?: string;
};

export function MermaidDiagram({ chart, className }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const isDark = useIsDark();
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  useEffect(() => {
    let cancelled = false;

    async function render() {
      setStatus("loading");
      const { default: mermaid } = await import("mermaid");

      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "loose",
        fontFamily: "inherit",
        theme: "base",
        themeVariables: {
          background: hsl("--background", "#faf8f5"),
          primaryColor: hsl("--muted", "#e9e1d4"),
          primaryTextColor: hsl("--foreground", "#3a2820"),
          primaryBorderColor: hsl("--primary", "#d97642"),
          lineColor: hsl("--muted-foreground", "#6b5644"),
          textColor: hsl("--foreground", "#3a2820"),
          mainBkg: hsl("--muted", "#e9e1d4"),
          nodeBorder: hsl("--primary", "#d97642"),
          clusterBkg: hsl("--background", "#faf8f5"),
          clusterBorder: hsl("--border", "#dad0c2"),
          edgeLabelBackground: hsl("--background", "#faf8f5"),
          actorBkg: hsl("--muted", "#e9e1d4"),
          actorBorder: hsl("--primary", "#d97642"),
          actorTextColor: hsl("--foreground", "#3a2820"),
          actorLineColor: hsl("--muted-foreground", "#6b5644"),
          signalColor: hsl("--muted-foreground", "#6b5644"),
          signalTextColor: hsl("--foreground", "#3a2820"),
          labelBoxBkgColor: hsl("--muted", "#e9e1d4"),
          labelBoxBorderColor: hsl("--primary", "#d97642"),
          labelTextColor: hsl("--foreground", "#3a2820"),
          loopTextColor: hsl("--foreground", "#3a2820"),
          noteBkgColor: hsl("--secondary", "#e8b86d"),
          noteTextColor: hsl("--foreground", "#3a2820"),
          noteBorderColor: hsl("--border", "#dad0c2"),
          activationBkgColor: hsl("--accent", "#f4c95d"),
          activationBorderColor: hsl("--primary", "#d97642"),
        },
      });

      try {
        const { svg } = await mermaid.render(`mmd-${rawId}`, chart);
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg;
          setStatus("ready");
        }
      } catch {
        if (!cancelled) setStatus("error");
      }
    }

    render();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chart, rawId, isDark]);

  return (
    <div className={className}>
      {status === "loading" && (
        <div className="flex items-center justify-center h-40 text-sm text-muted-foreground">
          Loading diagram…
        </div>
      )}
      {status === "error" && (
        <div className="flex items-center justify-center h-40 text-sm text-destructive">
          Couldn&apos;t render this diagram.
        </div>
      )}
      <div
        ref={containerRef}
        className={status === "ready" ? "[&_svg]:mx-auto" : "hidden"}
      />
    </div>
  );
}
