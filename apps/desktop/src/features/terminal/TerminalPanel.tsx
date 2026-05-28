import { useRef, useEffect, useState } from "react";
import { useTerminalStore, type EntryType } from "@/stores/terminalStore";
import { cn } from "@/lib/utils";
import { Trash2, ChevronDown, ChevronUp } from "lucide-react";

const FILTER_LABELS: { value: EntryType | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ai", label: "AI" },
  { value: "verify", label: "Verify" },
  { value: "system", label: "System" },
  { value: "error", label: "Error" },
];

const ENTRY_COLORS: Record<EntryType, string> = {
  ai: "text-blue-400",
  verify: "text-purple-400",
  system: "text-muted-foreground",
  error: "text-red-400",
};

const ENTRY_PREFIXES: Record<EntryType, string> = {
  ai: "▸ ai",
  verify: "▸ verify",
  system: "▸ sys",
  error: "✗ err",
};

interface TerminalPanelProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function TerminalPanel({ collapsed, onToggle }: TerminalPanelProps) {
  const { entries, filter, clear, setFilter } = useTerminalStore();
  const bottomRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  const filtered = filter === "all" ? entries : entries.filter((e) => e.type === filter);

  useEffect(() => {
    if (autoScroll) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [filtered.length, autoScroll]);

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  };

  return (
    <div
      className={cn(
        "flex flex-col border-t bg-zinc-950 transition-all duration-200",
        collapsed ? "h-8" : "h-48"
      )}
    >
      {/* Toolbar */}
      <div className="flex h-8 shrink-0 items-center gap-1 border-b border-zinc-800 px-3">
        <button
          onClick={onToggle}
          className="mr-1 text-zinc-500 hover:text-zinc-300 transition-colors"
          title={collapsed ? "Expand terminal" : "Collapse terminal"}
        >
          {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>

        <span className="text-xs font-mono text-zinc-500 mr-2">terminal</span>

        {!collapsed && (
          <>
            <div className="flex gap-0.5">
              {FILTER_LABELS.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={cn(
                    "px-2 py-0.5 rounded text-xs transition-colors font-mono",
                    filter === value
                      ? "bg-zinc-700 text-zinc-200"
                      : "text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={() => setAutoScroll((v) => !v)}
                className={cn(
                  "text-xs font-mono transition-colors",
                  autoScroll ? "text-blue-400" : "text-zinc-600 hover:text-zinc-400"
                )}
                title="Toggle auto-scroll"
              >
                scroll
              </button>
              <button
                onClick={clear}
                className="text-zinc-600 hover:text-zinc-400 transition-colors"
                title="Clear terminal"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Output area */}
      {!collapsed && (
        <div
          className="flex-1 overflow-y-auto px-3 py-2 font-mono text-xs"
          onScroll={(e) => {
            const el = e.currentTarget;
            const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 20;
            setAutoScroll(atBottom);
          }}
        >
          {filtered.length === 0 ? (
            <span className="text-zinc-600">No output yet.</span>
          ) : (
            filtered.map((entry) => (
              <div key={entry.id} className="flex gap-2 leading-5">
                <span className="text-zinc-700 shrink-0">{formatTime(entry.timestamp)}</span>
                <span className={cn("shrink-0", ENTRY_COLORS[entry.type])}>
                  {ENTRY_PREFIXES[entry.type]}
                  {entry.source ? `[${entry.source}]` : ""}
                </span>
                <span className="text-zinc-300 whitespace-pre-wrap break-all">{entry.content}</span>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
