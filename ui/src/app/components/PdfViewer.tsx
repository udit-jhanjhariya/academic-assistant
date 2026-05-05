import { X } from "lucide-react";

interface PdfViewerProps {
  filename: string;
  page: number;
  onClose: () => void;
}

export function PdfViewer({ filename, page, onClose }: PdfViewerProps) {
  // Use native browser PDF rendering by targeting the Flask endpoint
  const pdfUrl = `/api/pdf/${encodeURIComponent(filename)}#page=${page}&toolbar=0&navpanes=0`;

  return (
    <div className="flex-1 h-full border-l border-border bg-surface flex flex-col">
      <div className="h-14 flex items-center justify-between px-4 border-b border-border bg-surface-elevated flex-shrink-0">
        <div className="font-medium text-sm text-foreground truncate max-w-[80%]">
          {filename} <span className="text-muted-foreground ml-2">Page {page}</span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-muted rounded-md transition-colors"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      <div className="flex-1 w-full bg-muted/20 relative">
        <iframe
          src={pdfUrl}
          className="absolute inset-0 w-full h-full border-none"
          title={`PDF Viewer - ${filename}`}
        />
      </div>
    </div>
  );
}
