import { useState, useEffect } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { motion } from "motion/react";

interface ActionPlanViewerProps {
  decisionId: string;
  steps: string[];
}

export default function ActionPlanViewer({ decisionId, steps }: ActionPlanViewerProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  // Sync state with localstorage whenever decisionId changes
  useEffect(() => {
    const saved = localStorage.getItem(`tiebreaker-action-plan-${decisionId}`);
    if (saved) {
      try {
        setCheckedSteps(JSON.parse(saved));
      } catch (e) {
        setCheckedSteps({});
      }
    } else {
      setCheckedSteps({});
    }
  }, [decisionId]);

  const toggleStep = (idx: number) => {
    const updated = {
      ...checkedSteps,
      [idx]: !checkedSteps[idx]
    };
    setCheckedSteps(updated);
    localStorage.setItem(`tiebreaker-action-plan-${decisionId}`, JSON.stringify(updated));
  };

  if (!steps || steps.length === 0) return null;

  return (
    <div id="action-plan-viewer" className="bg-[#0f0f0f] border border-white/10 rounded-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <CheckCircle2 className="w-4.5 h-4.5 text-indigo-400" />
        <h3 className="text-sm font-sans font-medium text-white tracking-wide">
          Definitive Action Plan
        </h3>
      </div>
      <p className="text-xs text-gray-400 mb-4 leading-relaxed font-light">
        Execute your choice with these recommended immediate next steps:
      </p>

      <ul className="space-y-2.5">
        {steps.map((step, idx) => {
          const isChecked = !!checkedSteps[idx];
          return (
            <li
              key={idx}
              onClick={() => toggleStep(idx)}
              className={`flex items-start gap-3 p-3 rounded-sm border cursor-pointer select-none transition duration-200 ${
                isChecked
                  ? "bg-[#0a0a0a] border-white/5 text-gray-500"
                  : "bg-white/[0.01] border-white/5 text-gray-300 hover:border-white/10 hover:bg-white/[0.02]"
              }`}
            >
              <button
                type="button"
                className="shrink-0 mt-0.5 cursor-pointer"
              >
                {isChecked ? (
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="text-indigo-400"
                  >
                    <CheckCircle2 className="w-4 h-4 fill-indigo-500/10" />
                  </motion.div>
                ) : (
                  <Circle className="w-4 h-4 text-white/20 hover:text-white/40" />
                )}
              </button>
              <span className={`text-xs leading-relaxed font-light ${isChecked ? "line-through opacity-60" : ""}`}>
                {step}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
