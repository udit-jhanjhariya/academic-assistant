import { Plus, Settings, FileText, Clock } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

interface Session {
  id: string;
  title: string;
  timestamp: string;
  isActive?: boolean;
}

interface SidebarProps {
  sessions: Session[];
  onNewChat: () => void;
  onSessionClick: (id: string) => void;
}

export function Sidebar({ sessions, onNewChat, onSessionClick }: SidebarProps) {
  return (
    <div className="w-[260px] h-full bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-[#4F46E5] flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-sidebar-foreground">AcademicAI</span>
        </div>

        <button
          onClick={onNewChat}
          className="w-full bg-accent hover:bg-accent/90 text-white py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2 px-2">
          Recent Sessions
        </div>

        <div className="space-y-1">
          {sessions.length > 0 ? (
            sessions.map((session) => (
              <button
                key={session.id}
                onClick={() => onSessionClick(session.id)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  session.isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "hover:bg-sidebar-accent/50 text-sidebar-foreground"
                }`}
              >
                <div className="flex items-start gap-2">
                  <FileText className="w-4 h-4 mt-0.5 flex-shrink-0 text-muted-foreground" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm truncate">{session.title}</div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      {session.timestamp}
                    </div>
                  </div>
                </div>
              </button>
            ))
          ) : (
            <>
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-full p-3 rounded-lg bg-sidebar-accent/30 animate-pulse"
                >
                  <div className="flex items-start gap-2">
                    <div className="w-4 h-4 bg-muted-foreground/20 rounded" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-muted-foreground/20 rounded w-3/4" />
                      <div className="h-2 bg-muted-foreground/20 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-[#4F46E5] flex items-center justify-center text-white text-sm font-medium">
            JD
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm text-sidebar-foreground truncate">John Doe</div>
          </div>
          <ThemeToggle />
          <button className="p-1.5 hover:bg-sidebar-accent rounded-lg transition-colors">
            <Settings className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
}
