import { Artifact, ArtifactType, ARTIFACT_FILE_MAP } from "./types";

export function parseArtifactType(filename: string): ArtifactType {
  return ARTIFACT_FILE_MAP[filename] || "custom";
}

export function extractMetadata(content: string): Record<string, string> {
  const metadata: Record<string, string> = {};
  const lines = content.split("\n");

  // Check for YAML frontmatter
  if (lines[0] === "---") {
    let endIndex = -1;
    for (let i = 1; i < lines.length; i++) {
      if (lines[i] === "---") {
        endIndex = i;
        break;
      }
    }

    if (endIndex > 0) {
      const frontmatter = lines.slice(1, endIndex);
      for (const line of frontmatter) {
        const colonIndex = line.indexOf(":");
        if (colonIndex > 0) {
          const key = line.slice(0, colonIndex).trim();
          const value = line.slice(colonIndex + 1).trim();
          metadata[key] = value;
        }
      }
    }
  }

  return metadata;
}

export function extractSections(
  content: string
): { heading: string; level: number; content: string }[] {
  const sections: { heading: string; level: number; content: string }[] = [];
  const lines = content.split("\n");

  let currentHeading = "";
  let currentLevel = 0;
  let currentContent: string[] = [];

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      if (currentHeading) {
        sections.push({
          heading: currentHeading,
          level: currentLevel,
          content: currentContent.join("\n").trim(),
        });
      }
      currentLevel = headingMatch[1].length;
      currentHeading = headingMatch[2];
      currentContent = [];
    } else {
      currentContent.push(line);
    }
  }

  if (currentHeading) {
    sections.push({
      heading: currentHeading,
      level: currentLevel,
      content: currentContent.join("\n").trim(),
    });
  }

  return sections;
}

export function createArtifact(
  workspaceId: string,
  name: string,
  path: string,
  content: string
): Artifact {
  const now = new Date();
  const metadata = extractMetadata(content);

  return {
    id: crypto.randomUUID(),
    workspaceId,
    name,
    type: parseArtifactType(name),
    path,
    content,
    metadata: {
      phase: metadata.phase,
      tags: metadata.tags?.split(",").map((t) => t.trim()),
      version: metadata.version ? parseInt(metadata.version, 10) : 1,
    },
    createdAt: now,
    updatedAt: now,
  };
}
