import { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { EmptyState } from "./components/EmptyState";
import { ChatInterface } from "./components/ChatInterface";
import { UploadModal } from "./components/UploadModal";
import { PdfViewer } from "./components/PdfViewer";

interface Session {
  id: string;
  title: string;
  timestamp: string;
  isActive?: boolean;
}

export default function App() {
  const [currentView, setCurrentView] = useState<"empty" | "chat">("empty");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [documents, setDocuments] = useState<string[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [uploadFiles, setUploadFiles] = useState<{name: string, size: string, status: "queued"|"indexing"|"ready"}[]>([]);
  const [selectedPdf, setSelectedPdf] = useState<{filename: string, page: number} | null>(null);

  const handleUpload = async (files: File[]) => {
    const initialFiles = files.map(f => ({
      name: f.name,
      size: (f.size / (1024 * 1024)).toFixed(2) + " MB",
      status: "indexing" as const
    }));
    setUploadFiles(initialFiles);
    setShowUploadModal(true);

    const formData = new FormData();
    files.forEach(f => formData.append("files", f));

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      
      if (response.ok) {
        setUploadFiles(prev => prev.map(f => ({ ...f, status: "ready" })));
      } else {
        const data = await response.json();
        alert(`Upload failed: ${data.error || 'Unknown error'}`);
        setShowUploadModal(false);
      }
    } catch (e) {
      console.error("Upload error", e);
      alert("Connection error. Is app.py running?");
      setShowUploadModal(false);
    }
  };

  const handleStartChat = () => {
    setDocuments(uploadFiles.map((f) => f.name));
    setShowUploadModal(false);
    setCurrentView("chat");
    setSessions([
      {
        id: "1",
        title: "CS101 Syllabus Analysis",
        timestamp: "2 minutes ago",
        isActive: true,
      },
    ]);
  };

  const handleNewChat = () => {
    setCurrentView("empty");
    setDocuments([]);
    setSessions((prev) => prev.map((s) => ({ ...s, isActive: false })));
  };

  const handleSessionClick = (id: string) => {
    setSessions((prev) => prev.map((s) => ({ ...s, isActive: s.id === id })));
    setCurrentView("chat");
  };

  const handleRemoveDocument = (index: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearChat = () => {
    if (confirm("Are you sure you want to clear this chat?")) {
      setCurrentView("empty");
      setDocuments([]);
      setSelectedPdf(null);
    }
  };

  const handleSourceClick = (filename: string, page: number) => {
    setSelectedPdf({ filename, page });
  };

  return (
    <div className="w-full h-screen flex bg-background overflow-hidden">
      <Sidebar sessions={sessions} onNewChat={handleNewChat} onSessionClick={handleSessionClick} />

      <div className="flex-1 flex overflow-hidden">
        {currentView === "empty" ? (
          <EmptyState onUpload={handleUpload} />
        ) : (
          <div className="flex-1 flex h-full">
            <ChatInterface
              documents={documents}
              onRemoveDocument={handleRemoveDocument}
              onClearChat={handleClearChat}
              onSourceClick={handleSourceClick}
            />
            {selectedPdf && (
              <PdfViewer
                filename={selectedPdf.filename}
                page={selectedPdf.page}
                onClose={() => setSelectedPdf(null)}
              />
            )}
          </div>
        )}
      </div>

      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        files={uploadFiles}
        onStartChat={handleStartChat}
      />
    </div>
  );
}