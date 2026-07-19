import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { DecisionType } from "../types";
import { Scale, TableProperties, FileBarChart2, Plus, Trash2, Lightbulb, ArrowRight, HelpCircle } from "lucide-react";

interface DecisionFormProps {
  onSubmit: (data: {
    title: string;
    analysisType: DecisionType;
    context: string;
    options: string[];
  }) => void;
  isLoading: boolean;
}

const PRESETS = [
  {
    title: "Accept new remote job offer vs Stay at current office job",
    type: "comparison" as DecisionType,
    context: "New job offers 20% higher salary, fully remote, but is at an early-stage startup. Current job is stable, has great team relationships, but requires a 45-minute commute.",
    options: ["Remote Startup Offer", "Current Stable Job"]
  },
  {
    title: "Buy a Tesla Model Y vs Toyota RAV4 Hybrid",
    type: "pros_cons" as DecisionType,
    context: "Looking for a reliable family car for a family of 4. Daily commute is 30 miles. High priority is low maintenance, convenience for road trips, and long-term resale value.",
    options: ["Tesla Model Y (Electric)", "Toyota RAV4 (Hybrid)"]
  },
  {
    title: "Should I start an AI-assisted newsletter side hustle?",
    type: "swot" as DecisionType,
    context: "Want to share tech tips and visual coding guides. I have 10 hours a week available. Goal is to build a personal brand and potentially monetize in 6 months.",
    options: []
  },
  {
    title: "Learn React Native vs Flutter in 2026",
    type: "comparison" as DecisionType,
    context: "I am a web developer with 3 years of React experience. Want to build cross-platform mobile apps for a new startup idea quickly.",
    options: ["React Native", "Flutter"]
  }
];

export default function DecisionForm({ onSubmit, isLoading }: DecisionFormProps) {
  const [title, setTitle] = useState("");
  const [analysisType, setAnalysisType] = useState<DecisionType>("pros_cons");
  const [context, setContext] = useState("");
  const [options, setOptions] = useState<string[]>(["Option A", "Option B"]);

  // Keep track of options array adjustments when switching analysis type
  useEffect(() => {
    if (analysisType === "swot") {
      // SWOT is typically single-concept
      setOptions([]);
    } else if (options.length === 0) {
      setOptions(["Option A", "Option B"]);
    }
  }, [analysisType]);

  const handleAddOption = () => {
    setOptions([...options, `Option ${String.fromCharCode(65 + options.length)}`]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return; // Maintain at least 2 options
    setOptions(options.filter((_, i) => i !== index));
  };

  const handleOptionChange = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setTitle(preset.title);
    setAnalysisType(preset.type);
    setContext(preset.context);
    setOptions(preset.options);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    // Filter out blank options
    const filteredOptions = options.map(o => o.trim()).filter(o => o.length > 0);
    
    onSubmit({
      title: title.trim(),
      analysisType,
      context: context.trim(),
      options: analysisType === "swot" ? [] : filteredOptions
    });
  };

  return (
    <div id="decision-form-root" className="max-w-2xl mx-auto">
      {/* Visual Presets Section */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <Lightbulb className="w-3.5 h-3.5 text-indigo-400" />
          <h4 className="text-[10px] font-mono font-medium text-white/40 uppercase tracking-[0.2em]">Quick Templates // Examples</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PRESETS.map((preset, index) => (
            <button
              key={index}
              type="button"
              onClick={() => applyPreset(preset)}
              className="p-3 text-left bg-[#0f0f0f] hover:bg-white/[0.03] border border-white/5 hover:border-white/10 rounded-sm transition text-xs flex flex-col justify-between h-20 text-gray-300 cursor-pointer"
            >
              <span className="font-light line-clamp-2 text-white leading-normal">{preset.title}</span>
              <span className="text-[9px] font-mono text-indigo-400 mt-1 uppercase tracking-widest flex items-center justify-between w-full">
                {preset.type.replace("_", " ")}
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title Input */}
        <div className="space-y-2">
          <label htmlFor="decision-title" className="block text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">
            What is the decision or dilemma you need to resolve?
          </label>
          <input
            id="decision-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Should I accept the Senior Lead role at the Series A startup?"
            className="w-full bg-[#0d0d0d] border border-white/10 focus:border-indigo-500 rounded-sm px-4 py-3.5 text-white placeholder-white/20 focus:outline-none transition font-sans text-sm"
          />
        </div>

        {/* Framework Selection */}
        <div className="space-y-3">
          <label className="block text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">
            Choose an analysis framework:
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Pros & Cons Card */}
            <button
              type="button"
              onClick={() => setAnalysisType("pros_cons")}
              className={`flex flex-col text-left p-4 rounded-sm border transition-all cursor-pointer ${
                analysisType === "pros_cons"
                  ? "bg-indigo-500/10 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.15)]"
                  : "bg-[#0f0f0f] border-white/5 hover:border-white/10 text-gray-400 hover:text-gray-300"
              }`}
            >
              <div className="flex items-center justify-between w-full mb-3">
                <div className={`p-2 rounded-sm ${analysisType === "pros_cons" ? "bg-indigo-500/20 text-indigo-400" : "bg-white/[0.03] text-gray-400"}`}>
                  <Scale className="w-4 h-4" />
                </div>
                {analysisType === "pros_cons" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]" />
                )}
              </div>
              <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-white mb-1">Pros & Cons</h4>
              <p className="text-[11px] leading-relaxed text-gray-400">
                Weigh benefits vs drawbacks. Best for evaluating specific trade-offs of 2 main options.
              </p>
            </button>

            {/* Comparison Card */}
            <button
              type="button"
              onClick={() => setAnalysisType("comparison")}
              className={`flex flex-col text-left p-4 rounded-sm border transition-all cursor-pointer ${
                analysisType === "comparison"
                  ? "bg-indigo-500/10 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.15)]"
                  : "bg-[#0f0f0f] border-white/5 hover:border-white/10 text-gray-400 hover:text-gray-300"
              }`}
            >
              <div className="flex items-center justify-between w-full mb-3">
                <div className={`p-2 rounded-sm ${analysisType === "comparison" ? "bg-indigo-500/20 text-indigo-400" : "bg-white/[0.03] text-gray-400"}`}>
                  <TableProperties className="w-4 h-4" />
                </div>
                {analysisType === "comparison" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]" />
                )}
              </div>
              <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-white mb-1">Comparison Matrix</h4>
              <p className="text-[11px] leading-relaxed text-gray-400">
                Matrix scoring over custom criteria. Ideal for comparing 2 or more plans in detail.
              </p>
            </button>

            {/* SWOT Card */}
            <button
              type="button"
              onClick={() => setAnalysisType("swot")}
              className={`flex flex-col text-left p-4 rounded-sm border transition-all cursor-pointer ${
                analysisType === "swot"
                  ? "bg-indigo-500/10 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.15)]"
                  : "bg-[#0f0f0f] border-white/5 hover:border-white/10 text-gray-400 hover:text-gray-300"
              }`}
            >
              <div className="flex items-center justify-between w-full mb-3">
                <div className={`p-2 rounded-sm ${analysisType === "swot" ? "bg-indigo-500/20 text-indigo-400" : "bg-white/[0.03] text-gray-400"}`}>
                  <FileBarChart2 className="w-4 h-4" />
                </div>
                {analysisType === "swot" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]" />
                )}
              </div>
              <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-white mb-1">SWOT Analysis</h4>
              <p className="text-[11px] leading-relaxed text-gray-400">
                Strengths, Weaknesses, Opportunities, Threats. Best for deep evaluation of a single plan.
              </p>
            </button>
          </div>
        </div>

        {/* Dynamic Options Input Section (not for SWOT) */}
        {analysisType !== "swot" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">
                What options are being compared?
              </label>
              <button
                type="button"
                onClick={handleAddOption}
                className="text-[10px] font-mono text-indigo-400 hover:text-indigo-300 transition flex items-center gap-1 bg-[#0f0f0f] border border-white/5 px-2.5 py-1 rounded-sm hover:border-indigo-500/30 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Option
              </button>
            </div>
            <div className="space-y-2">
              {options.map((option, idx) => (
                <div key={idx} className="flex gap-2">
                  <span className="w-8 flex items-center justify-center text-xs font-mono bg-[#0a0a0a] border border-white/5 rounded-sm text-white/40 select-none">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    required
                    value={option}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1 bg-[#0d0d0d] border border-white/10 focus:border-indigo-500 rounded-sm px-4 py-2.5 text-white placeholder-white/20 focus:outline-none transition font-sans text-sm"
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      className="p-2.5 bg-[#0d0d0d] border border-white/10 hover:border-red-500/30 hover:text-red-400 rounded-sm transition text-white/30 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Additional Context Input */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <label htmlFor="decision-context" className="block text-[10px] uppercase tracking-[0.2em] text-white/40 font-mono">
              Goals, constraints, or context <span className="text-white/20 font-normal font-sans">(optional)</span>
            </label>
            <div className="group relative">
              <HelpCircle className="w-3 h-3 text-white/30 hover:text-white/50 cursor-pointer" />
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-2.5 bg-[#0f0f0f] border border-white/10 rounded-sm text-gray-400 text-[11px] opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition duration-200 z-10 leading-relaxed shadow-xl">
                Mention specific criteria like "Salary floor is $150k" or "Commute must be under 30 minutes" to focus the model's analytical metrics.
              </div>
            </div>
          </div>
          <textarea
            id="decision-context"
            rows={3}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="e.g. Budget is tight, career leveling is primary, family commute is critical..."
            className="w-full bg-[#0d0d0d] border border-white/10 focus:border-indigo-500 rounded-sm px-4 py-3 text-white placeholder-white/20 focus:outline-none transition font-sans text-sm resize-none"
          />
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-mono font-bold text-[10px] uppercase tracking-[0.25em] py-3.5 rounded-sm shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_25px_rgba(99,102,241,0.35)] active:scale-[0.995] transition duration-200 focus:outline-none cursor-pointer"
          >
            Run Decision Analysis
          </button>
        </div>
      </form>
    </div>
  );
}
