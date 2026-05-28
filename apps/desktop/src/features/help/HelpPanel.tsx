import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import {
  BookOpen,
  Rocket,
  MessageCircle,
  FileText,
  CheckCircle,
  GitBranch,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Search
} from "lucide-react";

interface HelpSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  content: string;
  subsections?: { title: string; content: string }[];
}

export function HelpPanel() {
  const [expandedSections, setExpandedSections] = useState<string[]>(["overview"]);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleSection = (id: string) => {
    setExpandedSections(prev =>
      prev.includes(id)
        ? prev.filter(s => s !== id)
        : [...prev, id]
    );
  };

  const helpSections: HelpSection[] = [
    {
      id: "overview",
      title: "What is AI Workspace OS?",
      icon: <BookOpen className="h-5 w-5" />,
      content: "AI Workspace OS is a local-first, AI-native engineering workspace that helps you build software projects with AI assistance through a structured workflow: Discuss → Plan → Execute → Verify → Ship.",
      subsections: [
        {
          title: "Key Features",
          content: "• Phase-based workflow prevents scattered AI conversations\n• Multi-provider AI (Gemini + Anthropic Claude)\n• Artifact versioning tracks all generated code\n• Automated verification (lint, typecheck, test, build)\n• Snapshot & restore for project states\n• Git integration with auto-commit\n• Complete session audit trail"
        }
      ]
    },
    {
      id: "getting-started",
      title: "Getting Started",
      icon: <Rocket className="h-5 w-5" />,
      content: "Follow these steps to start using AI Workspace OS:",
      subsections: [
        {
          title: "1. Configure AI Provider",
          content: "Go to Settings → Choose provider (Gemini or Anthropic) → Enter API key → Test connection\n\nGet API keys:\n• Gemini: https://aistudio.google.com\n• Anthropic: https://console.anthropic.com"
        },
        {
          title: "2. Create Workspace",
          content: "Click 'Create Workspace' → Choose template (Web App, SaaS, Dashboard, API Backend, AI Tooling, or Blank) → Name your workspace → Pick project folder → Set governance level"
        },
        {
          title: "3. Start Working",
          content: "Begin in DISCUSS phase → Talk to AI about requirements → Move through phases → Ship your code"
        }
      ]
    },
    {
      id: "phases",
      title: "Understanding the 5 Phases",
      icon: <FileText className="h-5 w-5" />,
      content: "AI Workspace OS guides you through 5 distinct phases:",
      subsections: [
        {
          title: "Phase 1: DISCUSS",
          content: "Define what you want to build. Talk to AI about requirements, clarify features, define tech stack. AI saves key decisions as artifacts (Requirements.md, Architecture.md)."
        },
        {
          title: "Phase 2: PLAN",
          content: "Create implementation plan. AI breaks down requirements into tasks, defines file structure, component hierarchy, API endpoints. Generates PLAN.md with task list."
        },
        {
          title: "Phase 3: EXECUTE",
          content: "Write code. Request code generation from AI, copy to your editor. AI creates code artifacts with version tracking. Iterate and refine as needed."
        },
        {
          title: "Phase 4: VERIFY",
          content: "Test and validate. Run verification (Fast: lint+typecheck, Standard: +tests, Strict: +build). Fix issues until all checks pass."
        },
        {
          title: "Phase 5: SHIP",
          content: "Deploy and commit. Review git status, stage changes, commit with message, push to remote (optional). Creates meaningful git history."
        }
      ]
    },
    {
      id: "chat",
      title: "Using the Chat Panel",
      icon: <MessageCircle className="h-5 w-5" />,
      content: "The Chat panel is your AI assistant interface.",
      subsections: [
        {
          title: "How to Chat",
          content: "• Type your message in the input box\n• Press Enter to send (Shift+Enter for new line)\n• AI responds based on current phase context\n• All conversations are saved to database"
        },
        {
          title: "Tips for Better Results",
          content: "• Be specific about requirements\n• Ask for clarification when needed\n• Request code in small increments\n• Review AI suggestions before implementing\n• Iterate until you're satisfied"
        }
      ]
    },
    {
      id: "artifacts",
      title: "Managing Artifacts",
      icon: <FileText className="h-5 w-5" />,
      content: "Artifacts are AI-generated content saved for reference.",
      subsections: [
        {
          title: "Viewing Artifacts",
          content: "Open Artifacts panel → See all generated content → Search by filename or content → Filter by phase → Click to view details"
        },
        {
          title: "Version History",
          content: "Click artifact → View history → See all versions → Restore previous version if needed → Compare changes between versions"
        },
        {
          title: "Exporting",
          content: "Export single artifact as file → Export all as ZIP → Batch copy to clipboard → Keep backups of important code"
        }
      ]
    },
    {
      id: "verification",
      title: "Running Verification",
      icon: <CheckCircle className="h-5 w-5" />,
      content: "Verification ensures code quality before shipping.",
      subsections: [
        {
          title: "Verification Modes",
          content: "Fast (30s): Lint + Typecheck only\nStandard (2min): + Tests\nStrict (5min): + Build\n\nRecommendation: Use Fast during development, Standard/Strict before committing."
        },
        {
          title: "Understanding Results",
          content: "✅ Passed: Check successful, no errors\n❌ Failed: Issues found, see details\n⏳ Running: Check in progress\n\nClick on failed check to see error details in Terminal panel."
        },
        {
          title: "Fixing Issues",
          content: "1. Review error output in Terminal\n2. Fix issues in your code editor\n3. Re-run verification\n4. Repeat until all checks pass"
        }
      ]
    },
    {
      id: "git",
      title: "Git Integration",
      icon: <GitBranch className="h-5 w-5" />,
      content: "AI Workspace OS integrates with git for version control.",
      subsections: [
        {
          title: "Auto-Commit on Phase Transitions",
          content: "When you move between phases, app automatically:\n• Creates snapshot\n• Stages all changes (git add -A)\n• Commits with message: 'Complete [phase] phase'\n• Preserves work history"
        },
        {
          title: "Manual Commits (Ship Phase)",
          content: "In Ship panel:\n1. Review git status (staged/unstaged files)\n2. Click 'Stage All' if needed\n3. Enter commit message\n4. Click 'Commit' or press Cmd+Enter\n5. Optionally push to remote"
        },
        {
          title: "Initialize Git",
          content: "If project isn't a git repo yet:\nClick 'Initialize Git' button in Ship panel\n\nOr run in terminal:\ngit init"
        }
      ]
    },
    {
      id: "snapshots",
      title: "Snapshots & Recovery",
      icon: <FileText className="h-5 w-5" />,
      content: "Snapshots let you save and restore project states.",
      subsections: [
        {
          title: "Auto-Snapshots",
          content: "App automatically creates snapshots:\n• Before each phase transition\n• Named: 'Auto: [old_phase] → [new_phase]'\n• Captures current phase and artifacts"
        },
        {
          title: "Manual Snapshots",
          content: "Create snapshots before:\n• Major refactoring\n• Risky changes\n• Experiments\n\nIn Snapshots panel:\n1. Click 'Create Snapshot'\n2. Enter descriptive name\n3. Click 'Save'"
        },
        {
          title: "Restoring Snapshots",
          content: "If something goes wrong:\n1. Open Snapshots panel\n2. Find snapshot from before issue\n3. Click 'Restore'\n4. Confirm restoration\n5. Workspace reverts to that state"
        }
      ]
    },
    {
      id: "providers",
      title: "AI Providers",
      icon: <MessageCircle className="h-5 w-5" />,
      content: "Choose between multiple AI providers.",
      subsections: [
        {
          title: "Google Gemini",
          content: "Fast and efficient for most tasks\nModels: gemini-2.0-flash, gemini-2.5-pro\nBest for: Rapid prototyping, quick iterations\nAPI key: https://aistudio.google.com"
        },
        {
          title: "Anthropic Claude",
          content: "High quality, best for complex reasoning\nModels: claude-sonnet-4-5, claude-opus-4-5\nBest for: Complex tasks, detailed planning\nAPI key: https://console.anthropic.com"
        },
        {
          title: "Switching Providers",
          content: "Settings → Provider dropdown → Select provider → Model dropdown → Choose model → Enter API key → Test connection → Save"
        }
      ]
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      icon: <Search className="h-5 w-5" />,
      content: "Common issues and solutions:",
      subsections: [
        {
          title: "AI Not Responding",
          content: "1. Check Settings → AI Provider\n2. Test connection\n3. Verify API key is valid\n4. Check internet connection\n5. Try different model"
        },
        {
          title: "Verification Fails",
          content: "1. Check Terminal panel for errors\n2. Fix issues in code editor\n3. Re-run verification\n4. Use 'Fast' mode to debug quickly"
        },
        {
          title: "Git Commands Fail",
          content: "1. Check if git initialized (Ship panel)\n2. Verify git config:\n   git config --global user.name\n   git config --global user.email\n3. See error details in Terminal"
        },
        {
          title: "Artifacts Not Appearing",
          content: "1. Check if AI generated content\n2. Refresh Artifacts panel\n3. Re-ask AI to generate\n4. Check Terminal for errors"
        }
      ]
    },
    {
      id: "keyboard",
      title: "Keyboard Shortcuts",
      icon: <FileText className="h-5 w-5" />,
      content: "Shortcuts to work faster:",
      subsections: [
        {
          title: "Global",
          content: "Cmd+, - Open Settings\nCmd+R - Refresh app\nCmd+K - Command palette (future)"
        },
        {
          title: "Chat",
          content: "Enter - Send message\nShift+Enter - New line\nCmd+/ - Clear conversation"
        },
        {
          title: "Git/Ship",
          content: "Cmd+Enter - Commit (when in message box)\nCmd+Shift+V - Run verification"
        }
      ]
    }
  ];

  const filteredSections = helpSections.filter(section => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      section.title.toLowerCase().includes(query) ||
      section.content.toLowerCase().includes(query) ||
      section.subsections?.some(sub =>
        sub.title.toLowerCase().includes(query) ||
        sub.content.toLowerCase().includes(query)
      )
    );
  });

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <h2 className="text-2xl font-bold mb-2">Help & Documentation</h2>
        <p className="text-sm text-muted-foreground">
          Learn how to use AI Workspace OS
        </p>
      </div>

      {/* Search */}
      <div className="p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search help..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredSections.map((section) => (
          <Card key={section.id} className="overflow-hidden">
            <CardHeader
              className="cursor-pointer hover:bg-accent/50 transition-colors p-4"
              onClick={() => toggleSection(section.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-primary">
                    {section.icon}
                  </div>
                  <CardTitle className="text-base font-semibold">
                    {section.title}
                  </CardTitle>
                </div>
                {expandedSections.includes(section.id) ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </CardHeader>

            {expandedSections.includes(section.id) && (
              <CardContent className="p-4 pt-0 space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {section.content}
                </p>

                {section.subsections && (
                  <div className="space-y-3 pl-2 border-l-2 border-primary/20">
                    {section.subsections.map((subsection, idx) => (
                      <div key={idx} className="pl-4">
                        <h4 className="text-sm font-semibold mb-2">
                          {subsection.title}
                        </h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                          {subsection.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        ))}

        {filteredSections.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No help topics found for "{searchQuery}"
            </p>
          </div>
        )}

        {/* Footer */}
        <Card className="mt-6 border-primary/20 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <ExternalLink className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-sm mb-1">Need More Help?</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  For detailed documentation, see the complete user guide:
                </p>
                <code className="text-xs bg-background px-2 py-1 rounded border">
                  .planning/USER_GUIDE.md
                </code>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
