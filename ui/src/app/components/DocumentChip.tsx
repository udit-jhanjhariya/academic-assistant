import { FileText, X } from "lucide-react";

interface DocumentChipProps {
  name: string;
  onRemove: () => void;
}

export function DocumentChip({ name, onRemove }: DocumentChipProps) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-surface-elevated border border-border rounded-lg text-sm">
      <FileText className="w-3.5 h-3.5 text-muted-foreground" />
      <span className="text-foreground">{name}</span>
      <button
        onClick={onRemove}
        className="ml-1 p-0.5 hover:bg-border rounded transition-colors"
      >
        <X className="w-3.5 h-3.5 text-muted-foreground" />
      </button>
    </div>
  );
}
