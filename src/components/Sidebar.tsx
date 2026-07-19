import { DecisionHistoryItem } from "../types";
import { Plus, Trash2, Calendar, Scale, TableProperties, FileBarChart2, History, Compass } from "lucide-react";
import { motion } from "motion/react";

interface SidebarProps {
  history: DecisionHistoryItem[];
  activeId: string | null;
  onSelect: (id: string | null) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export default function Sidebar({
  history,
  activeId,
  onSelect,
  onDelete,
  onClearAll
}: SidebarProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case "pros_cons":
        return <Scale className="w-3 h-3 text-indigo-400" />;
      case "comparison":
        return <TableProperties className="w-3 h-3 text-indigo-400" />;
      case "swot":
        return <FileBarChart2 className="w-3 h-3 text-emerald-400" />;
      default:
        return <Compass className="w-3 h-3 text-slate-400" />;
    }
  };

  const getLabel = (type: string) => {
    switch (type) {
      case "pros_cons":
        return "Pros & Cons";
      case "comparison":
        return "Comparison";
      case "swot":
        return "SWOT";
      default:
        return "";
    }
  };

  return (
    <div id="sidebar-root" className="w-full md:w-80 border-r border-white/10 bg-[#0f0f0f] flex flex-col h-full shrink-0">
      {/* Brand Header */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3 mb-1.5 cursor-pointer select-none" onClick={() => onSelect(null)}>
          <div className="w-7 h-7 bg-indigo-500 rounded-sm flex items-center justify-center rotate-45 shadow-[0_0_12px_rgba(99,102,241,0.45)] shrink-0">
            <span className="text-white font-bold -rotate-45 text-sm">T</span>
          </div>
          <h1 className="text-sm font-display font-semibold text-white tracking-widest uppercase">
            The Tiebreaker
          </h1>
        </div>
        <p className="text-[10px] uppercase tracking-wider text-white/40 font-mono">
          // AI DECISION ENGINE
        </p>
      </div>

      {/* New Decision Button Area */}
      <div className="p-4">
        <button
          onClick={() => onSelect(null)}
          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-sm border font-display font-medium text-xs uppercase tracking-widest transition-all ${
            activeId === null
              ? "bg-indigo-600 hover:bg-indigo-500 text-white border-transparent shadow-[0_0_15px_rgba(99,102,241,0.25)]"
              : "bg-[#0a0a0a] hover:bg-white/[0.03] text-gray-300 border-white/10 hover:border-white/20"
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          New Analysis
        </button>
      </div>

      {/* History Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Title row */}
        <div className="px-6 py-2 flex items-center justify-between text-[10px] font-mono font-medium text-white/40 uppercase tracking-[0.2em] border-b border-white/5">
          <span className="flex items-center gap-1.5">
            <History className="w-3 h-3 text-indigo-400" /> Recent Queries
          </span>
          {history.length > 0 && (
            <button
              onClick={onClearAll}
              className="hover:text-red-400 font-mono tracking-widest transition text-[9px] uppercase cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>

        {/* History Scrollable List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-thin">
          {history.length === 0 ? (
            <div className="py-12 px-4 text-center text-white/30 space-y-2">
              <Compass className="w-6 h-6 mx-auto stroke-[1.5] text-white/10" />
              <p className="text-xs font-sans">No recent decisions saved.</p>
              <p className="text-[10px] text-white/20 font-mono">// Awaiting active dilemma</p>
            </div>
          ) : (
            history.map((item) => {
              const isActive = activeId === item.id;
              const formattedDate = new Date(item.analyzedAt).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric"
              });

              return (
                <div
                  key={item.id}
                  className={`group relative flex items-center justify-between rounded-sm p-3 transition cursor-pointer select-none border ${
                    isActive
                      ? "bg-white/[0.04] border-indigo-500/50 text-white"
                      : "bg-transparent border-transparent hover:bg-white/[0.02] text-gray-400 hover:text-white"
                  }`}
                  onClick={() => onSelect(item.id)}
                >
                  <div className="flex-1 min-w-0 pr-6">
                    <h4 className="text-xs font-medium leading-normal line-clamp-2 mb-1.5 font-sans">
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 text-[9px] text-white/50 font-mono uppercase bg-[#0a0a0a] px-1.5 py-0.5 rounded-sm border border-white/5">
                        {getIcon(item.analysisType)}
                        {getLabel(item.analysisType)}
                      </span>
                      <span className="flex items-center gap-0.5 text-[9px] font-mono text-white/30 uppercase">
                        <Calendar className="w-2.5 h-2.5" />
                        {formattedDate}
                      </span>
                    </div>
                  </div>

                  {/* Individual Delete Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="absolute right-3 opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 hover:text-red-400 rounded-sm text-white/40 transition duration-150"
                    title="Remove decision"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
