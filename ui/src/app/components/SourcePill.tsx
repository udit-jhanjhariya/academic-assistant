import { FileText } from "lucide-react";

interface SourcePillProps {
  documentName: string;
  page: number;
  onClick?: () => void;
}

export function SourcePill({ documentName, page, onClick }: SourcePillProps) {
  return (
    <div 
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface-elevated border-l-2 border-l-success border-y border-r border-border rounded-lg text-sm hover:bg-success/5 transition-colors cursor-pointer"
    >
      <FileText className="w-3.5 h-3.5 text-success" />
      <span className="text-foreground">
        {documentName} · p. {page}
      </span>
    </div>
  );
}
