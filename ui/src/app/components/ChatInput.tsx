import { Send, MessageCircle, Beaker } from "lucide-react";
import { useState } from "react";

interface ChatInputProps {
  mode: "qa" | "research";
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ mode, onSend, disabled }: ChatInputProps) {
  const [message, setMessage] = useState("");

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSend(message);
      setMessage("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="sticky bottom-0 p-4 bg-background/80 backdrop-blur-sm">
      <div className="max-w-[720px] mx-auto">
        <div className="relative bg-surface-elevated border border-border rounded-xl shadow-lg">
          <div className="flex items-end gap-2 p-3">
            <div className="flex-shrink-0 p-2 bg-accent/10 rounded-lg">
              {mode === "qa" ? (
                <MessageCircle className="w-4 h-4 text-accent" />
              ) : (
                <Beaker className="w-4 h-4 text-accent" />
              )}
            </div>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your documents..."
              disabled={disabled}
              className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground resize-none outline-none min-h-[24px] max-h-[200px] py-2"
              rows={1}
              style={{
                height: "auto",
                minHeight: "24px",
              }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = "auto";
                target.style.height = target.scrollHeight + "px";
              }}
            />

            <button
              onClick={handleSend}
              disabled={!message.trim() || disabled}
              className={`flex-shrink-0 p-2 rounded-lg transition-colors ${
                message.trim() && !disabled
                  ? "bg-accent text-white hover:bg-accent/90"
                  : "bg-muted/20 text-muted-foreground cursor-not-allowed"
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center mt-2">
          AI can make mistakes. Always verify with source documents.
        </p>
      </div>
    </div>
  );
}
