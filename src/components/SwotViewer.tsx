import React from "react";
import { motion } from "motion/react";
import { SwotAnalysis, SwotItem } from "../types";
import { Sparkles, Ban, ExternalLink, Skull, FileText } from "lucide-react";

interface SwotViewerProps {
  analysis: SwotAnalysis;
}

export default function SwotViewer({ analysis }: SwotViewerProps) {
  // Helper to style priority badges
  const getPriorityClass = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "text-red-400 bg-red-500/10 border-red-500/20";
      case "medium":
        return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "low":
        return "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
      default:
        return "text-gray-400 bg-white/5 border-white/10";
    }
  };

  const renderSwotQuadrant = (
    title: string,
    items: SwotItem[],
    icon: React.ReactNode,
    headerColorClass: string,
    hoverBorderClass: string
  ) => {
    return (
      <div className="bg-[#0f0f0f] border border-white/10 p-5 rounded-sm flex flex-col justify-between transition duration-300">
        <div>
          {/* Header */}
          <div className="flex items-center gap-2.5 mb-4 border-b border-white/5 pb-3">
            {icon}
            <h3 className={`font-mono text-xs uppercase tracking-[0.15em] font-medium ${headerColorClass}`}>
              {title}
            </h3>
          </div>

          {/* Items List */}
          {items && items.length > 0 ? (
            <ul className="space-y-3">
              {items.map((item, idx) => (
                <li key={idx} className="bg-white/[0.01] border border-white/5 p-3 rounded-sm transition hover:bg-white/[0.02]">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <span className="font-semibold text-xs text-white">
                      {item.point}
                    </span>
                    <span className={`text-[9px] uppercase tracking-wider font-semibold font-mono px-1.5 py-0.5 rounded-sm border shrink-0 ${getPriorityClass(item.priority)}`}>
                      {item.priority}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed font-light">
                    {item.description}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-white/30 italic p-4 text-center">
              No factors identified in this category.
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div id="swot-viewer" className="space-y-6 animate-fade-in">
      {/* 4-Quadrant SWOT Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        {renderSwotQuadrant(
          "Strengths (Internal)",
          analysis.strengths,
          <Sparkles className="w-4 h-4 text-green-400" />,
          "text-green-400",
          "green-500"
        )}

        {/* Weaknesses */}
        {renderSwotQuadrant(
          "Weaknesses (Internal)",
          analysis.weaknesses,
          <Ban className="w-4 h-4 text-red-400" />,
          "text-red-400",
          "red-500"
        )}

        {/* Opportunities */}
        {renderSwotQuadrant(
          "Opportunities (External)",
          analysis.opportunities,
          <ExternalLink className="w-4 h-4 text-indigo-400" />,
          "text-indigo-400",
          "indigo-500"
        )}

        {/* Threats */}
        {renderSwotQuadrant(
          "Threats (External)",
          analysis.threats,
          <Skull className="w-4 h-4 text-amber-400" />,
          "text-amber-400",
          "amber-500"
        )}
      </div>

      {/* Strategic Takeaway Panel */}
      {analysis.strategicTakeaway && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="bg-[#0f0f0f] border border-white/10 rounded-sm p-6 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl" />
          <div className="flex gap-3 items-start">
            <FileText className="w-4.5 h-4.5 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-[9px] font-mono text-white/40 uppercase tracking-[0.18em] block mb-1">
                Strategic SWOT Synthesis
              </h4>
              <p className="text-xs text-gray-300 leading-relaxed font-sans font-light">
                {analysis.strategicTakeaway}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
