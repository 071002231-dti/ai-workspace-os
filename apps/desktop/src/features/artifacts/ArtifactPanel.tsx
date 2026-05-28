import { useState, useEffect } from "react";
import { Search, FileText } from "lucide-react";
import { useArtifactStore } from "@/stores/artifactStore";
import { useWorkspaceStore } from "@/stores/workspaceStore";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { ArtifactViewer } from "./ArtifactViewer";
import { cn, formatDate } from "@/lib/utils";

const PHASE_FILTERS = ["all", "discuss", "plan", "execute", "verify", "ship", "state", "context"] as const;
type PhaseFilter = typeof PHASE_FILTERS[number];

export function ArtifactPanel() {
  const { currentWorkspace } = useWorkspaceStore();
  const {
    artifacts,
    selectedArtifact,
    searchResults,
    searchQuery,
    loadArtifacts,
    selectArtifact,
    searchArtifacts,
    clearSearch,
  } = useArtifactStore();

  const [localQuery, setLocalQuery] = useState("");
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>("all");

  useEffect(() => {
    if (currentWorkspace) {
      loadArtifacts(currentWorkspace.id);
    }
  }, [currentWorkspace, loadArtifacts]);

  const handleSearch = () => {
    if (currentWorkspace && localQuery.trim()) {
      searchArtifacts(currentWorkspace.id, localQuery);
    } else {
      clearSearch();
    }
  };

  const baseArtifacts = searchQuery ? searchResults.map((r) => r.artifact) : artifacts;
  const displayArtifacts = phaseFilter === "all"
    ? baseArtifacts
    : baseArtifacts.filter((a) => a.type === phaseFilter);

  return (
    <div className="flex h-full gap-4">
      {/* Artifact List */}
      <div className="w-80 shrink-0 space-y-4">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search artifacts..."
              className="pl-9"
            />
          </div>
          <Button variant="outline" size="icon" onClick={handleSearch}>
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {/* Phase filter pills */}
        <div className="flex flex-wrap gap-1">
          {PHASE_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setPhaseFilter(f)}
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors capitalize",
                phaseFilter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {displayArtifacts.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <FileText className="mx-auto h-12 w-12 opacity-50" />
              <p className="mt-2">No artifacts found</p>
            </div>
          ) : (
            displayArtifacts.map((artifact) => (
              <Card
                key={artifact.id}
                className={cn(
                  "cursor-pointer transition-colors hover:bg-accent",
                  selectedArtifact?.id === artifact.id && "border-primary"
                )}
                onClick={() => selectArtifact(artifact)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="font-medium">{artifact.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {artifact.type}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {formatDate(artifact.updatedAt)}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Artifact Viewer */}
      <div className="flex-1">
        {selectedArtifact ? (
          <ArtifactViewer
            artifact={selectedArtifact}
            onRestored={(restored) => selectArtifact(restored)}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <div className="text-center">
              <FileText className="mx-auto h-16 w-16 opacity-50" />
              <p className="mt-4">Select an artifact to view</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
