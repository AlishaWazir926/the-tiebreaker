import { motion } from "motion/react";
import { ComparisonAnalysis } from "../types";
import { Star, ShieldAlert, Award, TrendingUp } from "lucide-react";

interface ComparisonViewerProps {
  analysis: ComparisonAnalysis;
}

export default function ComparisonViewer({ analysis }: ComparisonViewerProps) {
  // Simple helper to get visual score color for ratings
  const getScoreColor = (score: number) => {
    if (score >= 9) return "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
    if (score >= 7) return "bg-green-500/10 text-green-400 border-green-500/20";
    if (score >= 5) return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    return "bg-red-500/10 text-red-400 border-red-500/20";
  };

  return (
    <div id="comparison-viewer" className="space-y-8">
      {/* Scrollable Matrix Table Container */}
      <div className="bg-[#0f0f0f] border border-white/10 rounded-sm overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm font-sans">
            <thead>
              <tr className="border-b border-white/10 bg-[#0a0a0a]">
                <th className="py-4 px-6 font-mono font-medium text-white/40 text-[10px] uppercase tracking-[0.2em] w-1/4 min-w-[200px]">
                  Evaluation Criteria
                </th>
                {analysis.options.map((optName, idx) => (
                  <th
                    key={idx}
                    className="py-4 px-6 text-white text-xs font-medium text-center min-w-[200px]"
                  >
                    <div className="flex flex-col items-center">
                      <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest block mb-1">
                        Option {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="font-light tracking-wide">{optName}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {analysis.criteria.map((crit, cIdx) => (
                <tr key={cIdx} className="hover:bg-white/[0.01] transition">
                  {/* Criterion Info */}
                  <td className="py-4 px-6">
                    <h4 className="font-sans font-medium text-white text-xs uppercase tracking-wider">
                      {crit.name}
                    </h4>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed font-light">
                      {crit.description}
                    </p>
                  </td>

                  {/* Ratings for each option */}
                  {analysis.options.map((optName, oIdx) => {
                    const rating = crit.ratings.find(
                      (r) => r.option.toLowerCase() === optName.toLowerCase()
                    ) || crit.ratings[oIdx]; // fallback if strict matching misses

                    return (
                      <td key={oIdx} className="py-4 px-6 text-center">
                        <div className="flex flex-col items-center space-y-1">
                          <div className={`flex items-center gap-1 px-2.5 py-0.5 rounded-sm border font-mono text-xs font-semibold ${getScoreColor(rating?.score || 5)}`}>
                            <Star className="w-3 h-3 fill-current shrink-0" />
                            {rating?.score || "N/A"}/10
                          </div>
                          {rating?.comment && (
                            <p className="text-[11px] text-gray-400 italic max-w-[180px] leading-relaxed mx-auto mt-1.5 font-light">
                              "{rating.comment}"
                            </p>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Option Summaries Bento Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {analysis.optionSummaries.map((sum, sIdx) => (
          <motion.div
            key={sIdx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: sIdx * 0.15 }}
            className="bg-[#0f0f0f] border border-white/10 rounded-sm p-6 relative flex flex-col justify-between"
          >
            <div>
              {/* Score header */}
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <Award className="w-4.5 h-4.5 text-indigo-400" />
                  <h3 className="text-sm font-sans font-medium text-white tracking-wide">
                    {sum.option}
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-mono text-white/40 uppercase tracking-[0.18em] block">
                    Overall Fit
                  </span>
                  <span className="text-lg font-mono font-bold text-indigo-400">
                    {sum.overallScore}%
                  </span>
                </div>
              </div>

              {/* Progress visualizer */}
              <div className="w-full h-1 bg-[#0a0a0a] rounded-none overflow-hidden mb-6">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${sum.overallScore}%` }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  className="h-full bg-indigo-500 shadow-[0_0_8px_#6366f1] rounded-none"
                />
              </div>

              {/* Highlights and Warnings */}
              <div className="space-y-4">
                {/* Highlight */}
                <div className="bg-green-500/5 border border-green-500/10 p-3 rounded-sm flex gap-2.5 items-start">
                  <TrendingUp className="w-3.5 h-3.5 text-green-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[9px] font-mono font-bold text-green-400 uppercase tracking-widest block mb-0.5">
                      Core Strength / Highlight
                    </span>
                    <p className="text-xs text-gray-300 leading-relaxed font-light">
                      {sum.highlight}
                    </p>
                  </div>
                </div>

                {/* Warning */}
                <div className="bg-red-500/5 border border-red-500/10 p-3 rounded-sm flex gap-2.5 items-start">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[9px] font-mono font-bold text-red-400 uppercase tracking-widest block mb-0.5">
                      Critical Risk / Drawback
                    </span>
                    <p className="text-xs text-gray-300 leading-relaxed font-light">
                      {sum.warning}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
