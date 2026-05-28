import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { invoke } from "@tauri-apps/api/core";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { Artifact } from "@/types";
import { formatDate } from "@/lib/utils";
import { Clock, GitCompare, Eye, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface ArtifactVersion {
  id: string;
  artifactId: string;
  content: string;
  createdBy?: string;
  createdAt: string;
}

type Tab = "view" | "diff" | "history";

interface ArtifactViewerProps {
  artifact: Artifact;
  onRestored?: (artifact: Artifact) => void;
}

export function ArtifactViewer({ artifact, onRestored }: ArtifactViewerProps) {
  const [tab, setTab] = useState<Tab>("view");
  const [versions, setVersions] = useState<ArtifactVersion[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<ArtifactVersion | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    setTab("view");
    setVersions([]);
    setSelectedVersion(null);
  }, [artifact.id]);

  const loadHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const history = await invoke<ArtifactVersion[]>("get_artifact_history", {
        artifactId: artifact.id,
      });
      setVersions(history);
      if (history.length > 0) setSelectedVersion(history[0]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleTabChange = (t: Tab) => {
    setTab(t);
    if ((t === "history" || t === "diff") && versions.length === 0) {
      loadHistory();
    }
  };

  const handleRestore = async (version: ArtifactVersion) => {
    setIsRestoring(true);
    try {
      const restored = await invoke<Artifact>("restore_artifact_version", {
        artifactId: artifact.id,
        versionId: version.id,
      });
      onRestored?.(restored);
      setTab("view");
    } catch (e) {
      console.error(e);
    } finally {
      setIsRestoring(false);
    }
  };

  // Simple line-diff between two strings
  const computeDiff = (oldText: string, newText: string) => {
    const oldLines = oldText.split("\n");
    const newLines = newText.split("\n");
    const result: { type: "same" | "add" | "remove"; text: string }[] = [];

    const maxLen = Math.max(oldLines.length, newLines.length);
    for (let i = 0; i < maxLen; i++) {
      const o = oldLines[i];
      const n = newLines[i];
      if (o === undefined) {
        result.push({ type: "add", text: n });
      } else if (n === undefined) {
        result.push({ type: "remove", text: o });
      } else if (o === n) {
        result.push({ type: "same", text: n });
      } else {
        result.push({ type: "remove", text: o });
        result.push({ type: "add", text: n });
      }
    }
    return result;
  };

  const diffTarget = selectedVersion?.content ?? "";
  const diffLines = computeDiff(diffTarget, artifact.content);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="shrink-0 border-b pb-0 pt-4 px-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{artifact.name}</span>
            <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">{artifact.type}</span>
          </div>
          <span className="text-xs text-muted-foreground">Updated {formatDate(artifact.updatedAt)}</span>
        </div>

        {/* Tab bar */}
        <div className="flex gap-0 -mb-px">
          {(["view", "diff", "history"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => handleTabChange(t)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-sm border-b-2 transition-colors capitalize",
                tab === t
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {t === "view" && <Eye className="h-3.5 w-3.5" />}
              {t === "diff" && <GitCompare className="h-3.5 w-3.5" />}
              {t === "history" && <Clock className="h-3.5 w-3.5" />}
              {t}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-auto p-0">
        {/* View tab */}
        {tab === "view" && (
          <div className="p-6">
            <article className="prose prose-zinc max-w-none dark:prose-invert">
              <ReactMarkdown
                components={{
                  h1: ({ children }) => <h1 className="text-2xl font-bold mt-8 mb-4 first:mt-0">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-xl font-semibold mt-6 mb-3">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-lg font-medium mt-4 mb-2">{children}</h3>,
                  p: ({ children }) => <p className="mb-4 leading-7">{children}</p>,
                  ul: ({ children }) => <ul className="mb-4 list-disc pl-6 space-y-1">{children}</ul>,
                  ol: ({ children }) => <ol className="mb-4 list-decimal pl-6 space-y-1">{children}</ol>,
                  li: ({ children }) => <li className="leading-7">{children}</li>,
                  code: ({ className, children }) => {
                    const isInline = !className;
                    if (isInline) return <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">{children}</code>;
                    return <code className="block overflow-x-auto rounded-lg bg-zinc-900 p-4 font-mono text-sm text-zinc-100">{children}</code>;
                  },
                  pre: ({ children }) => <pre className="mb-4">{children}</pre>,
                  blockquote: ({ children }) => <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">{children}</blockquote>,
                }}
              >
                {artifact.content}
              </ReactMarkdown>
            </article>
          </div>
        )}

        {/* Diff tab */}
        {tab === "diff" && (
          <div className="h-full flex flex-col">
            {isLoadingHistory ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading history…</div>
            ) : versions.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No previous versions to diff.</div>
            ) : (
              <>
                <div className="flex items-center gap-2 border-b px-4 py-2 text-xs text-muted-foreground">
                  <span>Comparing</span>
                  <select
                    className="rounded border border-input bg-background px-2 py-1 text-xs"
                    value={selectedVersion?.id ?? ""}
                    onChange={(e) => {
                      const v = versions.find((x) => x.id === e.target.value);
                      setSelectedVersion(v ?? null);
                    }}
                  >
                    {versions.map((v) => (
                      <option key={v.id} value={v.id}>
                        {formatDate(v.createdAt)} by {v.createdBy ?? "system"}
                      </option>
                    ))}
                  </select>
                  <span>→ current</span>
                </div>
                <div className="flex-1 overflow-auto font-mono text-xs p-4 space-y-0.5">
                  {diffLines.map((line, i) => (
                    <div
                      key={i}
                      className={cn(
                        "px-2 py-0.5 rounded whitespace-pre-wrap",
                        line.type === "add" && "bg-green-500/10 text-green-700 dark:text-green-400",
                        line.type === "remove" && "bg-red-500/10 text-red-700 dark:text-red-400 line-through opacity-60",
                        line.type === "same" && "text-muted-foreground"
                      )}
                    >
                      {line.type === "add" ? "+ " : line.type === "remove" ? "- " : "  "}
                      {line.text}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* History tab */}
        {tab === "history" && (
          <div className="h-full overflow-auto">
            {isLoadingHistory ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading…</div>
            ) : versions.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No version history yet.</div>
            ) : (
              <div className="divide-y">
                {versions.map((version, i) => (
                  <div key={version.id} className="flex items-center gap-3 px-4 py-3 hover:bg-accent group">
                    <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">
                        {i === 0 ? "Previous version" : `Version ${versions.length - i}`}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(version.createdAt)} · {version.createdBy ?? "system"}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      disabled={isRestoring}
                      onClick={() => handleRestore(version)}
                    >
                      <RotateCcw className="h-3.5 w-3.5 mr-1" />
                      Restore
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
