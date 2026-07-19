import { motion } from "motion/react";
import { ProsConsAnalysis, ProsConsOption } from "../types";
import { Plus, Minus, CheckCircle2, ChevronRight } from "lucide-react";

interface ProsConsViewerProps {
  analysis: ProsConsAnalysis;
}

export default function ProsConsViewer({ analysis }: ProsConsViewerProps) {
  // Simple helper to get score color classes
  const getScoreColorClass = (score: number) => {
    if (score >= 75) return "text-green-400 bg-green-500/10 border-green-500/20";
    if (score >= 50) return "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
    return "text-red-400 bg-red-500/10 border-red-500/20";
  };

  const getProgressColorClass = (score: number) => {
    if (score >= 75) return "bg-green-500 shadow-[0_0_8px_#22c55e]";
    if (score >= 50) return "bg-indigo-500 shadow-[0_0_8px_#6366f1]";
    return "bg-red-500 shadow-[0_0_8px_#ef4444]";
  };

  return (
    <div id="pros-cons-viewer" className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {analysis.options.map((option: ProsConsOption, optIdx: number) => (
          <motion.div
            key={optIdx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: optIdx * 0.15 }}
            className="bg-[#0f0f0f] border border-white/10 rounded-sm p-6 relative overflow-hidden flex flex-col justify-between"
          >
            {/* Soft decorative background tint */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -z-10" />

            <div>
              {/* Option Title and Suitability Score */}
              <div className="flex justify-between items-start gap-4 mb-4">
                <div>
                  <span className="text-[10px] font-mono font-medium text-white/40 uppercase tracking-[0.2em] block mb-1">
                    Option {String.fromCharCode(65 + optIdx)}
                  </span>
                  <h3 className="text-lg font-light text-white tracking-tight">
                    {option.name}
                  </h3>
                </div>
                <div className={`px-3 py-1.5 rounded-sm border text-center font-mono ${getScoreColorClass(option.score)}`}>
                  <div className="text-xl font-bold">{option.score}%</div>
                  <div className="text-[9px] uppercase tracking-wider font-semibold opacity-80">Score</div>
                </div>
              </div>

              {/* Suitability Score Progress Bar */}
              <div className="mb-6">
                <div className="w-full h-1 bg-[#0a0a0a] rounded-none overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${option.score}%` }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className={`h-full ${getProgressColorClass(option.score)}`}
                  />
                </div>
              </div>

              {/* Pros & Cons Columns */}
              <div className="space-y-6">
                {/* Pros Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 text-green-400 font-mono font-medium text-[10px] uppercase tracking-[0.15em]">
                    <Plus className="w-3.5 h-3.5" /> Pros
                  </div>
                  {option.pros.length > 0 ? (
                    <ul className="space-y-2.5">
                      {option.pros.map((pro, pIdx) => (
                        <li key={pIdx} className="bg-white/[0.01] border border-white/5 p-3 rounded-sm hover:border-white/10 transition">
                          <div className="flex items-start justify-between gap-3 mb-1.5">
                            <span className="font-semibold text-xs text-white">
                              {pro.factor}
                            </span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-sm bg-green-500/10 border border-green-500/20 text-green-400 shrink-0 font-bold uppercase tracking-wider">
                              +{pro.impact}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 leading-relaxed font-light">
                            {pro.description}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-white/30 italic">No significant pros highlighted.</p>
                  )}
                </div>

                {/* Cons Section */}
                <div className="space-y-3">
                  <div className="flex items-center gap-1.5 text-red-400 font-mono font-medium text-[10px] uppercase tracking-[0.15em]">
                    <Minus className="w-3.5 h-3.5" /> Cons
                  </div>
                  {option.cons.length > 0 ? (
                    <ul className="space-y-2.5">
                      {option.cons.map((con, cIdx) => (
                        <li key={cIdx} className="bg-white/[0.01] border border-white/5 p-3 rounded-sm hover:border-white/10 transition">
                          <div className="flex items-start justify-between gap-3 mb-1.5">
                            <span className="font-semibold text-xs text-white">
                              {con.factor}
                            </span>
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-sm bg-red-500/10 border border-red-500/20 text-red-400 shrink-0 font-bold uppercase tracking-wider">
                              -{con.impact}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 leading-relaxed font-light">
                            {con.description}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-white/30 italic">No significant cons highlighted.</p>
                  )}
                </div>
              </div>
            </div>

            {/* AI Option Summary Quote */}
            <div className="mt-6 pt-4 border-t border-white/5">
              <p className="text-xs font-sans text-gray-400 italic leading-relaxed font-light">
                "{option.summary}"
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
