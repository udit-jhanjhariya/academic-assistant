import { useState, useRef, useEffect } from "react";
import { Trash2 } from "lucide-react";
import { DocumentChip } from "./DocumentChip";
import { ModeToggle } from "./ModeToggle";
import { ChatMessage } from "./ChatMessage";
import { ChatInput } from "./ChatInput";

interface Message {
  id: string;
  type: "user" | "ai" | "ai-research" | "streaming";
  content: string;
  sources?: Array<{ documentName: string; page: number }>;
  researchData?: {
    objective: string;
    method: string;
    results: string;
    conclusion: string;
  };
}

interface ChatInterfaceProps {
  documents: string[];
  onRemoveDocument: (index: number) => void;
  onClearChat: () => void;
  onSourceClick?: (filename: string, page: number) => void;
}

export function ChatInterface({ documents, onRemoveDocument, onClearChat, onSourceClick }: ChatInterfaceProps) {
  const [mode, setMode] = useState<"qa" | "research">("qa");
  const [messages, setMessages] = useState<Message[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content,
    };
    setMessages((prev) => [...prev, userMessage]);

    const streamingId = (Date.now() + 1).toString();
    setMessages((prev) => [
      ...prev,
      { id: streamingId, type: "streaming", content: "" },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, mode: mode === "qa" ? "qna" : "research" }),
      });

      if (!response.ok) {
        throw new Error("Failed to connect");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");
      
      const decoder = new TextDecoder("utf-8");
      let fullText = "";
      let isFirstChunk = true;
      let parsedSources: any[] | undefined = undefined;

      let currentMessageId = streamingId;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        
        if (isFirstChunk) {
          isFirstChunk = false;
          let processChunk = chunk;
          
          if (processChunk.startsWith("MESSAGE_ID: ")) {
            const newlineIdx = processChunk.indexOf("\n\n");
            if (newlineIdx !== -1) {
              currentMessageId = processChunk.substring(12, newlineIdx);
              processChunk = processChunk.substring(newlineIdx + 2);
            }
          }

          if (processChunk.startsWith("SOURCES: ")) {
            const newlinesIdx = processChunk.indexOf("\n\n");
            if (newlinesIdx !== -1) {
              try {
                const sourcesJson = processChunk.substring(9, newlinesIdx);
                const rawSources = JSON.parse(sourcesJson);
                parsedSources = rawSources.map((s: any) => ({
                  documentName: s.filename,
                  page: s.page
                }));
              } catch (e) {
                console.error("Error parsing sources", e);
              }
              fullText += processChunk.substring(newlinesIdx + 2);
            } else {
              fullText += processChunk;
            }
          } else {
            fullText += processChunk;
          }
        } else {
          fullText += chunk;
        }

        setMessages((prev) => {
          // If the ID changed, we need to find the old one and replace it
          const targetId = prev.find(m => m.id === streamingId) ? streamingId : currentMessageId;
          return prev.map((msg) =>
            msg.id === targetId
              ? {
                  ...msg,
                  id: currentMessageId, // Update to the real backend ID
                  type: "streaming",
                  content: fullText,
                  sources: parsedSources
                }
              : msg
          );
        });
      }

      // Done streaming, finalize the message type
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === currentMessageId
            ? {
                ...msg,
                type: mode === "qa" ? "ai" : "ai-research",
                content: fullText,
                sources: parsedSources,
              }
            : msg
        )
      );

    } catch (error) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === currentMessageId
            ? { ...msg, type: "ai", content: "❌ Error connecting to server." }
            : msg
        )
      );
    }
  };

  const handleRetry = (messageId: string) => {
    const index = messages.findIndex(m => m.id === messageId);
    if (index === -1) return;
    
    // Find the last user message before this one
    let userMsgContent = "";
    for (let i = index - 1; i >= 0; i--) {
        if (messages[i].type === "user") {
            userMsgContent = messages[i].content;
            break;
        }
    }
    
    if (userMsgContent) {
        handleSendMessage(userMsgContent);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2 flex-wrap">
          {documents.map((doc, index) => (
            <DocumentChip key={index} name={doc} onRemove={() => onRemoveDocument(index)} />
          ))}
        </div>

        <div className="flex items-center gap-3">
          <ModeToggle mode={mode} onChange={setMode} />
          <button
            onClick={onClearChat}
            className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-surface-elevated rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-[720px] mx-auto">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              id={message.id}
              type={message.type}
              content={message.content}
              sources={message.sources}
              researchData={message.researchData}
              onSourceClick={onSourceClick}
              onRetry={message.type === "ai" || message.type === "ai-research" ? () => handleRetry(message.id) : undefined}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <ChatInput mode={mode} onSend={handleSendMessage} />
    </div>
  );
}
