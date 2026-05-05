import { X, FileText, Loader2, Check, Clock } from "lucide-react";

interface FileStatus {
  name: string;
  size: string;
  status: "queued" | "indexing" | "ready";
}

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: FileStatus[];
  onStartChat: () => void;
}

export function UploadModal({ isOpen, onClose, files, onStartChat }: UploadModalProps) {
  if (!isOpen) return null;

  const allReady = files.every((f) => f.status === "ready");
  const progress = (files.filter((f) => f.status === "ready").length / files.length) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-[480px] bg-card border border-border rounded-xl shadow-2xl mx-4">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Processing your documents</h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-surface-elevated rounded-lg transition-colors"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 bg-surface-elevated border border-border rounded-lg"
            >
              <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-destructive" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-foreground truncate">{file.name}</div>
                <div className="text-xs text-muted-foreground">{file.size}</div>
              </div>

              <div className="flex-shrink-0">
                {file.status === "queued" && (
                  <div className="px-2.5 py-1 bg-muted/20 text-muted-foreground rounded-full text-xs flex items-center gap-1.5">
                    <Clock className="w-3 h-3" />
                    Queued
                  </div>
                )}
                {file.status === "indexing" && (
                  <div className="px-2.5 py-1 bg-[#F59E0B]/10 text-[#F59E0B] rounded-full text-xs flex items-center gap-1.5">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Indexing...
                  </div>
                )}
                {file.status === "ready" && (
                  <div className="px-2.5 py-1 bg-success/10 text-success rounded-full text-xs flex items-center gap-1.5">
                    <Check className="w-3 h-3" />
                    Ready
                  </div>
                )}
              </div>
            </div>
          ))}

          <div className="pt-2">
            <div className="h-2 bg-muted/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-accent to-[#4F46E5] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <p className="text-sm text-muted-foreground text-center pt-2">
            Your documents are being chunked and indexed into a FAISS vector store. This usually takes 10–30 seconds.
          </p>
        </div>

        <div className="p-4 border-t border-border">
          <button
            onClick={onStartChat}
            disabled={!allReady}
            className={`w-full py-2.5 px-4 rounded-lg font-medium transition-colors ${
              allReady
                ? "bg-accent text-white hover:bg-accent/90"
                : "bg-muted/20 text-muted-foreground cursor-not-allowed"
            }`}
          >
            Start Chatting →
          </button>
        </div>
      </div>
    </div>
  );
}
