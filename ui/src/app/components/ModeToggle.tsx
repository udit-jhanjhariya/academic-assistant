import { MessageCircle, Beaker } from "lucide-react";

interface ModeToggleProps {
  mode: "qa" | "research";
  onChange: (mode: "qa" | "research") => void;
}

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div className="inline-flex items-center bg-surface-elevated border border-border rounded-lg p-1">
      <button
        onClick={() => onChange("qa")}
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
          mode === "qa"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <MessageCircle className="w-3.5 h-3.5" />
        Q&A Mode
      </button>
      <button
        onClick={() => onChange("research")}
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-1.5 ${
          mode === "research"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <Beaker className="w-3.5 h-3.5" />
        Research Extraction
      </button>
    </div>
  );
}
