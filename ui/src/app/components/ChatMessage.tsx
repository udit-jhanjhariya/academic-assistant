import { ThumbsUp, ThumbsDown, Copy, RotateCw, FileText, Sparkles } from "lucide-react";
import { SourcePill } from "./SourcePill";
import { marked } from "marked";
import { useState } from "react";

function extractResearchData(content: string) {
  const getSection = (name: string) => {
    // Looks for "1. **Objective**" or "**Objective**:" etc.
    const regex = new RegExp(`\\*?\\*?${name}\\*?\\*?[\\s\\:]*\\n?([\\s\\S]*?)(?=\\d\\.\\s*\\*\\*|\\*\\*\\w+\\*\\*|$)`, "i");
    const match = content.match(regex);
    return match ? match[1].trim().replace(/^[-*]\s*/, "") : "Not found.";
  };

  return {
    objective: getSection("Objective"),
    method: getSection("Method"),
    results: getSection("Results"),
    conclusion: getSection("Conclusion"),
  };
}

interface Source {
  documentName: string;
  page: number;
}

interface ChatMessageProps {
  id: string;
  type: "user" | "ai" | "ai-research" | "streaming";
  content: string;
  sources?: Source[];
  researchData?: {
    objective: string;
    method: string;
    results: string;
    conclusion: string;
  };
  onSourceClick?: (filename: string, page: number) => void;
  onRetry?: () => void;
}

export function ChatMessage({ id, type, content, sources, researchData, onSourceClick, onRetry }: ChatMessageProps) {
  const [feedback, setFeedback] = useState<1 | -1 | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = async (score: 1 | -1) => {
    if (!id || type === "streaming" || type === "user") return;
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message_id: id, score }),
      });
      setFeedback(score);
    } catch (e) {
      console.error("Feedback error", e);
    }
  };
  if (type === "user") {
    return (
      <div className="flex justify-end mb-6">
        <div className="max-w-[80%] px-4 py-3 bg-accent text-white rounded-2xl rounded-br-md">
          <div className="text-[14px] leading-relaxed prose prose-sm prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: marked.parse(content) as string }} />
        </div>
      </div>
    );
  }

  if (type === "streaming") {
    return (
      <div className="flex gap-3 mb-6">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent to-[#4F46E5] flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <div className="text-[14px] leading-relaxed text-foreground prose prose-sm max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: marked.parse(content) as string }} />
          <div className="text-xs text-muted-foreground mt-2">Streaming...</div>
        </div>
      </div>
    );
  }

  let currentResearchData = researchData;
  if (type === "ai-research" && !currentResearchData) {
    currentResearchData = extractResearchData(content);
  }

  if (type === "ai-research" && currentResearchData) {
    return (
      <div className="flex gap-3 mb-6">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent to-[#4F46E5] flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1">
          <div className="bg-surface-elevated border border-border rounded-lg p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <FileText className="w-4 h-4 text-accent" />
              Research Breakdown
            </div>

            <div className="space-y-3">
              <div className="border-l-2 border-l-[#3B82F6] pl-3 py-1">
                <div className="text-sm font-semibold text-foreground mb-1">🎯 Objective</div>
                <div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: marked.parse(currentResearchData.objective) as string }} />
              </div>

              <div className="border-l-2 border-l-accent pl-3 py-1">
                <div className="text-sm font-semibold text-foreground mb-1">🔬 Method</div>
                <div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: marked.parse(currentResearchData.method) as string }} />
              </div>

              <div className="border-l-2 border-l-success pl-3 py-1">
                <div className="text-sm font-semibold text-foreground mb-1">📊 Results</div>
                <div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: marked.parse(currentResearchData.results) as string }} />
              </div>

              <div className="border-l-2 border-l-[#F59E0B] pl-3 py-1">
                <div className="text-sm font-semibold text-foreground mb-1">✅ Conclusion</div>
                <div className="text-sm text-muted-foreground leading-relaxed prose prose-sm max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: marked.parse(currentResearchData.conclusion) as string }} />
              </div>
            </div>

            {sources && sources.length > 0 && (
              <div className="pt-2 border-t border-border">
                <div className="text-xs font-medium text-muted-foreground mb-2">Sources</div>
                <div className="flex flex-wrap gap-2">
                  {sources.map((source, i) => (
                    <SourcePill 
                      key={i} 
                      documentName={source.documentName} 
                      page={source.page} 
                      onClick={onSourceClick ? () => onSourceClick(source.documentName, source.page) : undefined}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 mt-3">
            <button 
              onClick={() => handleFeedback(1)}
              className={`p-1.5 rounded transition-colors ${feedback === 1 ? 'bg-success/20 text-success' : 'hover:bg-surface-elevated text-muted-foreground'}`}
            >
              <ThumbsUp className="w-4 h-4" />
            </button>
            <button 
              onClick={() => handleFeedback(-1)}
              className={`p-1.5 rounded transition-colors ${feedback === -1 ? 'bg-destructive/20 text-destructive' : 'hover:bg-surface-elevated text-muted-foreground'}`}
            >
              <ThumbsDown className="w-4 h-4" />
            </button>
            <button 
              onClick={handleCopy}
              className="p-1.5 hover:bg-surface-elevated rounded transition-colors"
            >
              <Copy className={`w-4 h-4 ${copied ? 'text-success' : 'text-muted-foreground'}`} />
            </button>
            {onRetry && (
              <button 
                onClick={onRetry}
                className="p-1.5 hover:bg-surface-elevated rounded transition-colors"
              >
                <RotateCw className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 mb-6">
      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent to-[#4F46E5] flex items-center justify-center flex-shrink-0">
        <Sparkles className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1">
        <div className="text-[14px] leading-relaxed text-foreground prose prose-sm max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: marked.parse(content) as string }} />

        {sources && sources.length > 0 && (
          <div className="mt-3">
            <div className="text-xs font-medium text-muted-foreground mb-2">Sources</div>
            <div className="flex flex-wrap gap-2">
              {sources.map((source, i) => (
                <SourcePill 
                  key={i} 
                  documentName={source.documentName} 
                  page={source.page} 
                  onClick={onSourceClick ? () => onSourceClick(source.documentName, source.page) : undefined}
                />
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mt-3">
          <button 
            onClick={() => handleFeedback(1)}
            className={`p-1.5 rounded transition-colors ${feedback === 1 ? 'bg-success/20 text-success' : 'hover:bg-surface-elevated text-muted-foreground'}`}
          >
            <ThumbsUp className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleFeedback(-1)}
            className={`p-1.5 rounded transition-colors ${feedback === -1 ? 'bg-destructive/20 text-destructive' : 'hover:bg-surface-elevated text-muted-foreground'}`}
          >
            <ThumbsDown className="w-4 h-4" />
          </button>
          <button 
            onClick={handleCopy}
            className="p-1.5 hover:bg-surface-elevated rounded transition-colors"
          >
            <Copy className={`w-4 h-4 ${copied ? 'text-success' : 'text-muted-foreground'}`} />
          </button>
          {onRetry && (
            <button 
              onClick={onRetry}
              className="p-1.5 hover:bg-surface-elevated rounded transition-colors"
            >
              <RotateCw className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
