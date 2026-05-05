import { Upload, FileText, Sparkles, BookOpen, Zap } from "lucide-react";
import { useRef } from "react";

interface EmptyStateProps {
  onUpload: (files: File[]) => void;
}

export function EmptyState({ onUpload }: EmptyStateProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUpload(Array.from(e.target.files));
    }
  };
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-[72px] h-[72px] rounded-2xl bg-gradient-to-br from-accent to-[#4F46E5] flex items-center justify-center">
              <div className="relative">
                <FileText className="w-8 h-8 text-white" />
                <Sparkles className="w-4 h-4 text-yellow-300 absolute -top-1 -right-1" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-[28px] font-semibold text-foreground">
            Chat with your academic documents
          </h1>
          <p className="text-[15px] text-muted-foreground">
            Upload PDFs, research papers, or syllabi and get instant AI-powered insights with source citations.
          </p>
        </div>

        <div
          onClick={handleClick}
          className="border-2 border-dashed border-accent rounded-xl p-8 cursor-pointer hover:bg-accent/5 transition-colors group"
        >
          <input
            type="file"
            multiple
            accept=".pdf"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <div className="space-y-3">
            <div className="flex justify-center">
              <Upload className="w-8 h-8 text-accent group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <div className="text-accent font-medium">Drop PDFs here or click to browse</div>
              <div className="text-sm text-muted-foreground mt-1">Supports PDF up to 50MB</div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-elevated border border-border text-sm">
            <FileText className="w-3.5 h-3.5 text-success" />
            Source Citations
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-elevated border border-border text-sm">
            <BookOpen className="w-3.5 h-3.5 text-success" />
            Research Extraction
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-elevated border border-border text-sm">
            <Zap className="w-3.5 h-3.5 text-success" />
            Real-time Streaming
          </div>
        </div>
      </div>
    </div>
  );
}
